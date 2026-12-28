
import base64
from datetime import datetime, timedelta, timezone
import hashlib
import json
import os
import secrets
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen

import jwt
from pwdlib import PasswordHash
from fastapi import APIRouter, BackgroundTasks, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import RedirectResponse
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr

from database import SessionLocal
from models import Analysis, JobDescription, PendingRegistration, Profile, Resume, User
from email_service import (
    is_smtp_configured,
    send_otp_email,
    send_reset_password_email,
)


# Router
router = APIRouter(prefix="/auth", tags=["Authentication"])


# Password hashing
password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return password_hash.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return password_hash.verify(plain_password, hashed_password)


# JWT configuration
SECRET_KEY = os.getenv("JWT_SECRET_KEY")
ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30")
)

if not SECRET_KEY:
    raise RuntimeError("JWT_SECRET_KEY is missing from .env")


def hash_token(token: str) -> str:
    """Hash a one-time token with SHA-256 before storing or looking it up."""
    return hashlib.sha256(token.encode()).hexdigest()


def create_access_token(data: dict, expires_delta: timedelta | None = None) -> str:
    to_encode = data.copy()

    if expires_delta is not None:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(
            minutes=ACCESS_TOKEN_EXPIRE_MINUTES
        )

    to_encode.update({"exp": expire})

    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


# Database dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Request schemas
class RegisterRequest(BaseModel):
    full_name: str
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class EmailRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str


class SessionPreferenceRequest(BaseModel):
    staySignedIn: bool


class VerifyOtpRequest(BaseModel):
    email: EmailStr
    otp: str


class UserSettingsRequest(BaseModel):
    defaultPaperSize: str


class ChangeEmailRequest(BaseModel):
    newEmail: EmailStr
    currentPassword: str


class ChangePasswordRequest(BaseModel):
    currentPassword: str
    newPassword: str


MAX_OTP_ATTEMPTS = 5
OTP_RESEND_COOLDOWN_SECONDS = 60


# Step 1 of Registration: Validate details, save in pending_registrations table, and email 6-digit OTP
@router.post("/register")
def register(
    user_data: RegisterRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    normalized_email = user_data.email.strip().lower()
    full_name = user_data.full_name.strip()

    if not full_name:
        raise HTTPException(
            status_code=400,
            detail="Full name is required"
        )

    existing_user = db.query(User).filter(User.email == normalized_email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    if len(user_data.password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 8 characters"
        )

    now = datetime.now(timezone.utc)
    # Remove expired abandoned signups so the table stays clean
    db.query(PendingRegistration).filter(PendingRegistration.expires_at < now).delete()

    pending = (
        db.query(PendingRegistration)
        .filter(PendingRegistration.email == normalized_email)
        .first()
    )

    if pending:
        seconds_since_last = (now - pending.last_sent_at).total_seconds()
        if seconds_since_last < OTP_RESEND_COOLDOWN_SECONDS:
            wait = int(OTP_RESEND_COOLDOWN_SECONDS - seconds_since_last) + 1
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Please wait {wait} seconds before requesting another OTP."
            )

    otp = f"{secrets.randbelow(900000) + 100000}"

    if pending:
        pending.full_name = full_name
        pending.password_hash = hash_password(user_data.password)
        pending.otp_hash = hash_token(otp)
        pending.attempts = 0
        pending.expires_at = now + timedelta(minutes=10)
        pending.last_sent_at = now
    else:
        pending = PendingRegistration(
            email=normalized_email,
            full_name=full_name,
            password_hash=hash_password(user_data.password),
            otp_hash=hash_token(otp),
            attempts=0,
            expires_at=now + timedelta(minutes=10),
            last_sent_at=now,
        )
        db.add(pending)

    db.commit()

    background_tasks.add_task(send_otp_email, normalized_email, otp)

    if is_smtp_configured():
        message = "OTP sent to your email. Please enter it to complete registration."
    else:
        message = (
            "SMTP is not configured, so the 6-digit OTP was printed to the backend "
            "server console. Enter it below to complete registration."
        )

    return {
        "message": message,
        "email": normalized_email,
        "email_mode": "smtp" if is_smtp_configured() else "console",
    }


# Step 2 of Registration: Verify OTP, create User in PostgreSQL, and issue JWT
@router.post("/verify-otp", status_code=status.HTTP_201_CREATED)
def verify_otp(data: VerifyOtpRequest, db: Session = Depends(get_db)):
    normalized_email = data.email.strip().lower()
    pending = (
        db.query(PendingRegistration)
        .filter(PendingRegistration.email == normalized_email)
        .first()
    )

    if not pending:
        raise HTTPException(
            status_code=400,
            detail="No pending registration found for this email. Please register again."
        )

    if pending.expires_at < datetime.now(timezone.utc):
        db.delete(pending)
        db.commit()
        raise HTTPException(
            status_code=400,
            detail="OTP has expired. Please register again to get a new code."
        )

    if hash_token(data.otp.strip()) != pending.otp_hash:
        pending.attempts += 1
        if pending.attempts >= MAX_OTP_ATTEMPTS:
            db.delete(pending)
            db.commit()
            raise HTTPException(
                status_code=400,
                detail="Too many wrong OTP attempts. Please register again."
            )
        remaining = MAX_OTP_ATTEMPTS - pending.attempts
        db.commit()
        raise HTTPException(
            status_code=400,
            detail=f"Invalid OTP code. {remaining} attempts remaining."
        )

    # Extra safety check in case email was registered in the meantime
    existing_user = db.query(User).filter(User.email == normalized_email).first()
    if existing_user:
        db.delete(pending)
        db.commit()
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = User(
        full_name=pending.full_name,
        email=pending.email,
        password_hash=pending.password_hash,
        is_verified=True,
    )

    db.add(new_user)
    db.delete(pending)
    db.commit()
    db.refresh(new_user)

    access_token = create_access_token(data={"sub": str(new_user.id)})

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "name": new_user.full_name,
            "email": new_user.email,
            "avatarUrl": new_user.avatar_url or "",
        },
    }


