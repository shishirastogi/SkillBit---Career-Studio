# SkillBit — Complete App Text Inventory (Editable)

Edit any text value directly below and send this file back when you're ready to update the website copy.
Every visible string from every page, modal, dropdown, card, placeholder, button, tooltip, empty state, loading screen, toast, and error message is organized by screen and file.

---

## 1. Browser Tab & Brand Logo (`index.html`, `src/ui.jsx`)

- **Browser Tab `<title>`:** SkillBit — AI Resume Builder & Skill Gap Analyzer
- **Logo Wordmark:** SkillBit
- **Logo Subtitle:** career studio

---

## 2. Global Top Navigation Bar & Dropdown (`src/App.jsx`)

- **Brand Button `aria-label`:** SkillBit Home
- **Logged-Out Button:** Log In
- **Fallback Menu Label:** Workspace
- **Section Label — `analysis`:** Job Analysis
- **Section Label — `resume`:** Resume Builder
- **Section Label — `profile`:** User Profile
- **Section Label — `settings`:** Account Settings
- **Dropdown Item 1:** Job Analysis
- **Dropdown Item 2:** Resume Builder
- **Dropdown Item 3:** User Profile
- **Dropdown Item 4:** Account Settings
- **Dropdown Item 5:** Log Out
- **Google Sign-In Error Fallback:** Google sign-in token could not be verified.
- **Google Demo User Name:** Google User
- **Google Demo User Email:** Authenticated via Google
- **Verified User Fallback Name:** User

---

## 3. Stay Signed In? Modal (`src/App.jsx`)

- **Heading:** Stay signed in?
- **Body Text:** Would you like to stay signed in on this device for **30 days**? If not, you will be logged out automatically when your current browser session ends.
- **Secondary Button (Session Only):** No, this session only
- **Primary Button (30 Days):** Yes, stay signed in (30 days)
- **Primary Button (Loading):** Saving...

---

## 4. Hero / Landing Page (`src/Hero.jsx`)

### Left Column
- **Top Badge Pill:** AI Resume Studio & Skill Gap Engine
- **Main Headline:** Craft sharp resumes that pass every *screen.*
- **Subtitle:** Build tailored, recruiter-ready resumes in a calm neutral workspace, benchmark your skills against real job descriptions, and export crisp PDFs in seconds.
- **Primary CTA (Logged Out):** Start Building Free
- **Primary CTA (Logged In):** Open Resume Builder
- **Metric 1:** `10` — Role Templates
- **Metric 2:** `68+` — Tracked Skills
- **Metric 3:** `1-Click` — Crisp PDF Export

### Right Column — Interactive Resume Card
- **Card Title:** Software Engineer Resume
- **Card Subtitle:** Product Systems · Tailored for Stripe
- **Top-Right Monogram:** CV
- **Section 1 Label:** EXPERIENCE
- **Section 1 Title:** Lumen Web Labs — Frontend Engineer
- **Section 2 Label:** SELECTED SKILLS
- **Section 2 Chips:** React 19, TypeScript, FastAPI, PostgreSQL, Figma, Docker
- **Section 3 Label:** PROJECTS
- **Section 3 Title:** SkillBit Career Suite

### Floating AI Cursor Tag (3-Step Cycle)
- **Step 1:** AI tailored for Stripe · Impact verb boosted
- **Step 2:** 3 required skills matched · +18% score
- **Step 3:** ATS keywords aligned · Clean PDF layout

### Floating Glass Badges
- **Badge 1 Ring:** 94%
- **Badge 1 Title:** ATS Match
- **Badge 1 Subtitle:** 12 of 13 required skills
- **Badge 2 Title:** AI Keyword Lens
- **Badge 2 Subtitle:** Tailored for Stripe · React & SQL
- **Badge 3 Title:** ATS-Ready PDF
- **Badge 3 Subtitle:** Selectable text · Zero bloat

### Bottom Role Ticker
- Software & IT
- Product Design
- Data & Analytics
- Graphic Design
- Management
- Engineering
- Finance & Accounting
- Marketing & Comms
- Healthcare & Edu
- Entry-Level

---

## 5. Login / Signup / OTP Page (`src/Login.jsx`)

### Shared Header
- **Back Button:** Back

### Login Mode
- **Heading:** Welcome back
- **Subtitle:** Sign in to open your Resume Builder and Skill Gap reports.
- **Google Button:** Continue with Google
- **Divider:** or use email
- **Email Field Label:** Email Address
- **Email Placeholder:** you@example.com
- **Password Field Label:** Password
- **Password Placeholder:** Enter your password
- **Submit Button:** Sign In & Open Builder
- **Submit Button (Loading):** Please wait...
- **Footer Text:** New to SkillBit?
- **Footer Link:** Create an account
- **Local Mode Notice (only shown if backend disabled):** Instant Local Mode active

