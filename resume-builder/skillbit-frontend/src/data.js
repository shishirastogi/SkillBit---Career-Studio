export const RESUME_TEMPLATES = [
  {
    id: 'software-it',
    name: 'Software & IT',
    category: 'Software & IT',
    tagline: 'Clean single-column technical layout built for ATS parsing',
    defaultFont: 'Plus Jakarta Sans',
    defaultAccent: '#181A1F',
    layoutStyle: 'classic'
  },
  {
    id: 'graphic-design',
    name: 'Graphic Design',
    category: 'Graphic Design',
    tagline: 'Editorial header hierarchy with strong visual balance',
    defaultFont: 'Bricolage Grotesque',
    defaultAccent: '#2B2F36',
    layoutStyle: 'editorial'
  },
  {
    id: 'management',
    name: 'Management',
    category: 'Management',
    tagline: 'Executive summary focus with crisp metrics and KPI callouts',
    defaultFont: 'Lora',
    defaultAccent: '#1F242D',
    layoutStyle: 'executive'
  },
  {
    id: 'product-design',
    name: 'Product Design',
    category: 'Product Design',
    tagline: 'Case-study friendly rhythm for UX/UI and product craft',
    defaultFont: 'Plus Jakarta Sans',
    defaultAccent: '#373B44',
    layoutStyle: 'editorial'
  },
  {
    id: 'engineering',
    name: 'Engineering',
    category: 'Engineering',
    tagline: 'Structured technical spec blocks with dense readability',
    defaultFont: 'Plus Jakarta Sans',
    defaultAccent: '#181A1F',
    layoutStyle: 'classic'
  },
  {
    id: 'marketing',
    name: 'Marketing & Comms',
    category: 'Marketing',
    tagline: 'Campaign-driven storytelling with clear impact metrics',
    defaultFont: 'Bricolage Grotesque',
    defaultAccent: '#3D424C',
    layoutStyle: 'modern'
  },
  {
    id: 'finance',
    name: 'Finance & Accounting',
    category: 'Finance',
    tagline: 'Conservative serif typography with sharp horizontal rules',
    defaultFont: 'Lora',
    defaultAccent: '#181A1F',
    layoutStyle: 'executive'
  },
  {
    id: 'data-analytics',
    name: 'Data & Analytics',
    category: 'Data & Analytics',
    tagline: 'Highlights modeling stacks, pipelines, and quantitative wins',
    defaultFont: 'Plus Jakarta Sans',
    defaultAccent: '#262A33',
    layoutStyle: 'classic'
  },
  {
    id: 'healthcare-edu',
    name: 'Healthcare & Education',
    category: 'Healthcare / Edu',
    tagline: 'Credential-first layout highlighting licenses and coursework',
    defaultFont: 'Lora',
    defaultAccent: '#2F343D',
    layoutStyle: 'classic'
  },
  {
    id: 'entry-level',
    name: 'General & Entry-Level',
    category: 'Entry-Level',
    tagline: 'Project-forward format ideal for graduates and career switchers',
    defaultFont: 'Plus Jakarta Sans',
    defaultAccent: '#181A1F',
    layoutStyle: 'modern'
  }
];

export const TARGET_COMPANIES = [
  'Google',
  'Microsoft',
  'Amazon',
  'Meta',
  'Apple',
  'Stripe',
  'Netflix',
  'Accenture',
  'IBM',
  'Figma',
  'Vercel',
  'Other'
];