@router.post("/resend-otp")
def resend_otp(
    data: EmailRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    normalized_email = data.email.strip().lower()
    pending = (
        db.query(PendingRegistration)
        .filter(PendingRegistration.email == normalized_email)
        .first()
    )

    if not pending:
        raise HTTPException(
            status_code=400,
            detail="No pending registration found. Please register again."
        )

    now = datetime.now(timezone.utc)
    seconds_since_last = (now - pending.last_sent_at).total_seconds()
    if seconds_since_last < OTP_RESEND_COOLDOWN_SECONDS:
        wait = int(OTP_RESEND_COOLDOWN_SECONDS - seconds_since_last) + 1
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Please wait {wait} seconds before requesting another OTP."
        )

    otp = f"{secrets.randbelow(900000) + 100000}"
    pending.otp_hash = hash_token(otp)
    pending.attempts = 0
    pending.expires_at = now + timedelta(minutes=10)
    pending.last_sent_at = now
    db.commit()

    background_tasks.add_task(send_otp_email, normalized_email, otp)

    if is_smtp_configured():
        message = "A new OTP has been sent to your email."
    else:
        message = (
            "SMTP is not configured, so the new 6-digit OTP was printed to the backend "
            "server console."
        )

    return {
        "message": message,
        "email_mode": "smtp" if is_smtp_configured() else "console",
    }


@router.post("/forgot-password")
def forgot_password(
    data: EmailRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    normalized_email = data.email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()

    if user:
        now = datetime.now(timezone.utc)
        # Skip duplicate send if a reset link was issued less than 60 seconds ago
        recently_sent = (
            user.reset_token_expires_at is not None
            and (user.reset_token_expires_at - now).total_seconds() > (30 * 60 - 60)
        )
        if not recently_sent:
            raw_token = secrets.token_urlsafe(32)
            user.reset_token = hash_token(raw_token)
            user.reset_token_expires_at = now + timedelta(minutes=30)
            db.commit()
            background_tasks.add_task(send_reset_password_email, user.email, raw_token)

    return {"message": "If that email exists, a password reset link has been sent."}


@router.post("/reset-password")
def reset_password(data: ResetPasswordRequest, db: Session = Depends(get_db)):
    if len(data.new_password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 8 characters"
        )

    hashed = hash_token(data.token)
    user = db.query(User).filter(User.reset_token == hashed).first()

    if not user or not user.reset_token_expires_at:
        raise HTTPException(status_code=400, detail="Invalid reset link")

    if user.reset_token_expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Reset link has expired")

    user.password_hash = hash_password(data.new_password)
    user.reset_token = None
    user.reset_token_expires_at = None
    db.commit()

    return {"message": "Password reset successfully. You can now log in."}


def authenticate_and_create_token(email: str, password: str, db: Session) -> tuple[User, str]:
    """Verify user credentials and return the authenticated user and bearer JWT."""
    normalized_email = email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()

    if not user or not verify_password(password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"}
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive."
        )

    if not user.is_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Please verify your email before logging in."
        )

    access_token = create_access_token(data={"sub": str(user.id)})
    return user, access_token


