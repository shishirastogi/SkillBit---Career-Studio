from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from auth import get_current_user, get_db
from models import (
    Certification,
    Education,
    Experience,
    Profile,
    ProfileSkill,
    Project,
    Skill,
    User,
)

router = APIRouter(prefix="/profile", tags=["Candidate Profile"])


class ExperiencePayload(BaseModel):
    id: Optional[str] = None
    role: str = ""
    company: str = ""
    period: str = ""
    location: str = ""
    bullets: list[str] = Field(default_factory=list)


class EducationPayload(BaseModel):
    id: Optional[str] = None
    degree: str = ""
    institution: str = ""
    period: str = ""
    details: str = ""


class ProjectPayload(BaseModel):
    id: Optional[str] = None
    name: str = ""
    tech: str = ""
    description: str = ""


class CertificationPayload(BaseModel):
    id: Optional[str] = None
    name: str = ""
    issuer: str = ""
    year: str = ""


class AchievementPayload(BaseModel):
    id: Optional[str] = None
    title: str = ""
    issuer: str = ""
    year: str = ""
    description: str = ""


class LanguagePayload(BaseModel):
    id: Optional[str] = None
    name: str = ""
    proficiency: str = "Professional"


class VolunteeringPayload(BaseModel):
    id: Optional[str] = None
    role: str = ""
    organization: str = ""
    period: str = ""
    description: str = ""


class PublicationPayload(BaseModel):
    id: Optional[str] = None
    title: str = ""
    venue: str = ""
    year: str = ""
    url: str = ""


class FullProfileRequest(BaseModel):
    fullName: Optional[str] = None
    headline: str = ""
    email: Optional[str] = None
    phone: str = ""
    location: str = ""
    website: str = ""
    linkedin: str = ""
    github: str = ""
    summary: str = ""
    skills: list[str] = Field(default_factory=list)
    experience: list[ExperiencePayload] = Field(default_factory=list)
    education: list[EducationPayload] = Field(default_factory=list)
    projects: list[ProjectPayload] = Field(default_factory=list)
    certifications: list[CertificationPayload] = Field(default_factory=list)
    achievements: list[AchievementPayload] = Field(default_factory=list)
    languages: list[LanguagePayload] = Field(default_factory=list)
    volunteering: list[VolunteeringPayload] = Field(default_factory=list)
    publications: list[PublicationPayload] = Field(default_factory=list)