export const RESUME_FONTS = [
  { label: 'Plus Jakarta Sans', value: "'Plus Jakarta Sans', sans-serif" },
  { label: 'Inter', value: "'Inter', sans-serif" },
  { label: 'DM Sans', value: "'DM Sans', sans-serif" },
  { label: 'Manrope', value: "'Manrope', sans-serif" },
  { label: 'IBM Plex Sans', value: "'IBM Plex Sans', sans-serif" },
  { label: 'Source Sans 3', value: "'Source Sans 3', sans-serif" },
  { label: 'Bricolage Grotesque', value: "'Bricolage Grotesque', sans-serif" },
  { label: 'Lora (Serif)', value: "'Lora', serif" },
  { label: 'EB Garamond (Serif)', value: "'EB Garamond', serif" },
  { label: 'Merriweather (Serif)', value: "'Merriweather', serif" },
  { label: 'Playfair Display (Serif)', value: "'Playfair Display', serif" },
  { label: 'Instrument Serif', value: "'Instrument Serif', serif" },
  { label: 'JetBrains Mono', value: "'JetBrains Mono', monospace" }
];

export const RESUME_ACCENT_SWATCHES = [
  { name: 'Charcoal', value: '#181A1F' },
  { name: 'Graphite', value: '#373B44' },
  { name: 'Slate', value: '#525866' },
  { name: 'Warm Ink', value: '#3B3530' },
  { name: 'Deep Pine', value: '#1F3A32' },
  { name: 'Burgundy Ink', value: '#4A1F2B' }
];

export const DEFAULT_PROFILE = {
  fullName: 'Aarav Mehta',
  headline: 'Full-Stack Software Engineer & UI/UX Designer',
  email: 'aarav.mehta@skillbit.dev',
  phone: '+91 98765 43210',
  location: 'Bengaluru, India',
  website: 'aaravmehta.dev',
  linkedin: 'linkedin.com/in/aaravmehta',
  summary:
    'Product-focused software engineer and interface designer with experience shipping React, Python/FastAPI, and PostgreSQL web applications. Combines clean visual systems with measurable performance and accessibility improvements.',
  skills: [
    'React',
    'JavaScript',
    'TypeScript',
    'Python',
    'FastAPI',
    'PostgreSQL',
    'HTML/CSS',
    'Node.js',
    'Figma',
    'UI/UX Design',
    'Git',
    'Docker',
    'SQL',
    'REST API'
  ],
  experience: [
    {
      id: 'exp-1',
      role: 'Product Frontend Engineer',
      company: 'Lumen Web Labs',
      period: 'May 2025 – Present',
      location: 'Remote',
      bullets: [
        'Architected a modular React 19 + Vite workspace used by 4,200+ monthly job seekers, reducing bundle load time by 38%.',
        'Designed and shipped a split-screen document editor with live formatting controls and zero-layout-shift PDF exports.',
        'Partnered with backend engineers on FastAPI JWT authentication and PostgreSQL schema optimizations.'
      ]
    },
    {
      id: 'exp-2',
      role: 'UI/UX & Brand Design Intern',
      company: 'Studio Kinetix',
      period: 'Jun 2024 – Apr 2025',
      location: 'Hybrid',
      bullets: [
        'Created accessible design systems, component libraries, and typography scales across 6 client web products.',
        'Improved onboarding completion rate by 24% through iterative usability testing and simplified step flows.'
      ]
    }
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'Master of Computer Applications (MCA)',
      institution: 'National Institute of Engineering & Technology',
      period: '2025 – 2027',
      details: 'CGPA: 8.9/10 · Focus on Software Engineering, Database Systems & HCI'
    },
    {
      id: 'edu-2',
      degree: 'Bachelor of Commerce (B.Com)',
      institution: 'State University',
      period: '2021 – 2024',
      details: 'First Class with Distinction'
    }
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'Accessibility CI Checker',
      tech: 'Node.js, Puppeteer, axe-core, React',
      description:
        'Automated web accessibility auditing dashboard that flags WCAG contrast and ARIA regressions in CI pipelines.'
    },
    {
      id: 'proj-2',
      name: 'SkillBit Career Suite',
      tech: 'React, FastAPI, PostgreSQL, spaCy',
      description:
        'End-to-end resume builder and weighted NLP skill-gap analyzer matching candidate profiles against job descriptions.'
    }
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'Full-Stack Web & Data Visualization Program',
      issuer: 'Anudip Foundation',
      year: '2025'
    }
  ]
};