# Login API (JSON body for frontend/API clients)
@router.post("/login")
def login(user_data: LoginRequest, db: Session = Depends(get_db)):
    user, access_token = authenticate_and_create_token(user_data.email, user_data.password, db)
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "name": user.full_name,
            "email": user.email,
            "avatarUrl": user.avatar_url or "",
        },
    }


# OAuth2 token endpoint (form-urlencoded for Swagger UI Authorize button)
@router.post("/token")
def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    _, access_token = authenticate_and_create_token(form_data.username, form_data.password, db)
    return {
        "access_token": access_token,
        "token_type": "bearer",
    }


# JWT authentication dependency
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/token")


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired token",
        headers={"WWW-Authenticate": "Bearer"}
    )

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("sub")

        if user_id is None:
            raise credentials_exception

        user_id = int(user_id)

    except (jwt.InvalidTokenError, ValueError, TypeError):
        raise credentials_exception

    user = db.query(User).filter(User.id == user_id).first()

    if user is None or not user.is_active:
        raise credentials_exception

    return user


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return {
        "name": current_user.full_name,
        "email": current_user.email,
        "defaultPaperSize": current_user.default_paper_size or "Letter",
        "avatarUrl": current_user.avatar_url or "",
    }


@router.post("/session-preference")
def update_session_preference(
    body: SessionPreferenceRequest,
    current_user: User = Depends(get_current_user),
):
    if body.staySignedIn:
        new_token = create_access_token(
            {"sub": str(current_user.id), "email": current_user.email},
            expires_delta=timedelta(days=30),
        )
        return {
            "access_token": new_token,
            "token_type": "bearer",
            "staySignedIn": True,
            "expiresInDays": 30,
        }

    new_token = create_access_token(
        {"sub": str(current_user.id), "email": current_user.email},
        expires_delta=timedelta(hours=12),
    )
    return {
        "access_token": new_token,
        "token_type": "bearer",
        "staySignedIn": False,
        "expiresInHours": 12,
    }


