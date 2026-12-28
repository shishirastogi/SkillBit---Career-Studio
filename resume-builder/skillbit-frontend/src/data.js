export const RESUME_TEMPLATES = [
  {
    id: 'software-it',
    name: 'Software & IT',
    category: 'Software & IT',
    tagline: "A clean, single-column layout inspired by top tech resumes. Easy for people and ATS to scan.",
    sampleRole: 'Senior Software Engineer',
    defaultFont: "'Inter', sans-serif",
    defaultAccent: '#181A1F',
    layoutStyle: 'tech',
    headerVariant: 'res-header-centered',
    headingVariant: 'res-h-rule',
    sectionOrderLabel: 'Skills · Experience · Projects · Education',
    sectionOrder: ['summary', 'skills', 'experience', 'projects', 'education', 'certifications'],
    defaultSettings: {
      fontSize: 12.5,
      lineHeight: 1.4,
      marginX: 38,
      marginY: 34,
      paragraphSpacing: 6
    }
  },
  {
    id: 'graphic-design',
    name: 'Graphic Design',
    category: 'Graphic Design',
    tagline: 'Strong typography, a bold accent, and plenty of room for your portfolio work.',
    sampleRole: 'Senior Brand & Visual Designer',
    defaultFont: "'Bricolage Grotesque', sans-serif",
    defaultAccent: '#2B2F36',
    layoutStyle: 'editorial',
    headerVariant: 'res-header-editorial',
    headingVariant: 'res-h-editorial',
    sectionOrderLabel: 'Profile · Projects · Experience · Skills',
    sectionOrder: ['summary', 'projects', 'experience', 'skills', 'education', 'certifications'],
    defaultSettings: {
      fontSize: 12.5,
      lineHeight: 1.48,
      marginX: 44,
      marginY: 38,
      paragraphSpacing: 8
    }
  },
  {
    id: 'management',
    name: 'Management',
    category: 'Management',
    tagline: 'A polished leadership layout that puts results, strategy, and team impact up front.',
    sampleRole: 'Director of Operations',
    defaultFont: "'Merriweather', serif",
    defaultAccent: '#1F242D',
    layoutStyle: 'executive',
    headerVariant: 'res-header-exec',
    headingVariant: 'res-h-exec',
    sectionOrderLabel: 'Summary · Experience · Skills · Education',
    sectionOrder: ['summary', 'experience', 'skills', 'education', 'certifications', 'projects'],
    defaultSettings: {
      fontSize: 12,
      lineHeight: 1.46,
      marginX: 48,
      marginY: 42,
      paragraphSpacing: 8
    }
  },
  {
    id: 'product-design',
    name: 'Product Design',
    category: 'Product Design',
    tagline: 'A case-study-first layout for showing your process, product thinking, and design craft.',
    sampleRole: 'Staff Product Designer',
    defaultFont: "'Manrope', sans-serif",
    defaultAccent: '#373B44',
    layoutStyle: 'minimal',
    headerVariant: 'res-header-minimal',
    headingVariant: 'res-h-minimal',
    sectionOrderLabel: 'Summary · Case Studies · Experience · Tools',
    sectionOrder: ['summary', 'projects', 'experience', 'skills', 'education', 'certifications'],
    defaultSettings: {
      fontSize: 12.5,
      lineHeight: 1.5,
      marginX: 46,
      marginY: 40,
      paragraphSpacing: 8
    }
  },
  {
    id: 'engineering',
    name: 'Engineering',
    category: 'Engineering',
    tagline: 'A structured layout with clear sections for technical skills, projects, and results.',
    sampleRole: 'Mechanical Systems Engineer',
    defaultFont: "'IBM Plex Sans', sans-serif",
    defaultAccent: '#181A1F',
    layoutStyle: 'spec',
    headerVariant: 'res-header-spec',
    headingVariant: 'res-h-band',
    sectionOrderLabel: 'Summary · Skills · Experience · Projects',
    sectionOrder: ['summary', 'skills', 'experience', 'projects', 'education', 'certifications'],
    defaultSettings: {
      fontSize: 12,
      lineHeight: 1.42,
      marginX: 38,
      marginY: 36,
      paragraphSpacing: 6
    }
  },
  {
    id: 'marketing',
    name: 'Marketing & Communications',
    category: 'Marketing',
    tagline: 'A modern marketing layout focused on campaign results, growth metrics, and channels.',
    sampleRole: 'Growth Marketing Manager',
    defaultFont: "'DM Sans', sans-serif",
    defaultAccent: '#4A1F2B',
    layoutStyle: 'modern',
    headerVariant: 'res-header-accent-top',
    headingVariant: 'res-h-pip',
    sectionOrderLabel: 'Summary · Experience · Campaigns · Skills',
    sectionOrder: ['summary', 'experience', 'projects', 'skills', 'education', 'certifications'],
    defaultSettings: {
      fontSize: 12.5,
      lineHeight: 1.46,
      marginX: 42,
      marginY: 38,
      paragraphSpacing: 7
    }
  },
  {
    id: 'finance',
    name: 'Finance & Accounting',
    category: 'Finance',
    tagline: 'A classic, serif-led layout with crisp alignment and room for the numbers that matter.',
    sampleRole: 'Financial Analyst, CFA',
    defaultFont: "'EB Garamond', serif",
    defaultAccent: '#181A1F',
    layoutStyle: 'harvard',
    headerVariant: 'res-header-harvard',
    headingVariant: 'res-h-harvard',
    sectionOrderLabel: 'Experience · Education · Certs · Skills',
    sectionOrder: ['experience', 'education', 'certifications', 'skills', 'projects', 'summary'],
    defaultSettings: {
      fontSize: 13.5,
      lineHeight: 1.38,
      marginX: 46,
      marginY: 40,
      paragraphSpacing: 5
    }
  },
  {
    id: 'data-analytics',
    name: 'Data & Analytics',
    category: 'Data & Analytics',
    tagline: 'A data-focused layout that brings your tools, pipelines, analysis, and results forward.',
    sampleRole: 'Senior Data Analyst',
    defaultFont: "'Source Sans 3', sans-serif",
    defaultAccent: '#1F3A32',
    layoutStyle: 'data',
    headerVariant: 'res-header-split',
    headingVariant: 'res-h-data',
    sectionOrderLabel: 'Summary · Stack · Experience · Projects',
    sectionOrder: ['summary', 'skills', 'experience', 'projects', 'education', 'certifications'],
    defaultSettings: {
      fontSize: 12.5,
      lineHeight: 1.42,
      marginX: 40,
      marginY: 36,
      paragraphSpacing: 6
    }
  },
  {
    id: 'healthcare-edu',
    name: 'Healthcare & Education',
    category: 'Healthcare / Edu',
    tagline: 'A credential-first layout that makes licenses, training, and clinical experience easy to find.',
    sampleRole: 'Registered Nurse (BSN, RN)',
    defaultFont: "'Lora', serif",
    defaultAccent: '#1F3A32',
    layoutStyle: 'classic',
    headerVariant: 'res-header-classic',
    headingVariant: 'res-h-classic',
    sectionOrderLabel: 'Licenses · Summary · Experience · Education',
    sectionOrder: ['certifications', 'summary', 'experience', 'education', 'skills', 'projects'],
    defaultSettings: {
      fontSize: 12.5,
      lineHeight: 1.46,
      marginX: 44,
      marginY: 40,
      paragraphSpacing: 7
    }
  },
  {
    id: 'entry-level',
    name: 'General & Entry-Level',
    category: 'Entry-Level',
    tagline: 'A straightforward early-career layout that leads with education, projects, and practical skills.',
    sampleRole: 'Associate Software Engineer',
    defaultFont: "'Plus Jakarta Sans', sans-serif",
    defaultAccent: '#181A1F',
    layoutStyle: 'fresh',
    headerVariant: 'res-header-centered',
    headingVariant: 'res-h-rule',
    sectionOrderLabel: 'Education · Projects · Skills · Experience',
    sectionOrder: ['education', 'projects', 'skills', 'experience', 'summary', 'certifications'],
    defaultSettings: {
      fontSize: 12.5,
      lineHeight: 1.44,
      marginX: 42,
      marginY: 38,
      paragraphSpacing: 7
    }
  }
];