export function buildResumeHtmlFromProfile(profile, options) {
  const accent = (options && options.accentColor) || '#181A1F';
  const targetRole = (options && options.jobTitle) || profile.headline || 'Software Engineer';
  const targetCompany = (options && options.company) || '';
  const jobDescription = (options && options.jobDescription) || '';
  const customPaste = (options && options.pastedContext) || '';

  let summaryText = profile.summary || '';
  if (customPaste && customPaste.trim().length > 20) {
    summaryText = customPaste.trim();
  } else if (targetCompany) {
    summaryText =
      'Targeted for ' +
      targetRole +
      ' at ' +
      targetCompany +
      '. ' +
      summaryText;
  }

  // Pull up to 4 relevant keywords from job description if pasted
  const extraKeywords = [];
  if (jobDescription) {
    const lowerJd = jobDescription.toLowerCase();
    for (let i = 0; i < SKILL_CATALOG.length; i++) {
      const skill = SKILL_CATALOG[i];
      if (lowerJd.indexOf(skill.name.toLowerCase()) !== -1) {
        let alreadyHave = false;
        for (let j = 0; j < profile.skills.length; j++) {
          if (profile.skills[j].toLowerCase() === skill.name.toLowerCase()) {
            alreadyHave = true;
            break;
          }
        }
        if (!alreadyHave && extraKeywords.length < 4) {
          extraKeywords.push(skill.name);
        }
      }
    }
  }

  const combinedSkills = profile.skills.concat(extraKeywords);

  let expHtml = '';
  for (let i = 0; i < profile.experience.length; i++) {
    const item = profile.experience[i];
    let bulletsHtml = '';
    for (let b = 0; b < item.bullets.length; b++) {
      bulletsHtml += '<li>' + item.bullets[b] + '</li>';
    }
    expHtml +=
      '<div class="res-block">' +
      '<div class="res-row"><strong>' +
      item.role +
      '</strong><span>' +
      item.period +
      '</span></div>' +
      '<div class="res-subrow"><span>' +
      item.company +
      '</span><span>' +
      (item.location || '') +
      '</span></div>' +
      '<ul>' +
      bulletsHtml +
      '</ul>' +
      '</div>';
  }

  let projHtml = '';
  for (let i = 0; i < profile.projects.length; i++) {
    const proj = profile.projects[i];
    projHtml +=
      '<div class="res-block">' +
      '<div class="res-row"><strong>' +
      proj.name +
      '</strong><span class="res-muted">' +
      proj.tech +
      '</span></div>' +
      '<p>' +
      proj.description +
      '</p>' +
      '</div>';
  }

  let eduHtml = '';
  for (let i = 0; i < profile.education.length; i++) {
    const edu = profile.education[i];
    eduHtml +=
      '<div class="res-block">' +
      '<div class="res-row"><strong>' +
      edu.degree +
      '</strong><span>' +
      edu.period +
      '</span></div>' +
      '<div class="res-subrow"><span>' +
      edu.institution +
      '</span><span>' +
      (edu.details || '') +
      '</span></div>' +
      '</div>';
  }

  const contactBits = [
    profile.email,
    profile.phone,
    profile.location,
    profile.website,
    profile.linkedin
  ].filter(Boolean);

  return (
    '<div class="res-header">' +
    '<h1 style="color:' +
    accent +
    '">' +
    (profile.fullName || 'Your Name') +
    '</h1>' +
    '<div class="res-headline">' +
    targetRole +
    '</div>' +
    '<div class="res-contact">' +
    contactBits.join('  •  ') +
    '</div>' +
    '</div>' +
    '<div class="res-section">' +
    '<h2 style="color:' +
    accent +
    ';border-bottom-color:' +
    accent +
    '">SUMMARY</h2>' +
    '<p>' +
    summaryText +
    '</p>' +
    '</div>' +
    '<div class="res-section">' +
    '<h2 style="color:' +
    accent +
    ';border-bottom-color:' +
    accent +
    '">EXPERIENCE</h2>' +
    expHtml +
    '</div>' +
    '<div class="res-section">' +
    '<h2 style="color:' +
    accent +
    ';border-bottom-color:' +
    accent +
    '">PROJECTS</h2>' +
    projHtml +
    '</div>' +
    '<div class="res-section">' +
    '<h2 style="color:' +
    accent +
    ';border-bottom-color:' +
    accent +
    '">SKILLS</h2>' +
    '<p>' +
    combinedSkills.join(', ') +
    '</p>' +
    '</div>' +
    '<div class="res-section">' +
    '<h2 style="color:' +
    accent +
    ';border-bottom-color:' +
    accent +
    '">EDUCATION</h2>' +
    eduHtml +
    '</div>'
  );
}

