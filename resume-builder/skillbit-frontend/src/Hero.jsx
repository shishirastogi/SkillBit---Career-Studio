import React, { useEffect, useState } from 'react';
import { Icon } from './ui.jsx';

const TICKER_CATEGORIES = [
  'Software & IT',
  'Product Design',
  'Data & Analytics',
  'Graphic Design',
  'Management',
  'Engineering',
  'Finance & Accounting',
  'Marketing & Comms',
  'Healthcare & Edu',
  'Entry-Level'
];

const AI_STEPS = [
  {
    key: 'experience',
    label: 'AI tailored for Stripe · Impact verb boosted',
    cursorClass: 'step-0'
  },
  {
    key: 'skills',
    label: '3 required skills matched · +18% score',
    cursorClass: 'step-1'
  },
  {
    key: 'projects',
    label: 'ATS keywords aligned · Clean PDF layout',
    cursorClass: 'step-2'
  }
];

export default function Hero({ isLoggedIn, onPrimaryCta }) {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setActiveStep(0);
      return;
    }

    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % AI_STEPS.length);
    }, 3600);

    return () => clearInterval(timer);
  }, []);

  const currentAi = AI_STEPS[activeStep];

  return (
    <section className="hero-viewport">
      {/* 5-Layer Silk Aurora + Conic Refraction + Topographic Contour Backdrop */}
      <div className="hero-conic-beams" aria-hidden="true" />
      <div className="hero-artwork" aria-hidden="true">
        <svg
          className="hero-art-svg"
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="sb-ribbon-1" x1="0%" y1="15%" x2="100%" y2="85%">
              <stop offset="0%" stopColor="var(--hero-accent)" stopOpacity="0" />
              <stop offset="42%" stopColor="var(--hero-accent)" stopOpacity="0.46" />
              <stop offset="72%" stopColor="var(--royal-bright)" stopOpacity="0.52" />
              <stop offset="100%" stopColor="var(--hero-mid)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="sb-ribbon-2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="var(--royal-bright)" stopOpacity="0" />
              <stop offset="45%" stopColor="var(--hero-accent)" stopOpacity="0.34" />
              <stop offset="100%" stopColor="var(--hero-deep)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="sb-ribbon-3" x1="10%" y1="100%" x2="90%" y2="0%">
              <stop offset="0%" stopColor="var(--hero-accent)" stopOpacity="0" />
              <stop offset="55%" stopColor="#ffffff" stopOpacity="0.16" />
              <stop offset="100%" stopColor="var(--hero-accent)" stopOpacity="0" />
            </linearGradient>

            <radialGradient id="sb-topo-fade" cx="68%" cy="46%" r="58%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#ffffff" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.03" />
            </radialGradient>
            <mask id="sb-topo-mask">
              <rect width="1440" height="900" fill="url(#sb-topo-fade)" />
            </mask>

            <filter id="sb-silk-blur" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="52" />
            </filter>
          </defs>

          {/* Sweeping diagonal silk aurora ribbons */}
          <g className="hero-aurora-ribbons" filter="url(#sb-silk-blur)">
            <path
              d="M-120 690 C 260 520, 560 760, 960 410 C 1200 200, 1380 280, 1580 120"
              stroke="url(#sb-ribbon-1)"
              strokeWidth="175"
              strokeLinecap="round"
            />
            <path
              d="M-80 260 C 310 90, 620 430, 1020 210 C 1250 85, 1410 340, 1580 250"
              stroke="url(#sb-ribbon-2)"
              strokeWidth="210"
              strokeLinecap="round"
            />
            <path
              d="M220 960 C 560 640, 860 590, 1180 310 C 1320 185, 1450 110, 1600 40"
              stroke="url(#sb-ribbon-3)"
              strokeWidth="90"
              strokeLinecap="round"
            />
          </g>

          {/* Precision topographic contours + architectural drafting orbits */}
          <g mask="url(#sb-topo-mask)" className="hero-topo-group">
            <g className="hero-topo-lines" stroke="rgba(255,255,255,0.22)" strokeWidth="0.85">
              <path d="M-80 160 C 340 90, 680 310, 1060 120 C 1280 10, 1410 150, 1560 95" />
              <path d="M-80 212 C 340 142, 690 362, 1070 172 C 1290 62, 1420 202, 1560 147" />
              <path d="M-80 264 C 340 194, 700 414, 1080 224 C 1300 114, 1430 254, 1560 199" />
              <path d="M-80 316 C 340 246, 710 466, 1090 276 C 1310 166, 1440 306, 1560 251" />
              <path d="M-80 368 C 340 298, 720 518, 1100 328 C 1320 218, 1450 358, 1560 303" />
              <path d="M-80 420 C 340 350, 730 570, 1110 380 C 1330 270, 1460 410, 1560 355" />
              <path d="M-80 472 C 340 402, 740 622, 1120 432 C 1340 322, 1470 462, 1560 407" />
              <path d="M-80 524 C 340 454, 750 674, 1130 484 C 1350 374, 1480 514, 1560 459" />
              <path d="M-80 576 C 340 506, 760 726, 1140 536 C 1360 426, 1490 566, 1560 511" />
            </g>

            {/* Editorial compass arcs framing the tilted resume stage */}
            <g className="hero-orbit-rings" stroke="rgba(255,255,255,0.16)" strokeWidth="1">
              <circle cx="1015" cy="435" r="245" strokeDasharray="3 9" />
              <circle cx="1015" cy="435" r="340" strokeOpacity="0.55" />
              <circle cx="1015" cy="435" r="445" strokeDasharray="1 10" strokeOpacity="0.45" />
            </g>

            {/* Subtle luminous skill-constellation nodes */}
            <circle className="hero-star-node n1" cx="1080" cy="224" r="3.5" fill="var(--hero-accent)" />
            <circle className="hero-star-node n2" cx="812" cy="542" r="2.8" fill="var(--hero-accent)" />
            <circle className="hero-star-node n3" cx="1285" cy="510" r="3" fill="#ffffff" />
            <circle className="hero-star-node n4" cx="1138" cy="148" r="2.4" fill="#ffffff" />
          </g>
        </svg>
      </div>
      <div className="hero-spotlight" aria-hidden="true" />
      <div className="hero-grain" aria-hidden="true" />

      <div className="hero-inner">
        {/* Left: Editorial pitch + CTA */}
        <div className="hero-copy">
          <div className="hero-pill">
            <span className="hero-pill-dot" />
            <span>AI Resume Studio &amp; Skill Gap Engine</span>
          </div>

          <h1 className="hero-title">
            Craft sharp resumes that pass every <em>screen.</em>
          </h1>

          <p className="hero-subtitle">
            Build tailored, recruiter-ready resumes in a calm neutral workspace, benchmark your
            skills against real job descriptions, and export crisp PDFs in seconds.
          </p>

          <div className="hero-actions">
            <button type="button" className="hero-cta-btn" onClick={onPrimaryCta}>
              <span>{isLoggedIn ? 'Open Resume Builder' : 'Start Building Free'}</span>
              <span className="hero-cta-icon">
                <Icon name="arrowRight" size={20} />
              </span>
            </button>
          </div>

          <div className="hero-metrics">
            <div className="hero-metric">
              <strong>10</strong>
              <span>Role Templates</span>
            </div>
            <div className="hero-metric-divider" />
            <div className="hero-metric">
              <strong>68+</strong>
              <span>Tracked Skills</span>
            </div>
            <div className="hero-metric-divider" />
            <div className="hero-metric">
              <strong>1-Click</strong>
              <span>Crisp PDF Export</span>
            </div>
          </div>
        </div>

        {/* Right: Layered 3-Card Physical Stack + Live AI Highlight Sweep + Dark Glass Badges */}
        <div className="hero-visual" aria-hidden="true">
          <div className="hero-resume-stage">
            {/* Ghost paper sheets representing multi-template library */}
            <div className="hero-ghost-sheet sheet-2" />
            <div className="hero-ghost-sheet sheet-1" />

            {/* Tilted Crisp Primary Resume Card */}
            <div className="hero-resume-card">
              <div className="hrc-top">
                <div>
                  <div className="hrc-name">Software Engineer Resume</div>
                  <div className="hrc-role">Product Systems · Tailored for Stripe</div>
                </div>
                <div className="hrc-monogram">CV</div>
              </div>

              <div className="hrc-rule" />

              <div className="hrc-section">
                <div className="hrc-label">EXPERIENCE</div>
                <div
                  className={
                    'hrc-item-title hrc-highlight-target ' +
                    (activeStep === 0 ? 'ai-active' : '')
                  }
                >
                  Lumen Web Labs — Frontend Engineer
                </div>
                <div className="hrc-line w-92" />
                <div className="hrc-line w-80" />
                <div className="hrc-line w-70" />
              </div>

              <div className="hrc-section">
                <div className="hrc-label">SELECTED SKILLS</div>
                <div className="hrc-chips">
                  <span className={activeStep === 1 ? 'ai-active' : ''}>React 19</span>
                  <span className={activeStep === 1 ? 'ai-active' : ''}>TypeScript</span>
                  <span className={activeStep === 1 ? 'ai-active' : ''}>FastAPI</span>
                  <span>PostgreSQL</span>
                  <span>Figma</span>
                  <span>Docker</span>
                </div>
              </div>

              <div className="hrc-section" style={{ marginBottom: 0 }}>
                <div className="hrc-label">PROJECTS</div>
                <div
                  className={
                    'hrc-item-title hrc-highlight-target ' +
                    (activeStep === 2 ? 'ai-active' : '')
                  }
                >
                  SkillBit Career Suite
                </div>
                <div className="hrc-line w-86" />
                <div className="hrc-line w-64" />
              </div>
            </div>

            {/* Floating Live AI Cursor Tag gliding beside the active highlighted section */}
            <div className={'hero-ai-cursor ' + currentAi.cursorClass}>
              <span className="hero-ai-cursor-icon">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M3 2L13 7.5L8.2 9.1L6.6 14L3 2Z"
                    fill="currentColor"
                  />
                </svg>
              </span>
              <span className="hero-ai-cursor-text">{currentAi.label}</span>
            </div>

            {/* Outer-Orbit Dark Glass Badge 1: 94% ATS Match */}
            <div className="hero-lens hero-lens-match">
              <div className="hero-lens-ring">
                <span>94%</span>
              </div>
              <div className="hero-lens-copy">
                <strong>ATS Match</strong>
                <span>12 of 13 required skills</span>
              </div>
            </div>

            {/* Outer-Orbit Dark Glass Badge 2: AI Keyword Lens */}
            <div className="hero-lens hero-lens-ai">
              <div className="hero-lens-badge">
                <Icon name="spark" size={16} />
              </div>
              <div className="hero-lens-copy">
                <strong>AI Keyword Lens</strong>
                <span>Tailored for Stripe · React &amp; SQL</span>
              </div>
            </div>

            {/* Outer-Orbit Dark Glass Badge 3: ATS-Ready PDF */}
            <div className="hero-lens hero-lens-pdf">
              <div className="hero-lens-badge pdf">
                <Icon name="check" size={16} />
              </div>
              <div className="hero-lens-copy">
                <strong>ATS-Ready PDF</strong>
                <span>Selectable text · Zero bloat</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Bottom Role & Industry Ticker (strictly inside 100vh) */}
      <div className="hero-ticker" aria-hidden="true">
        <div className="hero-ticker-track">
          <div className="hero-ticker-group">
            {TICKER_CATEGORIES.map(function (cat) {
              return (
                <span key={'a-' + cat} className="hero-ticker-item">
                  {cat}
                  <i className="hero-ticker-dot">•</i>
                </span>
              );
            })}
          </div>
          <div className="hero-ticker-group">
            {TICKER_CATEGORIES.map(function (cat) {
              return (
                <span key={'b-' + cat} className="hero-ticker-item">
                  {cat}
                  <i className="hero-ticker-dot">•</i>
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