export const TEMPLATE_PREVIEWS = {
  'software-it': {
    name: 'Rohan Verma',
    headline: 'Senior Software Engineer',
    contact: 'rohan@verma.dev  |  +1 415 555 0142  |  San Francisco, CA  |  github.com/rohanv',
    sections: [
      {
        title: 'TECHNICAL SKILLS',
        type: 'kv',
        lines: [
          ['Languages', 'TypeScript, Python, Go, SQL, C++'],
          ['Systems & Cloud', 'React, FastAPI, PostgreSQL, Redis, Docker, AWS']
        ]
      },
      {
        title: 'EXPERIENCE',
        type: 'role',
        role: 'Software Engineer II',
        org: 'CloudScale Inc.',
        meta: '2023 – Present',
        bullets: [
          'Cut API p99 latency by 44% across 18 million daily requests by optimizing Redis pipelining.',
          'Moved the billing pipeline to idempotent workers, reducing incidents by 70%.'
        ]
      },
      {
        title: 'PROJECTS',
        type: 'role',
        role: 'EdgeTrace Profiler',
        org: 'Go, OpenTelemetry',
        meta: 'Open Source',
        bullets: ['Built a distributed trace visualizer that earned more than 1,200 GitHub stars.']
      },
      {
        title: 'EDUCATION',
        type: 'edu',
        degree: 'B.Tech, Computer Science',
        school: 'IIT Roorkee · GPA 8.8/10',
        meta: '2019 – 2023'
      }
    ]
  },
  'graphic-design': {
    name: 'Maya Kapoor',
    headline: 'Brand & Visual Designer',
    contact: 'maya@kapoor.studio  •  mayakapoor.design  •  Mumbai, India',
    sections: [
      {
        title: 'PROFILE',
        type: 'text',
        body: 'Editorial and identity designer creating print systems, brand identities, and digital campaigns for consumer brands.'
      },
      {
        title: 'SELECTED PROJECTS',
        type: 'role',
        role: 'Kala Coffee — Global Rebrand',
        org: 'Identity, Packaging, Type System',
        meta: '2025',
        bullets: [
          'Redesigned packaging across 14 SKUs, increasing retail sell-through by 31%.'
        ]
      },
      {
        title: 'EXPERIENCE',
        type: 'role',
        role: 'Senior Graphic Designer',
        org: 'Atelier North',
        meta: '2022 – Present',
        bullets: [
          'Led typography and campaign art for more than 20 product launches and lookbooks.'
        ]
      },
      {
        title: 'TOOLS & CRAFT',
        type: 'kv',
        lines: [['Core', 'Illustrator, InDesign, Photoshop, Figma, After Effects, Print Pre-Press']]
      }
    ]
  },
  management: {
    name: 'Vikram Nair',
    headline: 'Director of Operations',
    contact: 'v.nair@execmail.com  •  +1 212 555 0198  •  New York, NY  •  linkedin.com/in/vnair',
    sections: [
      {
        title: 'EXECUTIVE SUMMARY',
        type: 'text',
        body: 'Operations leader responsible for a $28M P&L and a 45-person team across SaaS delivery, procurement, and revenue operations.'
      },
      {
        title: 'LEADERSHIP EXPERIENCE',
        type: 'role',
        role: 'Director of Operations',
        org: 'Meridian Logistics Group',
        meta: '2021 – Present',
        bullets: [
          'Improved gross margin by 620 basis points ($4.1M annualized) through vendor consolidation.',
          'Raised regional hub SLA performance from 86% to 98.4% in three quarters.'
        ]
      },
      {
        title: 'CORE COMPETENCIES',
        type: 'kv',
        lines: [['Leadership', 'P&L Ownership, GTM Strategy, Board Reporting, Lean Six Sigma']]
      },
      {
        title: 'EDUCATION',
        type: 'edu',
        degree: 'MBA, Strategy & Operations',
        school: 'INSEAD',
        meta: '2017 – 2018'
      }
    ]
  },
  'product-design': {
    name: 'Ananya Rao',
    headline: 'Staff Product Designer',
    contact: 'ananya.design  •  ananya@rao.ux  •  Bengaluru, India',
    sections: [
      {
        title: 'SUMMARY',
        type: 'text',
        body: 'UX/UI designer working with product and engineering teams to build accessible SaaS workflows and consistent design systems.'
      },
      {
        title: 'SELECTED CASE STUDIES',
        type: 'role',
        role: 'Checkout Flow Redesign',
        org: 'Figma, Usability Testing',
        meta: '+19% Conv.',
        bullets: [
          'Reduced checkout drop-off by 19% across 600,000 monthly sessions with a simpler, step-by-step flow.'
        ]
      },
      {
        title: 'EXPERIENCE',
        type: 'role',
        role: 'Lead Product Designer',
        org: 'Linearity Labs',
        meta: '2022 – Present',
        bullets: [
          'Built and maintained more than 180 WCAG AA components used by five web and mobile teams.'
        ]
      },
      {
        title: 'DESIGN STACK',
        type: 'kv',
        lines: [['Methods', 'Figma, Prototyping, Research Synthesis, Design Tokens, HTML/CSS']]
      }
    ]
  },
  engineering: {
    name: 'Daniel Brooks',
    headline: 'Mechanical Systems Engineer',
    contact: 'dbrooks@engmail.com  |  (312) 555-0184  |  Chicago, IL  |  PE Candidate',
    sections: [
      {
        title: 'TECHNICAL COMPETENCIES',
        type: 'kv',
        lines: [
          ['CAD / Simulation', 'SolidWorks, ANSYS FEA, AutoCAD, MATLAB, GD&T (ASME Y14.5)'],
          ['Standards', 'ISO 9001, DFMEA, Six Sigma Green Belt, Lean Manufacturing']
        ]
      },
      {
        title: 'ENGINEERING EXPERIENCE',
        type: 'role',
        role: 'Senior Mechanical Engineer',
        org: 'Apex Industrial Robotics',
        meta: '2021 – Present',
        bullets: [
          'Redesigned an actuator housing, reducing assembly weight by 22% and unit bill of materials cost by $38.',
          'Created validation test protocols that reduced prototype failures by 35%.'
        ]
      },
      {
        title: 'TECHNICAL PROJECTS',
        type: 'role',
        role: 'Thermal Cooling Manifold',
        org: 'ANSYS CFD, CNC 6061',
        meta: '2024',
        bullets: ['Reduced peak junction temperatures by 14°C under a continuous 450W load.']
      },
      {
        title: 'EDUCATION',
        type: 'edu',
        degree: 'M.S., Mechanical Engineering',
        school: 'University of Michigan',
        meta: '2019 – 2021'
      }
    ]
  },
  marketing: {
    name: 'Priya Sethi',
    headline: 'Growth Marketing Manager',
    contact: 'priya@sethigrowth.com  •  +44 20 7946 0123  •  London, UK',
    sections: [
      {
        title: 'BRAND & GROWTH SUMMARY',
        type: 'text',
        body: 'B2B SaaS growth marketer focused on profitable acquisition through paid campaigns, lifecycle email, SEO, and product-led content.'
      },
      {
        title: 'EXPERIENCE',
        type: 'role',
        role: 'Growth Marketing Manager',
        org: 'FlowStack SaaS',
        meta: '2022 – Present',
        bullets: [
          'Grew the qualified pipeline 2.8x to $6.4M ARR while reducing blended CAC by 27%.',
          'Launched an SEO content hub that grew organic signups from 9,000 to 42,000 per month.'
        ]
      },
      {
        title: 'CAMPAIGN HIGHLIGHTS',
        type: 'role',
        role: 'Annual Benchmark Report',
        org: 'Content + PR + Paid Social',
        meta: '4.3x ROAS',
        bullets: ['Generated 3,800 marketing-qualified leads and earned backlinks from 45 industry publications.']
      },
      {
        title: 'MARKETING STACK',
        type: 'kv',
        lines: [['Tools', 'HubSpot, GA4, Salesforce, Google Ads, Meta Ads, Mixpanel']]
      }
    ]
  },
  finance: {
    name: 'Arjun Malhotra, CFA',
    headline: 'Corporate Finance & FP&A Analyst',
    contact: 'arjun.malhotra@mail.com  |  +1 646 555 0175  |  New York, NY',
    sections: [
      {
        title: 'EXPERIENCE',
        type: 'role',
        role: 'Senior Financial Analyst',
        org: 'Summit Capital Partners',
        meta: '2022 – Present',
        bullets: [
          'Built three-statement, LBO, and DCF models for $420M in middle-market acquisitions.',
          'Automated the monthly variance report with Excel VBA and SQL, saving 18 analyst hours each cycle.'
        ]
      },
      {
        title: 'EDUCATION',
        type: 'edu',
        degree: 'B.S., Finance & Economics (Magna Cum Laude)',
        school: 'Wharton School · GPA 3.88/4.00',
        meta: '2018 – 2022'
      },
      {
        title: 'CERTIFICATIONS & LICENSES',
        type: 'edu',
        degree: 'CFA Charterholder · Financial Modeling & Valuation (FMVA)',
        school: 'CFA Institute',
        meta: '2024'
      },
      {
        title: 'SKILLS',
        type: 'kv',
        lines: [['Technical', 'DCF/LBO Modeling, Bloomberg, Capital IQ, Excel VBA, SQL, Power BI']]
      }
    ]
  },
  'data-analytics': {
    name: 'Elena Park',
    headline: 'Senior Data Analyst',
    contact: 'elena.park@data.io  |  Seattle, WA  |  linkedin.com/in/elenapark',
    sections: [
      {
        title: 'TECHNICAL STACK',
        type: 'kv',
        lines: [
          ['Data & BI', 'SQL, Python (pandas, scikit-learn), dbt, BigQuery, Snowflake, Tableau'],
          ['Analytics', 'A/B Experimentation, Causal Inference, Forecasting, Cohort Modeling']
        ]
      },
      {
        title: 'EXPERIENCE',
        type: 'role',
        role: 'Senior Data Analyst',
        org: 'Northstar Commerce',
        meta: '2022 – Present',
        bullets: [
          'Built an automated churn prediction model that helped protect $1.9M in annual recurring revenue.',
          'Standardized 35 dbt KPI models used in executive Looker dashboards across the company.'
        ]
      },
      {
        title: 'MODELING PROJECTS',
        type: 'role',
        role: 'Demand Forecasting Engine',
        org: 'Python, Prophet, Airflow',
        meta: '-18% MAPE',
        bullets: ['Reduced inventory stockouts by 18% across 14 regional fulfillment centers.']
      },
      {
        title: 'EDUCATION',
        type: 'edu',
        degree: 'M.S., Data Science',
        school: 'University of Washington',
        meta: '2020 – 2022'
      }
    ]
  },
  'healthcare-edu': {
    name: 'Sarah Chen, BSN, RN',
    headline: 'Registered Nurse — Acute Care',
    contact: 's.chen@caremail.org  •  (617) 555-0136  •  Boston, MA',
    sections: [
      {
        title: 'LICENSES & CERTIFICATIONS',
        type: 'kv',
        lines: [
          ['Active', 'RN License #MA-482910 (Exp. 2027) · BLS, ACLS, PALS (AHA)'],
          ['Specialty', 'CCRN Critical Care Certified · Epic EHR Proficient']
        ]
      },
      {
        title: 'SUMMARY',
        type: 'text',
        body: 'Acute care RN with more than five years of ICU experience, new-nurse mentoring, and infection-control work.'
      },
      {
        title: 'CLINICAL EXPERIENCE',
        type: 'role',
        role: 'Charge Nurse — Medical ICU',
        org: 'Harborview Medical Center',
        meta: '2021 – Present',
        bullets: [
          'Coordinated care across a 24-bed unit while maintaining a 96% patient satisfaction score.',
          'Introduced a bedside handoff process that reduced medication variance events by 32%.'
        ]
      },
      {
        title: 'EDUCATION',
        type: 'edu',
        degree: 'Bachelor of Science in Nursing (BSN)',
        school: 'Boston College · Honors',
        meta: '2017 – 2021'
      }
    ]
  },
  'entry-level': {
    name: 'Nikhil Sharma',
    headline: 'Software Engineering Graduate',
    contact: 'nikhil@sharma.dev  |  Pune, India  |  github.com/nikhils  |  linkedin.com/in/nikhils',
    sections: [
      {
        title: 'EDUCATION',
        type: 'edu',
        degree: 'B.E., Information Technology',
        school: 'Pune Institute of Computer Technology · CGPA 9.1/10',
        meta: '2022 – 2026'
      },
      {
        title: 'PROJECTS',
        type: 'role',
        role: 'CampusSync — Smart Placement Portal',
        org: 'React, FastAPI, PostgreSQL',
        meta: '2025',
        bullets: [
          'Built a resume matcher and interview scheduler used by more than 850 graduating students.'
        ]
      },
      {
        title: 'TECHNICAL SKILLS',
        type: 'kv',
        lines: [['Stack', 'JavaScript, Python, React, Node.js, SQL, Git, Docker, REST APIs']]
      },
      {
        title: 'EXPERIENCE & INTERNSHIPS',
        type: 'role',
        role: 'Software Engineering Intern',
        org: 'NovaTech Solutions',
        meta: 'Summer 2025',
        bullets: ['Delivered an automated CSV reporting tool that cut manual QA checks by 60%.']
      }
    ]
  }
};