export const INITIAL_RESUMES = [
  {
    id: 'res-1',
    title: 'Frontend Engineer — Product Systems',
    role: 'Frontend Engineer',
    company: 'Stripe',
    templateId: 'software-it',
    updatedAt: '2026-12-27T14:20:00Z',
    createdAt: '2026-12-20T09:15:00Z',
    settings: {
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      fontSize: 13,
      lineHeight: 1.5,
      marginX: 44,
      marginY: 40,
      paragraphSpacing: 8,
      accentColor: '#181A1F',
      paperSize: 'Letter'
    },
    html: buildResumeHtmlFromProfile(DEFAULT_PROFILE, {
      jobTitle: 'Frontend Engineer',
      company: 'Stripe',
      accentColor: '#181A1F'
    })
  },
  {
    id: 'res-2',
    title: 'UI/UX Product Designer',
    role: 'Product Designer',
    company: 'Figma',
    templateId: 'product-design',
    updatedAt: '2026-12-24T11:10:00Z',
    createdAt: '2026-12-18T16:40:00Z',
    settings: {
      fontFamily: "'Bricolage Grotesque', sans-serif",
      fontSize: 13,
      lineHeight: 1.55,
      marginX: 46,
      marginY: 42,
      paragraphSpacing: 10,
      accentColor: '#373B44',
      paperSize: 'A4'
    },
    html: buildResumeHtmlFromProfile(DEFAULT_PROFILE, {
      jobTitle: 'Product Designer',
      company: 'Figma',
      accentColor: '#373B44'
    })
  },
  {
    id: 'res-3',
    title: 'Full-Stack Developer — Fresher 2026',
    role: 'Associate Software Engineer',
    company: 'Microsoft',
    templateId: 'entry-level',
    updatedAt: '2026-12-21T08:45:00Z',
    createdAt: '2026-12-12T10:00:00Z',
    settings: {
      fontFamily: "'Lora', serif",
      fontSize: 13,
      lineHeight: 1.48,
      marginX: 42,
      marginY: 38,
      paragraphSpacing: 8,
      accentColor: '#181A1F',
      paperSize: 'Letter'
    },
    html: buildResumeHtmlFromProfile(DEFAULT_PROFILE, {
      jobTitle: 'Associate Software Engineer',
      company: 'Microsoft',
      accentColor: '#181A1F'
    })
  }
];