### Signup Mode
- **Heading:** Create your studio account
- **Subtitle:** Verify your email with a quick 6-digit code to save your profile.
- **Full Name Field Label:** Full Name
- **Full Name Placeholder:** e.g., Aarav Mehta
- **Submit Button:** Send 6-Digit OTP
- **Footer Text:** Already have an account?
- **Footer Link:** Sign in

### OTP Verification Mode
- **Heading:** Verify your email
- **Subtitle:** Enter the 6-digit OTP sent to **{email}**. (In Local Mode, enter any 6 digits such as `123456`.)
- **OTP Field Label:** 6-Digit OTP Code
- **OTP Placeholder:** 123456
- **Submit Button:** Verify & Enter Workspace
- **Submit Button (Loading):** Verifying...
- **Secondary Button:** Change Email

### Validation & Error Messages
- **Missing Email/Password:** Please enter your email and password.
- **Login Request Failure:** Could not reach FastAPI backend. Try Demo Mode or start your server.
- **Missing Full Name:** Please enter your full name.
- **Registration Failure:** Registration failed. Check if the FastAPI backend is running.
- **Short OTP:** Enter the 6-digit verification code (any 6 digits work in Demo Mode).
- **OTP Failure:** Invalid or expired OTP code.

---

## 6. Resume Builder — Stage 1: Dashboard (`src/ResumeBuilder.jsx`)

### Top Header & Search
- **Page Heading:** Resume Builder
- **Page Subtitle:** Neutral, distraction-free studio with 10 role-specific templates.
- **Search Placeholder:** Search saved resumes by title, role, or company...
- **Search Clear Button:** ×

### Template Gallery Section
- **Section Heading:** Start a new resume
- **Section Subtext:** Pick a role template or start fresh with AI tailoring
- **Toggle Button (Collapsed):** Show all 10 templates
- **Toggle Button (Expanded):** Collapse gallery
- **Create Card Badge:** AI Powered
- **Create Card Title:** Create New Resume
- **Create Card Subtitle:** Guided AI setup

### Saved Resumes Section & Toolbar
- **Section Heading:** Saved resumes
- **Sort Label:** Sort
- **Sort Option 1:** Last Modified
- **Sort Option 2:** Date Created
- **Sort Option 3:** A – Z
- **View Toggle `aria-label`:** View mode
- **Grid View Tooltip:** Grid view
- **List View Tooltip:** List view
- **Upload Button:** Upload Resume
- **Card Subtitle Format:** `{company} · Edited {date}`
- **List Date Format:** `Updated {date}`
- **Empty State Text:** No resumes match your search.
- **Empty State Button:** Create your first resume

### 3-Dot Action Menu (Grid & List)
- **Trigger `aria-label`:** Resume actions
- **Item 1:** Edit
- **Item 2:** View
- **Item 3:** Download PDF
- **Item 4:** Delete

### Quick View Modal
- **Primary Button:** Open in Editor
- **Secondary Button:** Close

### Dashboard Error Messages
- **Delete Failure:** Failed to delete resume.
- **Upload Failure:** Failed to upload resume file.
- **PDF Download Failure:** Failed to download PDF. Please try again.

---

## 7. Resume Builder — Stage 2: AI Creation Wizard (`src/ResumeBuilder.jsx`)

### Top Bar & Step Pills
- **Back Button:** Back to Resumes
- **Step Pill 1:** 1. Role & Context
- **Step Pill 2:** 2. Visual Preferences

### Step 1: Role & Context
- **Heading:** Tell SkillBit what you are applying for
- **Subtitle:** Provide your target role, optional job description, and where to pull your background from.
- **Job Title Label:** Job Title
- **Job Title Placeholder:** e.g., Frontend Software Engineer
- **Company Dropdown Label:** Optimize for Target Company
- **Custom Company Label:** Custom Company Name
- **Custom Company Placeholder:** Type the company name manually...
- **Job Description Label:** Job Description (Optional — boosts keyword tailoring)
- **Job Description Placeholder:** Paste key responsibilities and skills from the job posting...
- **Context Source Label:** User Profile Context Source
- **Source Card 1 Title:** SkillBit Profile
- **Source Card 1 Subtitle:** Auto-fill from your saved account profile
- **Source Card 2 Title:** Upload Resume
- **Source Card 2 Subtitle:** Upload PDF, DOCX, or TXT and tailor it to this role
- **Source Card 3 Title:** Copy & Paste
- **Source Card 3 Subtitle:** Paste raw experience or summary text
- **Upload Field Label:** Upload Existing Resume (.pdf, .docx, .txt)
- **Upload Button (Empty):** Choose Resume File
- **Upload Button (Selected):** Change File
- **Upload Empty Note:** No file selected yet — AI will rewrite it for the target role.
- **Paste Field Label:** Paste Your Background / Highlights
- **Paste Placeholder:** Paste your bio, projects, or previous resume text...
- **Cancel Button:** Cancel
- **Next Button:** Next: Styling Preferences
- **Missing File Error (Step 1):** Please upload a resume file (.pdf, .docx, or .txt) before continuing.