export function buildTemplatePreviewHtml(tpl) {
  const data = TEMPLATE_PREVIEWS[tpl.id] || TEMPLATE_PREVIEWS['software-it'];
  const accent = tpl.defaultAccent || '#181A1F';
  const headerCls = tpl.headerVariant || 'res-header-centered';
  const headingCls = tpl.headingVariant || 'res-h-rule';

  let out =
    '<div class="res-header ' +
    headerCls +
    '" style="--res-accent:' +
    accent +
    '">' +
    '<h1 style="color:' +
    accent +
    '">' +
    data.name +
    '</h1>' +
    '<div class="res-headline">' +
    data.headline +
    '</div>' +
    '<div class="res-contact">' +
    data.contact +
    '</div>' +
    '</div>';

  for (let i = 0; i < data.sections.length; i++) {
    const sec = data.sections[i];
    out +=
      '<div class="res-section">' +
      '<h2 class="' +
      headingCls +
      '" style="color:' +
      accent +
      ';border-color:' +
      accent +
      '">' +
      sec.title +
      '</h2>';

    if (sec.type === 'text') {
      out += '<p>' + sec.body + '</p>';
    } else if (sec.type === 'kv') {
      for (let k = 0; k < sec.lines.length; k++) {
        out +=
          '<p><strong>' +
          sec.lines[k][0] +
          ':</strong> ' +
          sec.lines[k][1] +
          '</p>';
      }
    } else if (sec.type === 'role') {
      out +=
        '<div class="res-block">' +
        '<div class="res-row"><strong>' +
        sec.role +
        '</strong><span>' +
        sec.meta +
        '</span></div>' +
        '<div class="res-subrow"><span>' +
        sec.org +
        '</span><span></span></div>';
      if (sec.bullets && sec.bullets.length) {
        out += '<ul>';
        for (let b = 0; b < sec.bullets.length; b++) {
          out += '<li>' + sec.bullets[b] + '</li>';
        }
        out += '</ul>';
      }
      out += '</div>';
    } else if (sec.type === 'edu') {
      out +=
        '<div class="res-block">' +
        '<div class="res-row"><strong>' +
        sec.degree +
        '</strong><span>' +
        sec.meta +
        '</span></div>' +
        '<div class="res-subrow"><span>' +
        sec.school +
        '</span><span></span></div>' +
        '</div>';
    }

    out += '</div>';
  }
  return out;
}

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
  github: 'github.com/aaravmehta',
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
  ],
  achievements: [
    {
      id: 'ach-1',
      title: 'Smart India Hackathon Finalist',
      issuer: 'Ministry of Education',
      year: '2025',
      description: 'Placed in the top 5 teams nationwide for building an accessible job-matching tool.'
    }
  ],
  languages: [
    { id: 'lang-1', name: 'English', proficiency: 'Fluent' },
    { id: 'lang-2', name: 'Hindi', proficiency: 'Native' }
  ],
  volunteering: [
    {
      id: 'vol-1',
      role: 'Design & Web Mentor',
      organization: 'Open Source Campus Club',
      period: '2024 – Present',
      description: 'Mentored 40+ juniors on React, Git workflows, and accessible UI fundamentals.'
    }
  ],
  publications: []
};

