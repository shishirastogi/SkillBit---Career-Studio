import React from 'react';
import { Icon } from './ui.jsx';

export default function Hero({ isLoggedIn, onPrimaryCta }) {
  return (
    <section className="hero-viewport">
      {/* Subtle radial glow and architectural dot grid */}
      <div className="hero-bg-grid" aria-hidden="true" />
      <div className="hero-bg-glow hero-glow-1" aria-hidden="true" />
      <div className="hero-bg-glow hero-glow-2" aria-hidden="true" />

      <div className="hero-inner">
        {/* Left: Editorial pitch + CTA */}
        <div className="hero-copy">
          <div className="hero-pill">
            <span className="hero-pill-dot" />
            <span>AI Resume Studio &amp; Skill Gap Engine</span>
          </div>

          <h1 className="hero-title">
            Craft sharp resumes that pass every <em>screen</em>.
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

        {/* Right: Tilted Live Resume Preview Card + 3 Purposeful Frosted Glass-Lens Bubbles */}
        <div className="hero-visual" aria-hidden="true">
          <div className="hero-resume-stage">
            {/* Tilted Crisp Paper Card */}
            <div className="hero-resume-card">
              <div className="hrc-top">
                <div>
                  <div className="hrc-name">Aarav Mehta</div>
                  <div className="hrc-role">Product Software Engineer · Bengaluru</div>
                </div>
                <div className="hrc-monogram">AM</div>
              </div>

              <div className="hrc-rule" />

              <div className="hrc-section">
                <div className="hrc-label">EXPERIENCE</div>
                <div className="hrc-item-title">Lumen Web Labs — Frontend Engineer</div>
                <div className="hrc-line w-92" />
                <div className="hrc-line w-80" />
                <div className="hrc-line w-70" />
              </div>

              <div className="hrc-section">
                <div className="hrc-label">SELECTED SKILLS</div>
                <div className="hrc-chips">
                  <span>React 19</span>
                  <span>TypeScript</span>
                  <span>FastAPI</span>
                  <span>PostgreSQL</span>
                  <span>Figma</span>
                  <span>Docker</span>
                </div>
              </div>

              <div className="hrc-section">
                <div className="hrc-label">PROJECTS</div>
                <div className="hrc-item-title">SkillBit Career Suite</div>
                <div className="hrc-line w-86" />
                <div className="hrc-line w-64" />
              </div>
            </div>

            {/* Glass-Lens Bubble 1: 94% ATS Match */}
            <div className="hero-lens hero-lens-match">
              <div className="hero-lens-ring">
                <span>94%</span>
              </div>
              <div className="hero-lens-copy">
                <strong>ATS Match</strong>
                <span>12 of 13 required skills</span>
              </div>
            </div>

            {/* Glass-Lens Bubble 2: AI Keyword Lens */}
            <div className="hero-lens hero-lens-ai">
              <div className="hero-lens-badge">
                <Icon name="spark" size={16} />
              </div>
              <div className="hero-lens-copy">
                <strong>AI Keyword Lens</strong>
                <span>Tailored for Stripe · React &amp; SQL</span>
              </div>
            </div>

            {/* Glass-Lens Bubble 3: ATS-Ready PDF */}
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
    </section>
  );
}