### Step 2: Visual Preferences
- **Heading:** Choose template, tone & typography
- **Subtitle:** You can refine every margin, size, and heading color live inside the editor.
- **Template Grid Label:** Role Template (10 Available)
- **Color Label:** Heading & Subheading Color
- **Custom Color Tooltip:** `Custom color ({hex})`
- **Custom Color `aria-label`:** Custom heading accent color
- **Font Label:** Primary Font Family
- **Back Button:** Back
- **Generate Button:** Generate Resume
- **Missing File Error (On Generate):** Please upload a resume file (.pdf, .docx, or .txt) first.
- **Generation Failure:** AI resume generation failed. Check backend logs and try again.

### Loading Screen (`generating`)
- **Heading:** Crafting your tailored resume...
- **Subtitle:** Aligning experience bullets, structuring ATS-safe headings, and calibrating typography.
- **Progress Format:** `{percent}% complete`

---

## 8. Resume Builder — Stage 3: Split-Screen Editor (`src/ResumeBuilder.jsx`)

### Editor Top Bar
- **Back Button:** All Resumes
- **Title Input `aria-label`:** Resume title
- **Preview Toggle (In Edit Mode):** Preview
- **Preview Toggle (In Preview Mode):** Edit Mode
- **Save Button:** Save
- **Export Button:** Export PDF

### Page Canvas Controls
- **Page Divider Label:** `Page {n}`
- **Page Badge Label:** `Page {n} of {total}`
- **Overflow Pill Button:** Overflow · Split to next page
- **Overflow Pill Tooltip:** Move overflowing content onto the next page
- **Delete Page Icon Tooltip / `aria-label`:** `Delete Page {n}`
- **Bottom Add Page Button:** + Add Page

### Sidebar Card 1: Text Formatting
- **Card Title:** Text Formatting
- **Bold Tooltip:** Bold (`B`)
- **Italic Tooltip:** Italic (`I`)
- **Underline Tooltip:** Underline (`U`)
- **Undo Tooltip:** Undo
- **Redo Tooltip:** Redo
- **Text Size Label:** Text Size
- **Decrease Size Tooltip:** Decrease selected text size (`A−`)
- **Increase Size Tooltip:** Increase selected text size (`A+`)
- **Default Size Readout:** Auto
- **Size Readout Format:** `{px}px`
- **Align Left Tooltip:** Align Left
- **Align Center Tooltip:** Align Center
- **Align Right Tooltip:** Align Right
- **Justify Tooltip:** Justify
- **Bullet List Button:** • Bullet List
- **Numbered List Button:** 1. Numbered
- **Link Button (New):** Attach Link
- **Link Button (Existing):** Edit Link
- **Link Input Placeholder:** https://example.com or mailto:...
- **Link Input `aria-label`:** Link URL
- **Link Apply Button:** Apply
- **Link Unlink Button:** Unlink
- **Link Close Tooltip:** Close

### Sidebar Card 2: Typography & Tone
- **Card Title:** Typography & Tone
- **Font Family Label:** Font Family
- **Color Label:** Text & Heading Color
- **Color Helper Hint:** Applies to selected text, or headings if none selected.
- **Custom Color Tooltip:** `Custom color ({hex})`
- **Custom Color `aria-label`:** Custom text and heading color
- **Font Size Slider Label:** Font Size (`px`)
- **Line Height Slider Label:** Line Height (`×`)

### Sidebar Card 3: Page Layout & Margins
- **Card Title:** Page Layout & Margins
- **Paper Button 1:** US Letter
- **Paper Button 2:** ISO A4
- **Pages Label:** Pages
- **Reflow Button (shown when overflowing):** Fit & Split Overflowing Pages
- **Horizontal Margins Slider Label:** Horizontal Margins (`px`)
- **Vertical Margins Slider Label:** Vertical Margins (`px`)
- **Paragraph Spacing Slider Label:** Paragraph Spacing (`px`)

### Editor Toasts & Feedback Messages
- **No Text Selected (Link):** Select text to attach a link
- **Empty Link URL:** Enter a valid URL
- **Blocked Protocol:** Unsafe URL protocol blocked
- **Link Updated:** Link updated
- **Link Attached:** Link attached
- **Link Removed:** Link removed
- **Page Added:** `Page {n} added`
- **Page Removed:** Page removed
- **No Text Selected (Font Size):** Select text to resize
- **Save Success:** Saved just now
- **Save Failure:** Save failed
- **PDF Export Failure:** PDF export failed

---

## 9. Job Analysis / Skill Gap (`src/SkillGap.jsx`)