export function buildResumeHtmlFromProfile(profile, options) {
  const tplId = (options && options.templateId) || 'software-it';
  let tpl = RESUME_TEMPLATES[0];
  for (let i = 0; i < RESUME_TEMPLATES.length; i++) {
    if (RESUME_TEMPLATES[i].id === tplId) {
      tpl = RESUME_TEMPLATES[i];
      break;
    }
  }
  const accent = (options && options.accentColor) || tpl.defaultAccent || '#181A1F';
  const headerCls = tpl.headerVariant || 'res-header-centered';
  const headingCls = tpl.headingVariant || 'res-h-rule';
  const targetRole = (options && options.jobTitle) || profile.headline || tpl.sampleRole;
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
  for (let i = 0; i < (profile.experience || []).length; i++) {
    const item = profile.experience[i];
    let bulletsHtml = '';
    for (let b = 0; b < (item.bullets || []).length; b++) {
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
      (bulletsHtml ? '<ul>' + bulletsHtml + '</ul>' : '') +
      '</div>';
  }

  let projHtml = '';
  for (let i = 0; i < (profile.projects || []).length; i++) {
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
  for (let i = 0; i < (profile.education || []).length; i++) {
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

  let certHtml = '';
  for (let i = 0; i < (profile.certifications || []).length; i++) {
    const cert = profile.certifications[i];
    certHtml +=
      '<div class="res-block">' +
      '<div class="res-row"><strong>' +
      cert.name +
      '</strong><span>' +
      (cert.year || '') +
      '</span></div>' +
      (cert.issuer ? '<div class="res-subrow"><span>' + cert.issuer + '</span><span></span></div>' : '') +
      '</div>';
  }

  const contactBits = [
    profile.email,
    profile.phone,
    profile.location,
    profile.website,
    profile.linkedin
  ].filter(Boolean);

  const headingStyle = 'style="color:' + accent + ';border-color:' + accent + '"';
  const sectionsMap = {
    summary: summaryText
      ? '<div class="res-section"><h2 class="' + headingCls + '" ' + headingStyle + '>' +
        (tpl.id === 'management' ? 'EXECUTIVE SUMMARY' : tpl.id === 'graphic-design' ? 'PROFILE' : 'SUMMARY') +
        '</h2><p>' + summaryText + '</p></div>'
      : '',
    experience: expHtml
      ? '<div class="res-section"><h2 class="' + headingCls + '" ' + headingStyle + '>' +
        (tpl.id === 'management' ? 'LEADERSHIP EXPERIENCE' : tpl.id === 'healthcare-edu' ? 'CLINICAL & PROFESSIONAL EXPERIENCE' : tpl.id === 'entry-level' ? 'EXPERIENCE & INTERNSHIPS' : 'EXPERIENCE') +
        '</h2>' + expHtml + '</div>'
      : '',
    projects: projHtml
      ? '<div class="res-section"><h2 class="' + headingCls + '" ' + headingStyle + '>' +
        (tpl.id === 'product-design' ? 'SELECTED CASE STUDIES' : tpl.id === 'graphic-design' ? 'SELECTED PROJECTS & PORTFOLIO' : tpl.id === 'marketing' ? 'CAMPAIGN HIGHLIGHTS' : 'PROJECTS') +
        '</h2>' + projHtml + '</div>'
      : '',
    skills: combinedSkills.length
      ? '<div class="res-section"><h2 class="' + headingCls + '" ' + headingStyle + '>' +
        (tpl.id === 'software-it' || tpl.id === 'data-analytics' ? 'TECHNICAL SKILLS' : tpl.id === 'management' ? 'CORE COMPETENCIES' : tpl.id === 'product-design' ? 'DESIGN STACK & METHODS' : tpl.id === 'marketing' ? 'MARKETING STACK & SKILLS' : 'SKILLS') +
        '</h2><p>' + combinedSkills.join(', ') + '</p></div>'
      : '',
    education: eduHtml
      ? '<div class="res-section"><h2 class="' + headingCls + '" ' + headingStyle + '>EDUCATION</h2>' + eduHtml + '</div>'
      : '',
    certifications: certHtml
      ? '<div class="res-section"><h2 class="' + headingCls + '" ' + headingStyle + '>' +
        (tpl.id === 'healthcare-edu' || tpl.id === 'finance' ? 'LICENSES & CERTIFICATIONS' : 'CERTIFICATIONS') +
        '</h2>' + certHtml + '</div>'
      : ''
  };

  let bodyHtml =
    '<div class="res-header ' + headerCls + '">' +
    '<h1 style="color:' + accent + '">' + (profile.fullName || 'Your Name') + '</h1>' +
    '<div class="res-headline">' + targetRole + '</div>' +
    '<div class="res-contact">' + contactBits.join('  |  ') + '</div>' +
    '</div>';

  const order = tpl.sectionOrder || ['summary', 'experience', 'projects', 'skills', 'education', 'certifications'];
  for (let i = 0; i < order.length; i++) {
    bodyHtml += sectionsMap[order[i]] || '';
  }

  return bodyHtml;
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
      fontFamily: "'Inter', sans-serif",
      fontSize: 12.5,
      lineHeight: 1.4,
      marginX: 38,
      marginY: 34,
      paragraphSpacing: 6,
      accentColor: '#181A1F',
      paperSize: 'Letter'
    },
    html: buildResumeHtmlFromProfile(DEFAULT_PROFILE, {
      templateId: 'software-it',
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
      fontFamily: "'Manrope', sans-serif",
      fontSize: 12.5,
      lineHeight: 1.5,
      marginX: 46,
      marginY: 40,
      paragraphSpacing: 8,
      accentColor: '#373B44',
      paperSize: 'A4'
    },
    html: buildResumeHtmlFromProfile(DEFAULT_PROFILE, {
      templateId: 'product-design',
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
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      fontSize: 12.5,
      lineHeight: 1.44,
      marginX: 42,
      marginY: 38,
      paragraphSpacing: 7,
      accentColor: '#181A1F',
      paperSize: 'Letter'
    },
    html: buildResumeHtmlFromProfile(DEFAULT_PROFILE, {
      templateId: 'entry-level',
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

export const SAMPLE_JOB_DESCRIPTION = `Senior Frontend / Full-Stack Engineer - Product Platform

Required Qualifications:
- Strong proficiency in React, TypeScript, JavaScript, and HTML/CSS
- Experience building REST APIs using Python, FastAPI, or Node.js
- Solid database fundamentals with PostgreSQL and SQL
- Hands-on experience with Git, Docker, and CI/CD pipelines
- Deep care for UI/UX Design, Accessibility (WCAG), and Design Systems

Preferred / Bonus Skills:
- Experience with Next.js, Tailwind CSS, or GraphQL
- Familiarity with AWS, Redis, and Playwright end-to-end testing`;
