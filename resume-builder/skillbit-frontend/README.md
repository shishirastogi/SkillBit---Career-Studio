# SkillBit Frontend (React 19 + Vite 8)

Clean, flat, zero-abstraction React frontend for **SkillBit** — an AI-powered Resume Builder, Career Profile Manager, and Job Skill-Gap Analyzer.

## Quick Start

1. Open the `skillbit-frontend` folder in your IDE (VS Code / Antigravity / Cursor).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite dev server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:5173` in your browser.

## Connecting to the FastAPI Backend

By default, the app works immediately in **Local Mode** (saving resumes, profile, and analysis reports to `localStorage`) so you can design, test, and demo without starting PostgreSQL.

To connect to your FastAPI backend (`http://127.0.0.1:8000`):
1. Open **User Settings** from the top-right dropdown menu.
2. Switch **Connection Mode** to **Live FastAPI Backend** (or update `src/api.js` directly).
3. Ensure your FastAPI server has CORS enabled for `http://localhost:5173`.

## File Structure

- `src/main.jsx` — React entry point
- `src/index.css` — Full design system (Royal Ultramarine hero, Neutral-Gray Resume Builder, Blush Pink Skill Gap, animations, print/PDF rules)
- `src/api.js` — Shared Axios client with JWT Bearer token interceptor
- `src/data.js` — 10 role-specific resume templates, 68-skill taxonomy, learning tips, sample profile & resumes
- `src/ui.jsx` — Creative SkillBit logo, custom rounded duotone SVG icons, and `ThickSlider` component
- `src/App.jsx` — App shell, auth & `#google_token` handling, animated top-right dropdown, smooth screen transitions
- `src/Hero.jsx` — Single-screen Royal Ultramarine hero with tilted resume card and 3 glass-lens bubbles
- `src/Login.jsx` — Sign In, Sign Up (with 6-digit OTP verification), and Continue with Google
- `src/ResumeBuilder.jsx` — Neutral-gray Dashboard, 3-step AI Wizard, and side-by-side Split-Screen Resume Editor
- `src/SkillGap.jsx` — Weighted Job Analysis / Skill Gap Matcher with Blush Pink score card and history
- `src/Profile.jsx` — Career Profile synced directly into Resume Builder & Skill Gap
- `src/Settings.jsx` — Editor defaults, API backend toggle, and local data export/reset