### Stage 1: Input Page
- **Page Heading:** Job Analysis & Skill Matching
- **Page Subtitle:** Insert the target job description and pick which resume or profile details to compare against.
- **Step Pill 1:** 1. Job & Details
- **Step Pill 2:** 2. Match Report
- **Source Label:** Select Candidate Details From
- **Source Tab 1:** Existing Profile
- **Source Tab 2:** Saved Resumes
- **Source Tab 3 (Empty):** Upload Resume
- **Saved Resume Label:** Select Saved Resume
- **No Saved Resumes Note:** No saved resumes yet. Create one in Resume Builder or upload a file above.
- **Job Title Label:** Target Job Title
- **Default Job Title:** Senior Frontend & Full-Stack Engineer
- **Job Title Placeholder:** e.g., Full-Stack Software Engineer
- **Job Description Label:** Job Description
- **Job Description Placeholder:** Paste the full job description with Required and Preferred skills...
- **Scoring Helper Note:** Weighted score: Required skills (2.0×), Preferred skills (1.0×), Related skills (0.5× credit).
- **Submit Button:** Analyze Skill Match
- **History Card Heading:** Recent Analysis History

### Stage 1 Validation & Error Messages
- **Empty JD:** Please paste a job description first.
- **No Resume Selected:** Please select a saved resume or choose another source.
- **Analysis Failure:** Skill gap analysis failed. Check backend logs and try again.

### Stage 2: Waiting Screen
- **Heading:** Please wait — generating your report
- **Status (< 30%):** Reading your candidate details...
- **Status (30%–54%):** Comparing required & preferred skills with AI...
- **Status (55%–79%):** Building learning & project recommendations...
- **Status (80%+):** Finalizing your personalized match report...
- **Progress Format:** `{percent}% complete`

### Stage 3: Match Report Page
- **Back Button:** New Analysis
- **Score Card Tag:** Match Score
- **Source Line:** `Checked against: {sourceLabel}`
- **Stat 1:** Exact
- **Stat 2:** Related
- **Stat 3:** Missing
- **Exact Group Heading:** `Exact Matches ({count})`
- **Exact Empty Note:** None yet
- **Related Group Heading:** `Related Skills — Half Credit ({count})`
- **Related Empty Note:** None detected
- **Missing Group Heading:** `Missing Skills ({count})`
- **Missing Empty Note:** Zero gaps — strong alignment!
- **Recommendations Heading:** Recommended Projects & Study Path
- **History Card Heading:** Recent Analysis History
- **Empty Report Card Heading:** No report selected
- **Empty Report Card Body:** Start a new analysis to compare your resume or profile against a job posting.
- **Empty Report Card Button:** Start Analysis

### Default Sample Job Description (`src/data.js`)
```text
Senior Frontend & Full-Stack Engineer — Product Platform

Required Qualifications:
- Strong proficiency in React, TypeScript, JavaScript, and HTML/CSS
- Experience building REST APIs using Python, FastAPI, or Node.js
- Solid database fundamentals with PostgreSQL and SQL
- Hands-on experience with Git, Docker, and CI/CD pipelines
- Deep care for UI/UX Design, Accessibility (WCAG), and Design Systems

Preferred / Bonus Skills:
- Experience with Next.js, Tailwind CSS, or GraphQL
- Familiarity with AWS, Redis, and Playwright end-to-end testing
```

---

## 10. User Profile (`src/Profile.jsx`)

### Page Header
- **Heading:** User Profile
- **Subtitle:** Your master career record. Every update feeds directly into AI Resume Builder and Job Analysis.
- **Save Button:** Save Profile
- **Save Button (Saving):** Saving...
- **Success Notice (Local Mode):** Profile synced with Resume Builder & Skill Gap
- **Success Notice (Live Mode):** Profile saved to your account
- **Save Error Fallback:** Failed to save profile.

### Card 1: Personal Details
- **Card Title:** Personal Details
- **Field 1:** Full Name
- **Field 2:** Headline / Target Role
- **Field 3:** Email
- **Field 4:** Phone
- **Field 5:** Location
- **Field 6:** Portfolio Website (placeholder: `yoursite.com`)
- **Field 7:** LinkedIn URL (placeholder: `linkedin.com/in/yourhandle`)
- **Field 8:** GitHub URL (placeholder: `github.com/yourhandle`)
- **Field 9:** Professional Summary

### Card 2: Skills
- **Card Title:** `Skills ({count})`
- **Input Placeholder:** Add a skill (e.g., Docker, GraphQL, Figma)...
- **Add Button:** Add
- **Chip Remove `aria-label`:** `Remove {skill}`

### Card 3: Work Experience
- **Card Title:** `Work Experience ({count})`
- **Add Button:** + Add Role
- **Empty Note:** No work experience added yet. Include full-time roles, internships, or freelance work.
- **Fields:** Role, Company, Period, Location, Impact Bullets (one per line)
- **Remove Button:** Remove role
- **New Role Defaults:** `New Role Title` / `Company Name` / `2026 – Present` / `Remote` / `Describe your key measurable contribution here.`

### Card 4: Education
- **Card Title:** `Education ({count})`
- **Add Button:** + Add Education
- **Empty Note:** No education added yet. Add your degrees, diplomas, GPA, and relevant coursework.
- **Fields:** Degree / Program, Institution, Period, GPA / Honors / Details
- **Remove Button:** Remove education
- **New Entry Defaults:** `Degree / Program` / `University or Institute` / `2022 – 2026` / `GPA, honors, or relevant coursework`