def format_profile_response(user: User, profile: Profile) -> dict[str, Any]:
    skills_list: list[str] = []
    for item in profile.profile_skills:
        if item.skill and item.skill.name:
            skills_list.append(item.skill.name)

    experience_list: list[dict[str, Any]] = []
    for item in profile.experiences:
        period_text = (item.period or "").strip()
        if not period_text:
            start_text = item.start_date.isoformat() if item.start_date else ""
            end_text = "Present" if item.is_current else (item.end_date.isoformat() if item.end_date else "")
            if start_text and end_text:
                period_text = f"{start_text} – {end_text}"
            else:
                period_text = start_text or end_text

        bullets_list: list[str] = []
        for bullet in item.highlights or []:
            text = str(bullet).strip()
            if text:
                bullets_list.append(text)
        if not bullets_list and item.description and item.description.strip():
            bullets_list.append(item.description.strip())

        experience_list.append(
            {
                "id": str(item.id),
                "role": item.job_title or "",
                "company": item.company or "",
                "period": period_text,
                "location": item.location or "",
                "bullets": bullets_list,
            }
        )

    education_list: list[dict[str, Any]] = []
    for item in profile.educations:
        period_text = (item.period or "").strip()
        if not period_text:
            start_text = item.start_date.isoformat() if item.start_date else ""
            end_text = "Present" if item.is_current else (item.end_date.isoformat() if item.end_date else "")
            if start_text and end_text:
                period_text = f"{start_text} – {end_text}"
            else:
                period_text = start_text or end_text

        details_text = (item.description or "").strip()
        if not details_text:
            detail_parts: list[str] = []
            if item.field_of_study and item.field_of_study.strip():
                detail_parts.append(item.field_of_study.strip())
            if item.gpa and item.gpa.strip():
                detail_parts.append(f"GPA: {item.gpa.strip()}")
            details_text = " · ".join(detail_parts)

        education_list.append(
            {
                "id": str(item.id),
                "degree": item.degree or "",
                "institution": item.institution or "",
                "period": period_text,
                "details": details_text,
            }
        )

    projects_list: list[dict[str, Any]] = []
    for item in profile.projects:
        tech_parts: list[str] = []
        for part in item.tech_stack or []:
            text = str(part).strip()
            if text:
                tech_parts.append(text)
        projects_list.append(
            {
                "id": str(item.id),
                "name": item.name or "",
                "tech": ", ".join(tech_parts),
                "description": item.description or "",
            }
        )

    certifications_list: list[dict[str, Any]] = []
    for item in profile.certifications:
        year_text = (item.year or "").strip()
        if not year_text and item.issue_date:
            year_text = str(item.issue_date.year)
        certifications_list.append(
            {
                "id": str(item.id),
                "name": item.name or "",
                "issuer": item.issuer or "",
                "year": year_text,
            }
        )

    return {
        "fullName": user.full_name or "",
        "headline": profile.headline or "",
        "email": user.email or "",
        "phone": profile.phone or "",
        "location": profile.location or "",
        "website": profile.portfolio_url or "",
        "linkedin": profile.linkedin_url or "",
        "github": profile.github_url or "",
        "summary": profile.summary or "",
        "skills": skills_list,
        "experience": experience_list,
        "education": education_list,
        "projects": projects_list,
        "certifications": certifications_list,
        "achievements": list(profile.achievements or []),
        "languages": list(profile.languages or []),
        "volunteering": list(profile.volunteering or []),
        "publications": list(profile.publications or []),
    }


@router.get("")
def get_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if profile is None:
        profile = Profile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)

    return format_profile_response(current_user, profile)