// 68-skill taxonomy inspired by SkillBit backend JSON + semantic related families
export const SKILL_CATALOG = [
  { name: 'React', aliases: ['reactjs', 'react.js'], family: 'frontend' },
  { name: 'Next.js', aliases: ['nextjs'], family: 'frontend' },
  { name: 'Vue', aliases: ['vuejs', 'vue.js'], family: 'frontend' },
  { name: 'Angular', aliases: ['angularjs'], family: 'frontend' },
  { name: 'JavaScript', aliases: ['js', 'ecmascript'], family: 'frontend' },
  { name: 'TypeScript', aliases: ['ts'], family: 'frontend' },
  { name: 'HTML/CSS', aliases: ['html', 'css', 'html5', 'css3'], family: 'frontend' },
  { name: 'Tailwind CSS', aliases: ['tailwind', 'tailwindcss'], family: 'frontend' },
  { name: 'Redux', aliases: ['redux toolkit'], family: 'frontend' },
  { name: 'Vite', aliases: ['vitejs'], family: 'frontend' },
  { name: 'Webpack', aliases: [], family: 'frontend' },
  { name: 'Python', aliases: ['python3'], family: 'backend' },
  { name: 'FastAPI', aliases: ['fast api'], family: 'backend' },
  { name: 'Django', aliases: [], family: 'backend' },
  { name: 'Flask', aliases: [], family: 'backend' },
  { name: 'Node.js', aliases: ['nodejs', 'node'], family: 'backend' },
  { name: 'Express', aliases: ['expressjs', 'express.js'], family: 'backend' },
  { name: 'Java', aliases: [], family: 'backend' },
  { name: 'Spring Boot', aliases: ['springboot'], family: 'backend' },
  { name: 'C++', aliases: ['cpp'], family: 'systems' },
  { name: 'C#', aliases: ['csharp', '.net'], family: 'backend' },
  { name: 'Go', aliases: ['golang'], family: 'backend' },
  { name: 'Rust', aliases: [], family: 'systems' },
  { name: 'SQL', aliases: [], family: 'database' },
  { name: 'PostgreSQL', aliases: ['postgres', 'psql'], family: 'database' },
  { name: 'MySQL', aliases: [], family: 'database' },
  { name: 'MongoDB', aliases: ['mongo'], family: 'database' },
  { name: 'Redis', aliases: [], family: 'database' },
  { name: 'SQLAlchemy', aliases: [], family: 'database' },
  { name: 'Prisma', aliases: [], family: 'database' },
  { name: 'Firebase', aliases: ['firestore'], family: 'cloud' },
  { name: 'Supabase', aliases: [], family: 'cloud' },
  { name: 'REST API', aliases: ['restful', 'rest apis', 'api'], family: 'backend' },
  { name: 'GraphQL', aliases: [], family: 'backend' },
  { name: 'Docker', aliases: ['containers'], family: 'devops' },
  { name: 'Kubernetes', aliases: ['k8s'], family: 'devops' },
  { name: 'AWS', aliases: ['amazon web services', 'ec2', 's3'], family: 'cloud' },
  { name: 'Azure', aliases: ['microsoft azure'], family: 'cloud' },
  { name: 'GCP', aliases: ['google cloud'], family: 'cloud' },
  { name: 'CI/CD', aliases: ['github actions', 'jenkins'], family: 'devops' },
  { name: 'Linux', aliases: ['bash', 'shell'], family: 'devops' },
  { name: 'Git', aliases: ['github', 'gitlab'], family: 'devops' },
  { name: 'Figma', aliases: [], family: 'design' },
  { name: 'UI/UX Design', aliases: ['ui/ux', 'ux design', 'ui design', 'wireframing'], family: 'design' },
  { name: 'Adobe Photoshop', aliases: ['photoshop'], family: 'design' },
  { name: 'Adobe Illustrator', aliases: ['illustrator'], family: 'design' },
  { name: 'Design Systems', aliases: ['design system'], family: 'design' },
  { name: 'Accessibility', aliases: ['a11y', 'wcag'], family: 'design' },
  { name: 'Pandas', aliases: [], family: 'data' },
  { name: 'NumPy', aliases: [], family: 'data' },
  { name: 'Matplotlib', aliases: [], family: 'data' },
  { name: 'Power BI', aliases: ['powerbi'], family: 'data' },
  { name: 'Tableau', aliases: [], family: 'data' },
  { name: 'Excel', aliases: ['microsoft excel'], family: 'data' },
  { name: 'Machine Learning', aliases: ['ml', 'scikit-learn', 'sklearn'], family: 'ai' },
  { name: 'PyTorch', aliases: [], family: 'ai' },
  { name: 'TensorFlow', aliases: [], family: 'ai' },
  { name: 'NLP', aliases: ['spacy', 'natural language processing'], family: 'ai' },
  { name: 'LangChain', aliases: ['llm', 'rag'], family: 'ai' },
  { name: 'Jest', aliases: ['vitest'], family: 'testing' },
  { name: 'Pytest', aliases: [], family: 'testing' },
  { name: 'Playwright', aliases: ['cypress', 'selenium'], family: 'testing' },
  { name: 'OAuth 2.0', aliases: ['oauth', 'jwt', 'authentication'], family: 'security' },
  { name: 'Agile', aliases: ['scrum', 'jira'], family: 'management' },
  { name: 'Product Strategy', aliases: ['roadmapping', 'product management'], family: 'management' },
  { name: 'Data Structures', aliases: ['dsa', 'algorithms'], family: 'cs' },
  { name: 'System Design', aliases: ['microservices', 'architecture'], family: 'cs' },
  { name: 'Technical Writing', aliases: ['documentation'], family: 'management' }
];