### Card 5: Projects
- **Card Title:** `Projects ({count})`
- **Add Button:** + Add Project
- **Empty Note:** No projects added yet. Showcase case studies, apps, or portfolio builds.
- **Fields:** Project Name, Tech Stack / Tools, Description
- **Remove Button:** Remove project
- **New Entry Defaults:** `New Project` / `React, FastAPI` / `Short summary of what you built and its impact.`

### Card 6: Certifications & Licenses
- **Card Title:** `Certifications & Licenses ({count})`
- **Add Button:** + Add Certification
- **Empty Note:** No certifications added yet. Add AWS, CFA, RN, PMP, or course certificates.
- **Fields:** Certification / License, Issuer, Year (placeholder: `2026`)
- **Remove Button:** Remove certification
- **New Entry Defaults:** `Certification or License Name` / `Issuing Organization` / `2026`

### Card 7: Achievements & Awards
- **Card Title:** `Achievements & Awards ({count})`
- **Add Button:** + Add Achievement
- **Empty Note:** Add hackathons, scholarships, sales clubs, rankings, or workplace awards.
- **Fields:** Title, Issuer / Event, Year (placeholder: `2026`), Details
- **Remove Button:** Remove achievement
- **New Entry Defaults:** `Award or Recognition` / `Organization / Event` / `2026` / `What earned this recognition and measurable impact.`

### Card 8: Languages
- **Card Title:** `Languages ({count})`
- **Add Button:** + Add Language
- **Empty Note:** List spoken languages and proficiency levels (e.g., English — Fluent).
- **Fields:** Language (placeholder: `English, Spanish, Hindi...`), Proficiency
- **Proficiency Options:** Native, Fluent, Professional, Conversational, Basic
- **Remove Button:** Remove language

### Card 9: Volunteering & Leadership
- **Card Title:** `Volunteering & Leadership ({count})`
- **Add Button:** + Add Experience
- **Empty Note:** Highlight clubs, mentorship, NGO work, or community leadership roles.
- **Fields:** Role, Organization, Period, Impact / Responsibilities
- **Remove Button:** Remove entry
- **New Entry Defaults:** `Volunteer Role` / `Organization or Club` / `2025 – Present` / `Key initiative led or community impact delivered.`

### Card 10: Publications & Research
- **Card Title:** `Publications & Research ({count})`
- **Add Button:** + Add Publication
- **Empty Note:** Add papers, technical articles, case studies, or conference talks.
- **Fields:** Title, Journal / Conference / Platform, Year (placeholder: `2026`), Link (optional) (placeholder: `https://...`)
- **Remove Button:** Remove publication
- **New Entry Defaults:** `Paper, Article, or Research Title` / `Journal / Conference / Platform` / `2026`

### Card 11: Saved Resumes
- **Card Title:** `Saved Resumes ({count})`
- **Header Button:** Open Resume Builder
- **Loading Note:** Loading saved resumes...
- **Empty Note:** No saved resumes yet. Create or upload one in Resume Builder.
- **Row Button:** View

---

## 11. Account Settings (`src/Settings.jsx`)

### Page Header
- **Heading:** Account Settings
- **Subtitle:** Manage your email, password, app theme, light/dark mode, and account data.

### Card 1: Account & Photo
- **Card Title:** Account
- **Fallback Name / Email:** Guest / Not signed in
- **Avatar `alt`:** Profile picture
- **Upload Button (No Photo):** Upload Photo
- **Upload Button (Has Photo):** Change Photo
- **Upload Button (Busy):** Saving...
- **Remove Button:** Remove
- **Paper Format Label:** Default Paper Format
- **Paper Option 1:** US Letter (8.5 × 11 in)
- **Paper Option 2:** ISO A4 (210 × 297 mm)
- **Avatar Errors:**
  - Please select a PNG, JPG, or WEBP image.
  - Profile picture must be 2 MB or smaller.
  - Failed to upload profile picture.
  - Failed to remove profile picture.
- **Notices:**
  - Profile picture updated
  - Profile picture removed
  - Paper size updated
  - Paper size saved
  - Could not save paper size

### Card 2: Appearance & Theme
- **Card Title:** Appearance & Theme
- **Color Mode Heading:** Color Mode
- **Color Mode Subtext:** Switch between Light Mode and Dark Mode
- **Segmented Button 1:** Light
- **Segmented Button 2:** Dark
- **App Theme Label:** App Theme
- **Theme 1:** Royal Ultramarine — Classic indigo hero with soft blush accents
- **Theme 2:** Emerald Forest — Deep evergreen palette with crisp mint highlights
- **Theme 3:** Velvet Plum — Warm royal plum gradient with soft peach accents
- **Theme Notice:** `Theme changed to {name}`