@router.put("/settings")
def update_user_settings(
    body: UserSettingsRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    paper_raw = body.defaultPaperSize.strip().lower()
    if paper_raw == "a4":
        paper_size = "A4"
    elif paper_raw == "letter":
        paper_size = "Letter"
    else:
        raise HTTPException(
            status_code=400,
            detail="defaultPaperSize must be 'Letter' or 'A4'.",
        )

    current_user.default_paper_size = paper_size
    db.commit()
    db.refresh(current_user)

    return {
        "name": current_user.full_name,
        "email": current_user.email,
        "defaultPaperSize": current_user.default_paper_size,
        "avatarUrl": current_user.avatar_url or "",
    }


@router.put("/change-email")
def change_email(
    body: ChangeEmailRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not verify_password(body.currentPassword, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Current password is incorrect.",
        )

    new_email = body.newEmail.strip().lower()
    if new_email == current_user.email.lower():
        raise HTTPException(
            status_code=400,
            detail="New email address must be different from your current email.",
        )

    existing = db.query(User).filter(User.email == new_email).first()
    if existing:
        raise HTTPException(
            status_code=400,
            detail="That email address is already registered to another account.",
        )

    current_user.email = new_email
    db.commit()
    db.refresh(current_user)

    return {
        "name": current_user.full_name,
        "email": current_user.email,
        "defaultPaperSize": current_user.default_paper_size or "Letter",
        "avatarUrl": current_user.avatar_url or "",
    }


@router.put("/change-password")
def change_password(
    body: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not verify_password(body.currentPassword, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Current password is incorrect.",
        )

    if len(body.newPassword) < 8:
        raise HTTPException(
            status_code=400,
            detail="New password must contain at least 8 characters.",
        )

    if body.newPassword == body.currentPassword:
        raise HTTPException(
            status_code=400,
            detail="New password must be different from your current password.",
        )

    current_user.password_hash = hash_password(body.newPassword)
    db.commit()

    return {"message": "Password updated successfully."}


@router.delete("/account-data")
def remove_account_data(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Remove all saved profile data, resumes, job descriptions, and analysis reports for the signed-in user."""
    try:
        db.query(Analysis).filter(Analysis.user_id == current_user.id).delete()
        db.query(JobDescription).filter(JobDescription.user_id == current_user.id).delete()
        db.query(Resume).filter(Resume.user_id == current_user.id).delete()
        profiles = db.query(Profile).filter(Profile.user_id == current_user.id).all()
        for prof in profiles:
            db.delete(prof)
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to remove account data.")

    return {"message": "All account data removed."}


MAX_AVATAR_BYTES = 2 * 1024 * 1024
ALLOWED_AVATAR_TYPES = {
    "image/png": "image/png",
    "image/jpeg": "image/jpeg",
    "image/jpg": "image/jpeg",
    "image/webp": "image/webp",
}


@router.post("/avatar")
async def upload_avatar(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    content_type = (file.content_type or "").strip().lower()
    mime = ALLOWED_AVATAR_TYPES.get(content_type)
    if not mime:
        filename = (file.filename or "").lower()
        if filename.endswith(".png"):
            mime = "image/png"
        elif filename.endswith((".jpg", ".jpeg")):
            mime = "image/jpeg"
        elif filename.endswith(".webp"):
            mime = "image/webp"
        else:
            raise HTTPException(
                status_code=400,
                detail="Please upload a PNG, JPG, or WEBP image.",
            )

    image_bytes = await file.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Uploaded image is empty.")
    if len(image_bytes) > MAX_AVATAR_BYTES:
        raise HTTPException(status_code=400, detail="Image must be 2 MB or smaller.")

    encoded = base64.b64encode(image_bytes).decode("ascii")
    current_user.avatar_url = f"data:{mime};base64,{encoded}"
    db.commit()
    db.refresh(current_user)

    return {
        "name": current_user.full_name,
        "email": current_user.email,
        "defaultPaperSize": current_user.default_paper_size or "Letter",
        "avatarUrl": current_user.avatar_url,
    }


@router.delete("/avatar")
def remove_avatar(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    current_user.avatar_url = None
    db.commit()
    db.refresh(current_user)

    return {
        "name": current_user.full_name,
        "email": current_user.email,
        "defaultPaperSize": current_user.default_paper_size or "Letter",
        "avatarUrl": "",
    }


@router.get("/google")
def google_login():
    frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173").rstrip("/")
    client_id = os.getenv("GOOGLE_CLIENT_ID", "").strip()
    client_secret = os.getenv("GOOGLE_CLIENT_SECRET", "").strip()
    redirect_uri = os.getenv(
        "GOOGLE_REDIRECT_URI",
        "http://127.0.0.1:8000/auth/google/callback",
    ).strip()

    if (
        not client_id
        or not client_secret
        or client_id.lower().startswith("your_")
        or client_secret.lower().startswith("your_")
    ):
        error_text = quote(
            "Google sign-in is not configured yet. Add GOOGLE_CLIENT_ID and "
            "GOOGLE_CLIENT_SECRET to resume-builder/backend/.env."
        )
        return RedirectResponse(url=f"{frontend_url}/?google_error={error_text}")

    # Short-lived signed state token protects the callback from CSRF without extra DB storage
    state_token = jwt.encode(
        {
            "purpose": "google_oauth",
            "nonce": secrets.token_urlsafe(16),
            "exp": datetime.now(timezone.utc) + timedelta(minutes=10),
        },
        SECRET_KEY,
        algorithm=ALGORITHM,
    )

    params = urlencode(
        {
            "client_id": client_id,
            "redirect_uri": redirect_uri,
            "response_type": "code",
            "scope": "openid email profile",
            "state": state_token,
            "access_type": "online",
            "prompt": "select_account",
        }
    )
    return RedirectResponse(url=f"https://accounts.google.com/o/oauth2/v2/auth?{params}")


@router.get("/google/callback")
def google_callback(
    code: str = "",
    state: str = "",
    error: str = "",
    db: Session = Depends(get_db),
):
    frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173").rstrip("/")
    client_id = os.getenv("GOOGLE_CLIENT_ID", "").strip()
    client_secret = os.getenv("GOOGLE_CLIENT_SECRET", "").strip()
    redirect_uri = os.getenv(
        "GOOGLE_REDIRECT_URI",
        "http://127.0.0.1:8000/auth/google/callback",
    ).strip()

    if error:
        return RedirectResponse(
            url=f"{frontend_url}/?google_error={quote('Google sign-in was cancelled.')}"
        )

    if not code or not state:
        return RedirectResponse(
            url=f"{frontend_url}/?google_error={quote('Missing Google authorization details.')}"
        )

    try:
        state_payload = jwt.decode(state, SECRET_KEY, algorithms=[ALGORITHM])
        if state_payload.get("purpose") != "google_oauth":
            raise jwt.InvalidTokenError("Unexpected state purpose")
    except jwt.InvalidTokenError:
        return RedirectResponse(
            url=f"{frontend_url}/?google_error={quote('Google sign-in session expired. Please try again.')}"
        )

    if not client_id or not client_secret:
        return RedirectResponse(
            url=f"{frontend_url}/?google_error={quote('Google OAuth credentials are missing from .env.')}"
        )

    # Exchange authorization code for tokens from Google
    token_body = urlencode(
        {
            "code": code,
            "client_id": client_id,
            "client_secret": client_secret,
            "redirect_uri": redirect_uri,
            "grant_type": "authorization_code",
        }
    ).encode("utf-8")
    token_request = Request(
        "https://oauth2.googleapis.com/token",
        data=token_body,
        headers={"Content-Type": "application/x-www-form-urlencoded"},
        method="POST",
    )

    try:
        with urlopen(token_request, timeout=15) as token_response:
            token_data = json.loads(token_response.read().decode("utf-8"))
    except (HTTPError, URLError, ValueError):
        return RedirectResponse(
            url=f"{frontend_url}/?google_error={quote('Could not verify your Google sign-in token.')}"
        )

    id_token = token_data.get("id_token")
    if not id_token:
        return RedirectResponse(
            url=f"{frontend_url}/?google_error={quote('Google did not return an ID token.')}"
        )

    # Validate the ID token with Google and read verified profile claims
    token_info_url = f"https://oauth2.googleapis.com/tokeninfo?{urlencode({'id_token': id_token})}"
    try:
        with urlopen(token_info_url, timeout=15) as info_response:
            claims = json.loads(info_response.read().decode("utf-8"))
    except (HTTPError, URLError, ValueError):
        return RedirectResponse(
            url=f"{frontend_url}/?google_error={quote('Google token validation failed.')}"
        )

    issuer = claims.get("iss")
    if claims.get("aud") != client_id or issuer not in {"https://accounts.google.com", "accounts.google.com"}:
        return RedirectResponse(
            url=f"{frontend_url}/?google_error={quote('Invalid Google account token.')}"
        )

    email_verified = claims.get("email_verified")
    email = str(claims.get("email") or "").strip().lower()
    if not email or email_verified not in {True, "true", "True"}:
        return RedirectResponse(
            url=f"{frontend_url}/?google_error={quote('Your Google email address is not verified.')}"
        )

    full_name = str(claims.get("name") or "").strip()
    if not full_name:
        full_name = email.split("@", 1)[0]

    user = db.query(User).filter(User.email == email).first()
    if user is None:
        user = User(
            full_name=full_name,
            email=email,
            password_hash=hash_password(secrets.token_urlsafe(32)),
            is_active=True,
            is_verified=True,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    else:
        if not user.is_active:
            return RedirectResponse(
                url=f"{frontend_url}/?google_error={quote('Account is inactive.')}"
            )
        if not user.is_verified:
            user.is_verified = True
            user.verification_token = None
            user.verification_token_expires_at = None
            db.commit()

    access_token = create_access_token(data={"sub": str(user.id)})
    # Return the JWT in the URL fragment so browsers don't send it in server logs or Referer headers
    return RedirectResponse(url=f"{frontend_url}/#google_token={quote(access_token)}")