@router.put("")
def save_profile(
    body: FullProfileRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    if profile is None:
        profile = Profile(user_id=current_user.id)
        db.add(profile)
        db.flush()

    try:
        if body.fullName is not None and body.fullName.strip():
            current_user.full_name = body.fullName.strip()[:150]

        profile.headline = body.headline.strip()[:200] or None
        profile.phone = body.phone.strip()[:30] or None
        profile.location = body.location.strip()[:150] or None
        profile.portfolio_url = body.website.strip()[:255] or None
        profile.linkedin_url = body.linkedin.strip()[:255] or None
        profile.github_url = body.github.strip()[:255] or None
        profile.summary = body.summary.strip() or None

        # Replace skills cleanly (deduplicated case-insensitively)
        db.query(ProfileSkill).filter(ProfileSkill.profile_id == profile.id).delete()
        seen_skills: set[str] = set()
        for raw_skill in body.skills:
            skill_name = str(raw_skill).strip()
            if not skill_name:
                continue
            normalized = skill_name.lower()
            if normalized in seen_skills:
                continue
            seen_skills.add(normalized)

            skill = db.query(Skill).filter(Skill.normalized_name == normalized).first()
            if skill is None:
                skill = Skill(
                    name=skill_name[:100],
                    normalized_name=normalized[:100],
                    category="General",
                )
                db.add(skill)
                db.flush()

            db.add(ProfileSkill(profile_id=profile.id, skill_id=skill.id))

        # Replace experience entries
        db.query(Experience).filter(Experience.profile_id == profile.id).delete()
        for item in body.experience:
            role_text = item.role.strip()
            company_text = item.company.strip()
            if not role_text and not company_text:
                continue
            clean_bullets: list[str] = []
            for bullet in item.bullets:
                line = str(bullet).strip()
                if line:
                    clean_bullets.append(line)
            db.add(
                Experience(
                    profile_id=profile.id,
                    job_title=(role_text or "Role")[:150],
                    company=(company_text or "Company")[:200],
                    period=item.period.strip()[:100] or None,
                    location=item.location.strip()[:150] or None,
                    highlights=clean_bullets,
                )
            )

        # Replace education entries
        db.query(Education).filter(Education.profile_id == profile.id).delete()
        for item in body.education:
            degree_text = item.degree.strip()
            institution_text = item.institution.strip()
            if not degree_text and not institution_text:
                continue
            db.add(
                Education(
                    profile_id=profile.id,
                    degree=(degree_text or "Degree")[:150],
                    institution=(institution_text or "Institution")[:200],
                    period=item.period.strip()[:100] or None,
                    description=item.details.strip() or None,
                )
            )

        # Replace project entries (comma-separated string -> JSONB list)
        db.query(Project).filter(Project.profile_id == profile.id).delete()
        for item in body.projects:
            name_text = item.name.strip()
            if not name_text:
                continue
            tech_list: list[str] = []
            for part in item.tech.split(","):
                cleaned = part.strip()
                if cleaned:
                    tech_list.append(cleaned)
            db.add(
                Project(
                    profile_id=profile.id,
                    name=name_text[:200],
                    tech_stack=tech_list,
                    description=item.description.strip() or None,
                )
            )

        # Replace certification entries
        db.query(Certification).filter(Certification.profile_id == profile.id).delete()
        for item in body.certifications:
            name_text = item.name.strip()
            if not name_text:
                continue
            db.add(
                Certification(
                    profile_id=profile.id,
                    name=name_text[:200],
                    issuer=item.issuer.strip()[:200] or None,
                    year=item.year.strip()[:20] or None,
                )
            )

        clean_achievements: list[dict[str, str]] = []
        for idx, item in enumerate(body.achievements):
            title_text = item.title.strip()
            if not title_text:
                continue
            clean_achievements.append(
                {
                    "id": (item.id or f"ach-{idx + 1}").strip()[:60],
                    "title": title_text[:200],
                    "issuer": item.issuer.strip()[:160],
                    "year": item.year.strip()[:20],
                    "description": item.description.strip()[:600],
                }
            )
        profile.achievements = clean_achievements

        clean_languages: list[dict[str, str]] = []
        for idx, item in enumerate(body.languages):
            lang_name = item.name.strip()
            if not lang_name:
                continue
            clean_languages.append(
                {
                    "id": (item.id or f"lang-{idx + 1}").strip()[:60],
                    "name": lang_name[:80],
                    "proficiency": (item.proficiency.strip() or "Professional")[:40],
                }
            )
        profile.languages = clean_languages

        clean_volunteering: list[dict[str, str]] = []
        for idx, item in enumerate(body.volunteering):
            role_text = item.role.strip()
            org_text = item.organization.strip()
            if not role_text and not org_text:
                continue
            clean_volunteering.append(
                {
                    "id": (item.id or f"vol-{idx + 1}").strip()[:60],
                    "role": (role_text or "Volunteer")[:150],
                    "organization": (org_text or "Organization")[:200],
                    "period": item.period.strip()[:100],
                    "description": item.description.strip()[:600],
                }
            )
        profile.volunteering = clean_volunteering

        clean_publications: list[dict[str, str]] = []
        for idx, item in enumerate(body.publications):
            title_text = item.title.strip()
            if not title_text:
                continue
            clean_publications.append(
                {
                    "id": (item.id or f"pub-{idx + 1}").strip()[:60],
                    "title": title_text[:220],
                    "venue": item.venue.strip()[:180],
                    "year": item.year.strip()[:20],
                    "url": item.url.strip()[:300],
                }
            )
        profile.publications = clean_publications

        db.commit()
        db.refresh(profile)
        db.refresh(current_user)
    except Exception:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to save profile.")

    return format_profile_response(current_user, profile)