### Card 3: Change Email Address
- **Card Title:** Change Email Address
- **Field 1:** Current Email
- **Field 2:** New Email Address (placeholder: `you@newdomain.com`)
- **Field 3:** Confirm with Current Password (placeholder: `Enter your current password`)
- **Submit Button:** Update Email Address
- **Submit Button (Loading):** Updating...
- **Validation Error:** Please enter your new email address and current password.
- **Success:** Email address updated successfully.
- **Failure Fallback:** Failed to update email address.

### Card 4: Change Password
- **Card Title:** Change Password
- **Field 1:** Current Password (placeholder: `Enter your current password`)
- **Field 2:** New Password (placeholder: `At least 8 characters`)
- **Field 3:** Confirm New Password (placeholder: `Re-enter your new password`)
- **Submit Button:** Update Password
- **Submit Button (Loading):** Updating...
- **Validation Errors:**
  - Please fill in all password fields.
  - New password must be at least 8 characters long.
  - New password and confirmation do not match.
- **Success:** Password changed successfully.
- **Failure Fallback:** Failed to change password.

### Card 5: Account Data
- **Card Title:** Account Data
- **Description:** Permanently remove your saved profile details, resumes, and job match reports from your account. Your login email and password will remain active.
- **Primary Button:** Remove Account Data
- **Inline Confirm Text:** This cannot be undone. Remove all saved resumes, profile, and reports?
- **Cancel Button:** Cancel
- **Confirm Button:** Confirm Remove
- **Confirm Button (Loading):** Removing...
- **Success:** All saved profile data, resumes, and reports have been removed.
- **Failure Fallback:** Failed to remove account data.

---

## 12. Templates, Fonts, Swatches & Preset Lists (`src/data.js`)

### 10 Role Templates
1. **Software & IT** (`Software & IT`)
   - **Tagline:** Jake's / FAANG single-column format built for maximum ATS clarity
   - **Section Order Label:** Skills · Experience · Projects · Education
   - **Default Role:** Senior Software Engineer
2. **Graphic Design** (`Graphic Design`)
   - **Tagline:** Editorial typography hierarchy with bold accent bar and portfolio focus
   - **Section Order Label:** Profile · Projects · Experience · Skills
   - **Default Role:** Senior Brand & Visual Designer
3. **Management** (`Management`)
   - **Tagline:** Executive consulting layout with framed header and KPI leadership focus
   - **Section Order Label:** Summary · Experience · Skills · Education
   - **Default Role:** Director of Operations
4. **Product Design** (`Product Design`)
   - **Tagline:** Clean UX case-study structure placing portfolio work and craft up front
   - **Section Order Label:** Summary · Case Studies · Experience · Tools
   - **Default Role:** Staff Product Designer
5. **Engineering** (`Engineering`)
   - **Tagline:** Structured spec-sheet hierarchy with crisp tinted section bands
   - **Section Order Label:** Summary · Skills · Experience · Projects
   - **Default Role:** Mechanical Systems Engineer
6. **Marketing & Comms** (`Marketing`)
   - **Tagline:** Modern growth format highlighting campaign ROI, CAC/LTV, and channels
   - **Section Order Label:** Summary · Experience · Campaigns · Skills
   - **Default Role:** Growth Marketing Manager
7. **Finance & Accounting** (`Finance`)
   - **Tagline:** Wall Street / Harvard MCS classic serif with disciplined alignment
   - **Section Order Label:** Experience · Education · Certs · Skills
   - **Default Role:** Financial Analyst, CFA
8. **Data & Analytics** (`Data & Analytics`)
   - **Tagline:** Quant-first technical layout foregrounding pipelines, SQL, and ML impact
   - **Section Order Label:** Summary · Stack · Experience · Projects
   - **Default Role:** Senior Data Analyst
9. **Healthcare & Education** (`Healthcare / Edu`)
   - **Tagline:** Credential-first compliance layout with active licenses pinned at top
   - **Section Order Label:** Licenses · Summary · Experience · Education
   - **Default Role:** Registered Nurse (BSN, RN)
10. **General & Entry-Level** (`Entry-Level`)
    - **Tagline:** Harvard new-grad layout placing education and capstone projects first
    - **Section Order Label:** Education · Projects · Skills · Experience
    - **Default Role:** Associate Software Engineer

### Target Company Dropdown Options
- Google, Microsoft, Amazon, Meta, Apple, Stripe, Netflix, Accenture, IBM, Figma, Vercel, Other

### Color Swatch Names
- Charcoal (`#181A1F`), Graphite (`#373B44`), Slate (`#525866`), Warm Ink (`#3B3530`), Deep Pine (`#1F3A32`), Burgundy Ink (`#4A1F2B`)

### Font Labels
- Plus Jakarta Sans, Inter, DM Sans, Manrope, IBM Plex Sans, Source Sans 3, Bricolage Grotesque, Lora (Serif), EB Garamond (Serif), Merriweather (Serif), Playfair Display (Serif), Instrument Serif, JetBrains Mono