export const LEARNING_TIPS = {
  Kubernetes: {
    project: 'Containerize your FastAPI + React app and deploy a local 2-service cluster with Minikube or Kind.',
    resource: 'Kubernetes Official Interactive Tutorials & CNCF Basics'
  },
  AWS: {
    project: 'Host a static Vite build on S3 + CloudFront and connect it to a Lambda or EC2 FastAPI endpoint.',
    resource: 'AWS Skill Builder — Cloud Practitioner Essentials'
  },
  GraphQL: {
    project: 'Wrap one REST resource (like Resumes) in a Strawberry or Apollo GraphQL schema with query filtering.',
    resource: 'How to GraphQL — Fullstack Tutorial'
  },
  'Next.js': {
    project: 'Migrate a portfolio or marketing landing page to Next.js App Router with Server Components.',
    resource: 'Next.js Official Learn Course (nextjs.org/learn)'
  },
  'Tailwind CSS': {
    project: 'Rebuild a responsive dashboard card grid using utility classes and custom design tokens.',
    resource: 'Tailwind CSS Official Documentation & Play'
  },
  Redis: {
    project: 'Add Redis rate limiting and OTP storage with automatic 10-minute TTL expiry.',
    resource: 'Redis University — RU101 Introduction to Redis'
  },
  'CI/CD': {
    project: 'Add a GitHub Actions workflow that runs lint, build, and pytest automatically on every pull request.',
    resource: 'GitHub Actions Quickstart Guide'
  },
  Pytest: {
    project: 'Write 10 endpoint integration tests covering signup, JWT login, and resume export validation.',
    resource: 'FastAPI Testing Docs + Pytest Official Guide'
  },
  Playwright: {
    project: 'Automate an end-to-end test that logs in, creates a resume, edits margins, and verifies preview rendering.',
    resource: 'Playwright Official Getting Started'
  },
  'System Design': {
    project: 'Draw an architecture diagram explaining caching, async PDF generation queues, and database indexing.',
    resource: 'System Design Primer (GitHub)'
  },
  'Machine Learning': {
    project: 'Build a lightweight TF-IDF or embedding similarity scorer and benchmark precision on 20 job descriptions.',
    resource: 'Scikit-learn User Guide & fast.ai Practical Deep Learning'
  },
  MongoDB: {
    project: 'Store flexible JSON resume templates in MongoDB Atlas and compare schema ergonomics against PostgreSQL JSONB.',
    resource: 'MongoDB University Free Courses'
  }
};

export const SAMPLE_JOB_DESCRIPTION = `Senior Frontend & Full-Stack Engineer — Product Platform

Required Qualifications:
- Strong proficiency in React, TypeScript, JavaScript, and HTML/CSS
- Experience building REST APIs using Python, FastAPI, or Node.js
- Solid database fundamentals with PostgreSQL and SQL
- Hands-on experience with Git, Docker, and CI/CD pipelines
- Deep care for UI/UX Design, Accessibility (WCAG), and Design Systems

Preferred / Bonus Skills:
- Experience with Next.js, Tailwind CSS, or GraphQL
- Familiarity with AWS, Redis, and Playwright end-to-end testing`;