### Template Preview Dummy Resumes (`TEMPLATE_PREVIEWS`)

#### `software-it`
- **Name:** Rohan Verma
- **Headline:** Senior Software Engineer
- **Contact:** `rohan@verma.dev  |  +1 415 555 0142  |  San Francisco, CA  |  github.com/rohanv`
- **TECHNICAL SKILLS:** Languages: `TypeScript, Python, Go, SQL, C++` / Systems & Cloud: `React, FastAPI, PostgreSQL, Redis, Docker, AWS`
- **EXPERIENCE:** Software Engineer II — CloudScale Inc. (`2023 – Present`)
  - Reduced API p99 latency by 44% across 18M daily requests via Redis pipelining.
  - Led migration of billing pipeline to idempotent workers, cutting incidents by 70%.
- **PROJECTS:** EdgeTrace Profiler — Go, OpenTelemetry (`Open Source`)
  - Built distributed trace visualizer adopted by 1,200+ GitHub stars.
- **EDUCATION:** B.Tech, Computer Science — IIT Roorkee · GPA 8.8/10 (`2019 – 2023`)

#### `graphic-design`
- **Name:** Maya Kapoor
- **Headline:** Brand & Visual Designer
- **Contact:** `maya@kapoor.studio  •  mayakapoor.design  •  Mumbai, India`
- **PROFILE:** Editorial and identity designer crafting print systems, brand worlds, and high-converting digital campaigns for consumer brands.
- **SELECTED PROJECTS:** Kala Coffee — Global Rebrand — Identity, Packaging, Type System (`2025`)
  - Redesigned 14 SKU packaging lines, lifting retail shelf sell-through by 31%.
- **EXPERIENCE:** Senior Graphic Designer — Atelier North (`2022 – Present`)
  - Directed typography and campaign art across 20+ product launches and lookbooks.
- **TOOLS & CRAFT:** Core: `Illustrator, InDesign, Photoshop, Figma, After Effects, Print Pre-Press`

#### `management`
- **Name:** Vikram Nair
- **Headline:** Director of Operations
- **Contact:** `v.nair@execmail.com  •  +1 212 555 0198  •  New York, NY  •  linkedin.com/in/vnair`
- **EXECUTIVE SUMMARY:** Strategic operations leader managing $28M P&L and 45-person cross-functional teams across SaaS delivery, procurement, and revenue operations.
- **LEADERSHIP EXPERIENCE:** Director of Operations — Meridian Logistics Group (`2021 – Present`)
  - Expanded gross margin by 620 bps ($4.1M annualized) via vendor consolidation.
  - Scaled regional hub SLA adherence from 86% to 98.4% in 3 quarters.
- **CORE COMPETENCIES:** Leadership: `P&L Ownership, GTM Strategy, Board Reporting, Lean Six Sigma`
- **EDUCATION:** MBA, Strategy & Operations — INSEAD (`2017 – 2018`)

#### `product-design`
- **Name:** Ananya Rao
- **Headline:** Staff Product Designer
- **Contact:** `ananya.design  •  ananya@rao.ux  •  Bengaluru, India`
- **SUMMARY:** Systems-minded UX/UI designer partnering with product and engineering to ship accessible SaaS workflows and cohesive multi-brand design systems.
- **SELECTED CASE STUDIES:** Checkout Flow Redesign — Figma, Usability Testing (`+19% Conv.`)
  - Cut checkout drop-off by 19% across 600K monthly sessions through progressive steps.
- **EXPERIENCE:** Lead Product Designer — Linearity Labs (`2022 – Present`)
  - Owned 180+ WCAG AA components adopted across 5 web and mobile squads.
- **DESIGN STACK:** Methods: `Figma, Prototyping, Research Synthesis, Design Tokens, HTML/CSS`

#### `engineering`
- **Name:** Daniel Brooks
- **Headline:** Mechanical Systems Engineer
- **Contact:** `dbrooks@engmail.com  |  (312) 555-0184  |  Chicago, IL  |  PE Candidate`
- **TECHNICAL COMPETENCIES:** CAD / Simulation: `SolidWorks, ANSYS FEA, AutoCAD, MATLAB, GD&T (ASME Y14.5)` / Standards: `ISO 9001, DFMEA, Six Sigma Green Belt, Lean Manufacturing`
- **ENGINEERING EXPERIENCE:** Senior Mechanical Engineer — Apex Industrial Robotics (`2021 – Present`)
  - Redesigned actuator housing reducing assembly mass by 22% and unit BOM by $38.
  - Authored validation test protocols cutting prototype failure rate by 35%.
- **TECHNICAL PROJECTS:** Thermal Cooling Manifold — ANSYS CFD, CNC 6061 (`2024`)
  - Lowered peak junction temperatures by 14°C under continuous 450W load.
- **EDUCATION:** M.S., Mechanical Engineering — University of Michigan (`2019 – 2021`)

#### `marketing`
- **Name:** Priya Sethi
- **Headline:** Growth Marketing Manager
- **Contact:** `priya@sethigrowth.com  •  +44 20 7946 0123  •  London, UK`
- **BRAND & GROWTH SUMMARY:** Full-funnel demand generation leader driving profitable B2B SaaS growth across paid acquisition, lifecycle email, SEO, and product-led content.
- **EXPERIENCE:** Growth Marketing Manager — FlowStack SaaS (`2022 – Present`)
  - Scaled qualified pipeline 2.8x ($6.4M ARR) while lowering blended CAC by 27%.
  - Launched SEO content hub growing organic signups from 9K to 42K/month.
- **CAMPAIGN HIGHLIGHTS:** Annual Benchmark Report — Content + PR + Paid Social (`4.3x ROAS`)
  - Generated 3,800 MQLs and earned backlinks from 45 industry publications.
- **MARKETING STACK:** Tools: `HubSpot, GA4, Salesforce, Google Ads, Meta Ads, Mixpanel`

#### `finance`
- **Name:** Arjun Malhotra, CFA
- **Headline:** Corporate Finance & FP&A Analyst
- **Contact:** `arjun.malhotra@mail.com  |  +1 646 555 0175  |  New York, NY`
- **EXPERIENCE:** Senior Financial Analyst — Summit Capital Partners (`2022 – Present`)
  - Built 3-statement LBO and DCF models supporting $420M in middle-market acquisitions.
  - Automated monthly variance deck in Excel VBA/SQL, saving 18 analyst hours per cycle.
- **EDUCATION:** B.S., Finance & Economics (Magna Cum Laude) — Wharton School · GPA 3.88/4.00 (`2018 – 2022`)
- **CERTIFICATIONS & LICENSES:** CFA Charterholder · Financial Modeling & Valuation (FMVA) — CFA Institute (`2024`)
- **SKILLS:** Technical: `DCF/LBO Modeling, Bloomberg, Capital IQ, Excel VBA, SQL, Power BI`

#### `data-analytics`
- **Name:** Elena Park
- **Headline:** Senior Data Analyst
- **Contact:** `elena.park@data.io  |  Seattle, WA  |  linkedin.com/in/elenapark`
- **TECHNICAL STACK:** Data & BI: `SQL, Python (pandas, scikit-learn), dbt, BigQuery, Snowflake, Tableau` / Analytics: `A/B Experimentation, Causal Inference, Forecasting, Cohort Modeling`
- **EXPERIENCE:** Senior Data Analyst — Northstar Commerce (`2022 – Present`)
  - Built automated churn-propensity model saving $1.9M in annual recurring revenue.
  - Standardized 35 dbt KPI models powering executive Looker dashboards company-wide.
- **MODELING PROJECTS:** Demand Forecasting Engine — Python, Prophet, Airflow (`-18% MAPE`)
  - Cut inventory stockouts by 18% across 14 regional fulfillment centers.
- **EDUCATION:** M.S., Data Science — University of Washington (`2020 – 2022`)

#### `healthcare-edu`
- **Name:** Sarah Chen, BSN, RN
- **Headline:** Registered Nurse — Acute Care
- **Contact:** `s.chen@caremail.org  •  (617) 555-0136  •  Boston, MA`
- **LICENSES & CERTIFICATIONS:** Active: `RN License #MA-482910 (Exp. 2027) · BLS, ACLS, PALS (AHA)` / Specialty: `CCRN Critical Care Certified · Epic EHR Proficient`
- **SUMMARY:** Compassionate acute care RN with 5+ years managing high-acuity ICU patients, mentoring new graduate nurses, and driving infection-control compliance.
- **CLINICAL EXPERIENCE:** Charge Nurse — Medical ICU — Harborview Medical Center (`2021 – Present`)
  - Coordinated care for 24-bed unit maintaining 96% patient satisfaction scores.
  - Led bedside handoff protocol reducing medication variance events by 32%.
- **EDUCATION:** Bachelor of Science in Nursing (BSN) — Boston College · Honors (`2017 – 2021`)

#### `entry-level`
- **Name:** Nikhil Sharma
- **Headline:** Software Engineering Graduate
- **Contact:** `nikhil@sharma.dev  |  Pune, India  |  github.com/nikhils  |  linkedin.com/in/nikhils`
- **EDUCATION:** B.E., Information Technology — Pune Institute of Computer Technology · CGPA 9.1/10 (`2022 – 2026`)
- **PROJECTS:** CampusSync — Smart Placement Portal — React, FastAPI, PostgreSQL (`2025`)
  - Built resume matcher and interview scheduler used by 850+ graduating seniors.
- **TECHNICAL SKILLS:** Stack: `JavaScript, Python, React, Node.js, SQL, Git, Docker, REST APIs`
- **EXPERIENCE & INTERNSHIPS:** Software Engineering Intern — NovaTech Solutions (`Summer 2025`)
  - Shipped automated CSV reporting service cutting manual QA checks by 60%.
