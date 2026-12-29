import React, { useEffect, useRef, useState } from 'react';
import api, { isLiveBackendEnabled } from './api.js';
import { LEARNING_TIPS, SAMPLE_JOB_DESCRIPTION, SKILL_CATALOG } from './data.js';
import { Icon } from './ui.jsx';

function isSafeHttpUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

export default function SkillGap({ resumes, profile, reports, setReports }) {
  // 'input' | 'waiting' | 'report'
  const [stage, setStage] = useState('input');
  const [sourceType, setSourceType] = useState('profile'); // 'profile' | 'resume'
  const [selectedResumeId, setSelectedResumeId] = useState(resumes[0] ? resumes[0].id : '');
  const [jobTitle, setJobTitle] = useState('Senior Frontend / Full-Stack Engineer');
  const [jobDescription, setJobDescription] = useState(SAMPLE_JOB_DESCRIPTION);
  const [activeReport, setActiveReport] = useState(reports[0] || null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadedText, setUploadedText] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const timerRef = useRef(null);

  useEffect(() => {
    if (!selectedResumeId && resumes.length > 0) {
      setSelectedResumeId(resumes[0].id);
    }
  }, [resumes, selectedResumeId]);

  useEffect(() => {
    if (!activeReport && reports.length > 0) {
      setActiveReport(reports[0]);
    }
  }, [reports, activeReport]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  function extractSkillsFromText(rawText) {
    const lower = ' ' + (rawText || '').toLowerCase() + ' ';
    const found = [];

    for (let i = 0; i < SKILL_CATALOG.length; i++) {
      const entry = SKILL_CATALOG[i];
      const candidates = [entry.name.toLowerCase()].concat(entry.aliases);
      let matched = false;

      for (let j = 0; j < candidates.length; j++) {
        const term = candidates[j];
        if (lower.indexOf(term) !== -1) {
          matched = true;
          break;
        }
      }

      if (matched) {
        found.push(entry);
      }
    }
    return found;
  }

  function handleFileUpload(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setUploadedFile(file);
    setUploadedFileName(file.name);
    setErrorMsg('');

    if (!isLiveBackendEnabled()) {
      const reader = new FileReader();
      reader.onload = function () {
        if (typeof reader.result === 'string') {
          setUploadedText(reader.result);
        }
      };
      reader.readAsText(file);
    } else {
      setUploadedText(file.name);
    }
  }

  function openSavedReport(rep) {
    setActiveReport(rep);
    setStage('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function returnToInput() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setStage('input');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function jumpToSection(id) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  async function runSkillGapAnalysis() {
    setErrorMsg('');
    if (!jobDescription.trim()) {
      setErrorMsg('Add the job description before running the analysis.');
      return;
    }
    if (sourceType === 'resume' && !uploadedFile && !selectedResumeId) {
      setErrorMsg('Choose a saved resume or select a different source.');
      return;
    }

    setStage('waiting');
    setProgress(12);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    timerRef.current = setInterval(() => {
      setProgress((prev) => (prev < 88 ? prev + 7 : prev));
    }, 600);

    if (isLiveBackendEnabled()) {
      try {
        let res;
        if (uploadedFile) {
          const formData = new FormData();
          formData.append('file', uploadedFile);
          formData.append('jobTitle', jobTitle.trim() || 'Target Role Analysis');
          formData.append('jobDescription', jobDescription);
          res = await api.post('/skill-gap/analyze-file', formData);
        } else {
          res = await api.post('/skill-gap/analyze', {
            sourceType: sourceType,
            resumeId: sourceType === 'resume' ? selectedResumeId || null : null,
            jobTitle: jobTitle.trim() || 'Target Role Analysis',
            jobDescription: jobDescription
          });
        }
        clearInterval(timerRef.current);
        timerRef.current = null;
        setProgress(100);
        const report = res.data;
        setReports([report, ...reports]);
        setActiveReport(report);
        setTimeout(() => {
          setStage('report');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 260);
      } catch (err) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        const detail = err.response && err.response.data && err.response.data.detail;
        setErrorMsg(detail || 'The analysis could not be completed. Check the backend logs and try again.');
        setStage('input');
      }
      return;
    }

    // Local fallback when Live FastAPI Backend is turned off in Settings
    setTimeout(() => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      let candidateText = '';
      let sourceLabel = 'Saved Profile';

      if (uploadedText) {
        candidateText = uploadedText;
        sourceLabel = uploadedFileName || 'Uploaded File';
      } else if (sourceType === 'resume' && selectedResumeId) {
        for (let i = 0; i < resumes.length; i++) {
          if (resumes[i].id === selectedResumeId) {
            candidateText = resumes[i].html.replace(/<[^>]+>/g, ' ');
            sourceLabel = resumes[i].title;
            break;
          }
        }
      } else {
        candidateText =
          profile.summary +
          ' ' +
          profile.skills.join(' ') +
          ' ' +
          profile.projects.map((p) => p.tech + ' ' + p.description).join(' ');
      }

      const candidateSkills = extractSkillsFromText(candidateText);
      const candidateNames = {};
      const candidateFamilies = {};

      for (let i = 0; i < candidateSkills.length; i++) {
        candidateNames[candidateSkills[i].name] = true;
        candidateFamilies[candidateSkills[i].family] = true;
      }

      const lowerJd = jobDescription.toLowerCase();
      const prefIndex = Math.max(
        lowerJd.indexOf('preferred'),
        lowerJd.indexOf('bonus'),
        lowerJd.indexOf('nice to have')
      );

      const requiredText = prefIndex !== -1 ? jobDescription.slice(0, prefIndex) : jobDescription;
      const preferredText = prefIndex !== -1 ? jobDescription.slice(prefIndex) : '';

      const requiredSkills = extractSkillsFromText(requiredText);
      const preferredSkills = extractSkillsFromText(preferredText);

      const seenInJd = {};
      const jdItems = [];

      for (let i = 0; i < requiredSkills.length; i++) {
        seenInJd[requiredSkills[i].name] = true;
        jdItems.push({ skill: requiredSkills[i], weight: 2.0, tier: 'Required' });
      }
      for (let i = 0; i < preferredSkills.length; i++) {
        if (!seenInJd[preferredSkills[i].name]) {
          seenInJd[preferredSkills[i].name] = true;
          jdItems.push({ skill: preferredSkills[i], weight: 1.0, tier: 'Preferred' });
        }
      }

      let totalWeight = 0;
      let earnedWeight = 0;
      const matched = [];
      const related = [];
      const missing = [];

      for (let i = 0; i < jdItems.length; i++) {
        const item = jdItems[i];
        totalWeight += item.weight;

        if (candidateNames[item.skill.name]) {
          earnedWeight += item.weight;
          matched.push({ name: item.skill.name, tier: item.tier });
        } else if (candidateFamilies[item.skill.family]) {
          earnedWeight += item.weight * 0.5;
          related.push({ name: item.skill.name, tier: item.tier });
        } else {
          missing.push({ name: item.skill.name, tier: item.tier });
        }
      }

      const score = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;

      const gapsToTeach = missing.concat(related);
      const recommendations = gapsToTeach.map((gap) => {
        const tip = LEARNING_TIPS[gap.name] || {
          project: 'Build a focused mini-project showcasing ' + gap.name + ' and document implementation details on GitHub.',
          resource: 'Official ' + gap.name + ' documentation & guided hands-on lab'
        };
        return {
          skill: gap.name,
          tier: gap.tier,
          project: tip.project,
          resource: tip.resource
        };
      });

      const report = {
        id: 'rep-' + Date.now(),
        jobTitle: jobTitle.trim() || 'Target Role Analysis',
        sourceLabel: sourceLabel,
        score: score,
        jdSkills: jdItems.map((i) => ({ name: i.skill.name, tier: i.tier })),
        resumeSkills: candidateSkills.map((s) => ({ name: s.name })),
        matched: matched,
        related: related,
        missing: missing,
        recommendations: recommendations,
        advisory: null,
        advisoryStatus: 'offline',
        createdAt: new Date().toISOString()
      };

      setProgress(100);
      setReports([report, ...reports]);
      setActiveReport(report);
      setStage('report');
    }, 1050);
  }

  let statusText = 'Extracting skills deterministically...';
  if (progress >= 80) {
    statusText = 'Finalizing your 30-day roadmap and career advice...';
  } else if (progress >= 55) {
    statusText = 'Reviewing projects, resume bullets, and certifications...';
  } else if (progress >= 30) {
    statusText = 'Calculating your deterministic Skill Gap Score...';
  }

  const scoreVal = activeReport ? activeReport.score : 0;
  const ringCircumference = 2 * Math.PI * 52;
  const ringOffset = ringCircumference - (scoreVal / 100) * ringCircumference;
  const advisory = activeReport && activeReport.advisory ? activeReport.advisory : null;
  const jdSkills = activeReport && Array.isArray(activeReport.jdSkills) ? activeReport.jdSkills : [];
  const resumeSkills = activeReport && Array.isArray(activeReport.resumeSkills) ? activeReport.resumeSkills : [];
  const scoringMeta = activeReport && activeReport.scoringMeta ? activeReport.scoringMeta : null;

  // =========================================================================
  // STAGE 1: INPUT PAGE — JOB DESCRIPTION & CANDIDATE SOURCE SELECTION
  // =========================================================================
  if (stage === 'input') {
    return (
      <div key="sg-input" className="sg-workspace rb-stage-enter">
        <div className="sg-stage-shell">
          <div className="sg-stage-top">
            <div className="page-header" style={{ marginBottom: 0 }}>
              <div>
                <h1>Skill Gap Analyzer</h1>
                <p>
                  Compare your resume or profile against a job description for a deterministic
                  Skill Gap Score and an honest recruiter-style career review.
                </p>
              </div>
            </div>

            <div className="sg-step-pills">
              <span className="active">1. Job details</span>
              <span>2. Career report</span>
            </div>
          </div>

          <div className="sg-input-card">
            <div className="sg-field">
              <span>Compare against</span>
              <div className="sg-source-tabs">
                <button
                  type="button"
                  className={sourceType === 'profile' && !uploadedText ? 'active' : ''}
                  onClick={() => {
                    setSourceType('profile');
                    setUploadedFile(null);
                    setUploadedText('');
                    setUploadedFileName('');
                  }}
                >
                  Your profile
                </button>
                <button
                  type="button"
                  className={sourceType === 'resume' && !uploadedText ? 'active' : ''}
                  onClick={() => {
                    setSourceType('resume');
                    setUploadedFile(null);
                    setUploadedText('');
                    setUploadedFileName('');
                  }}
                >
                  Saved Resumes
                </button>
                <label className={'sg-upload-tab ' + (uploadedText ? 'active' : '')}>
                  <span>{uploadedFileName ? uploadedFileName : 'Upload a resume'}</span>
                  <input type="file" accept=".txt,.pdf,.docx" onChange={handleFileUpload} />
                </label>
              </div>
            </div>

            {sourceType === 'resume' && !uploadedText && (
              <label className="sg-field">
                <span>Choose a saved resume</span>
                {resumes.length === 0 ? (
                  <p className="sg-empty-note" style={{ margin: '4px 0 0' }}>
                    No saved resumes yet. Create one in Resume Builder or upload a resume above.
                  </p>
                ) : (
                  <select
                    value={selectedResumeId}
                    onChange={(e) => setSelectedResumeId(e.target.value)}
                  >
                    {resumes.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title}
                      </option>
                    ))}
                  </select>
                )}
              </label>
            )}

            <label className="sg-field">
              <span>Target role</span>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Backend Software Engineer (Fresher)"
              />
            </label>

            <label className="sg-field">
              <span>Job Description</span>
              <textarea
                rows={10}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description, including required, preferred, and optional skills..."
              />
            </label>

            {errorMsg && <div className="form-error">{errorMsg}</div>}

            <div className="sg-input-footer">
              <span className="sg-empty-note">
                Deterministic Skill Gap Score: mandatory 2x, preferred 1x, optional 0.5x; exact
                match 1.0, related 0.5, not found 0.0.
              </span>
              <button
                type="button"
                className="primary-royal-btn"
                onClick={runSkillGapAnalysis}
              >
                <Icon name="analysis" size={18} />
                <span>Analyze my skill gap</span>
              </button>
            </div>
          </div>

          {reports.length > 0 && (
            <div className="sg-history-card" style={{ marginTop: '20px' }}>
              <h4>Recent analyses</h4>
              <div className="sg-history-list">
                {reports.slice(0, 5).map((rep) => (
                  <button
                    type="button"
                    key={rep.id}
                    className="sg-history-item"
                    onClick={() => openSavedReport(rep)}
                  >
                    <div>
                      <strong>{rep.jobTitle}</strong>
                      <span>{rep.sourceLabel}</span>
                    </div>
                    <span className="sg-history-score">{rep.score}%</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // STAGE 2: WAITING SCREEN
  // =========================================================================
  if (stage === 'waiting') {
    return (
      <div key="sg-waiting" className="sg-workspace rb-stage-enter">
        <div className="sg-waiting-card">
          <div className="sg-wait-pulse">
            <Icon name="analysis" size={32} />
          </div>
          <h2>Evaluating your resume and building your roadmap...</h2>
          <p>{statusText}</p>
          <div className="sg-wait-bar">
            <div className="sg-wait-fill" style={{ width: progress + '%' }} />
          </div>
          <span className="sg-wait-pct">{progress}% complete</span>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STAGE 3: FULL STRUCTURED REPORT PAGE
  // =========================================================================
  return (
    <div key="sg-report" className="sg-workspace rb-stage-enter">
      <div className="sg-report-shell">
        <div className="sg-stage-top">
          <button type="button" className="ghost-pill-btn" onClick={returnToInput}>
            <Icon name="arrowLeft" size={16} />
            <span>New Analysis</span>
          </button>

          <div className="sg-step-pills">
            <span className="done">1. Job details</span>
            <span className="active">2. Career report</span>
          </div>
        </div>

        {activeReport ? (
          <div className="sg-results-col">
            {/* 1. Single Skill Gap Score Hero Card */}
            <div id="sec-score" className="sg-blush-card">
              <div className="sg-blush-copy">
                <span className="sg-blush-tag">Skill Gap Score</span>
                <h2>{activeReport.jobTitle}</h2>
                <p>Compared with: {activeReport.sourceLabel}</p>
                <div className="sg-blush-stats">
                  <span>
                    <strong>{activeReport.matched.length}</strong> Exact matches
                  </span>
                  <span>
                    <strong>{activeReport.related.length}</strong> Related skills
                  </span>
                  <span>
                    <strong>{activeReport.missing.length}</strong> Not found
                  </span>
                </div>
                {scoringMeta && (
                  <p className="sg-score-meta">
                    Deterministic Python engine · Taxonomy v{scoringMeta.taxonomyVersion}
                    {activeReport.advisoryStatus === 'fallback' && activeReport.advisoryNote
                      ? ' · ' + activeReport.advisoryNote
                      : ''}
                  </p>
                )}
              </div>

              <div className="sg-ring-wrap">
                <svg width="128" height="128" viewBox="0 0 128 128">
                  <circle
                    cx="64"
                    cy="64"
                    r="52"
                    fill="none"
                    stroke="var(--theme-ring-track)"
                    strokeWidth="12"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="52"
                    fill="none"
                    stroke="var(--royal-mid)"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    transform="rotate(-90 64 64)"
                    style={{ transition: 'stroke-dashoffset 0.75s cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />
                </svg>
                <div className="sg-ring-value">{activeReport.score}%</div>
              </div>
            </div>

            {/* Quick-jump navigation bar */}
            <div className="sg-jump-nav" aria-label="Report sections">
              <button type="button" onClick={() => jumpToSection('sec-skills')}>Skills Breakdown</button>
              {advisory && <button type="button" onClick={() => jumpToSection('sec-review')}>Recruiter Review</button>}
              {advisory && <button type="button" onClick={() => jumpToSection('sec-weaknesses')}>Weaknesses</button>}
              {advisory && advisory.project_recommendations && advisory.project_recommendations.length > 0 && (
                <button type="button" onClick={() => jumpToSection('sec-projects')}>Projects</button>
              )}
              {advisory && advisory.resume_improvements && advisory.resume_improvements.length > 0 && (
                <button type="button" onClick={() => jumpToSection('sec-resume')}>Resume Fixes</button>
              )}
              {advisory && advisory.certification_recommendations && advisory.certification_recommendations.length > 0 && (
                <button type="button" onClick={() => jumpToSection('sec-certs')}>Certifications</button>
              )}
              {advisory && advisory.thirty_day_roadmap && advisory.thirty_day_roadmap.length > 0 && (
                <button type="button" onClick={() => jumpToSection('sec-roadmap')}>30-Day Roadmap</button>
              )}
              {advisory && <button type="button" onClick={() => jumpToSection('sec-advice')}>Career Advice</button>}
            </div>

            {/* 2. JD Skills vs Resume Skills */}
            {(jdSkills.length > 0 || resumeSkills.length > 0) && (
              <div className="sg-breakdown-card sg-compare-grid">
                <div>
                  <h4>Skills in Job Description ({jdSkills.length})</h4>
                  <div className="sg-pills">
                    {jdSkills.length === 0 ? (
                      <span className="sg-empty-note">None extracted</span>
                    ) : (
                      jdSkills.map((s) => (
                        <span key={s.name} className="sg-pill neutral">
                          {s.name} <em>{s.tier}</em>
                        </span>
                      ))
                    )}
                  </div>
                </div>
                <div>
                  <h4>Skills in Submitted Resume ({resumeSkills.length})</h4>
                  <div className="sg-pills">
                    {resumeSkills.length === 0 ? (
                      <span className="sg-empty-note">None extracted</span>
                    ) : (
                      resumeSkills.map((s) => (
                        <span key={s.name} className="sg-pill neutral">
                          {s.name}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 3. Matched, Related, and Missing Skills */}
            <div id="sec-skills" className="sg-breakdown-card">
              <div className="sg-pill-group">
                <h4>Matched skills — exact ({activeReport.matched.length})</h4>
                <div className="sg-pills">
                  {activeReport.matched.length === 0 ? (
                    <span className="sg-empty-note">No exact matches found in the submitted resume</span>
                  ) : (
                    activeReport.matched.map((s) => (
                      <span key={s.name} className="sg-pill matched" title={s.evidence || ''}>
                        {s.name} <em>{s.tier}</em>
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="sg-pill-group">
                <h4>Related skills — partial credit ({activeReport.related.length})</h4>
                <div className="sg-pills">
                  {activeReport.related.length === 0 ? (
                    <span className="sg-empty-note">No related skills found</span>
                  ) : (
                    activeReport.related.map((s) => (
                      <span key={s.name} className="sg-pill related" title={s.evidence || ''}>
                        {s.name} <em>{s.tier}</em>
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="sg-pill-group">
                <h4>Not found in the submitted resume ({activeReport.missing.length})</h4>
                <div className="sg-pills">
                  {activeReport.missing.length === 0 ? (
                    <span className="sg-empty-note">All extracted JD skills were covered!</span>
                  ) : (
                    activeReport.missing.map((s) => (
                      <span key={s.name} className="sg-pill missing" title={s.evidence || ''}>
                        {s.name} <em>{s.tier}</em>
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* 4. Overall Recruiter Review & Strengths */}
            {advisory && (
              <div id="sec-review" className="sg-tips-card">
                <h3>Overall Recruiter Review</h3>
                <p className="sg-prose">{advisory.overall_review}</p>
                {advisory.strengths && advisory.strengths.length > 0 && (
                  <div className="sg-subblock">
                    <h4>What stands out</h4>
                    <ul className="sg-list good">
                      {advisory.strengths.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* 5. Critical Resume Weaknesses */}
            {advisory && advisory.critical_weaknesses && advisory.critical_weaknesses.length > 0 && (
              <div id="sec-weaknesses" className="sg-tips-card">
                <h3>Critical Resume Weaknesses</h3>
                <ul className="sg-list warn">
                  {advisory.critical_weaknesses.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Detailed Skill Gap Context (from AI advisor) */}
            {advisory && advisory.skill_analysis && (
              (advisory.skill_analysis.missing_skills?.length > 0 ||
                advisory.skill_analysis.related_skills?.length > 0) && (
                <div className="sg-tips-card">
                  <h3>What the Skill Gaps Mean in Practice</h3>
                  {advisory.skill_analysis.related_skills?.length > 0 && (
                    <div className="sg-subblock">
                      <h4>Related Skills to Bridge</h4>
                      <ul className="sg-list">
                        {advisory.skill_analysis.related_skills.map((line, idx) => (
                          <li key={idx}>{line}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {advisory.skill_analysis.missing_skills?.length > 0 && (
                    <div className="sg-subblock">
                      <h4>Not Found in the Submitted Resume</h4>
                      <ul className="sg-list">
                        {advisory.skill_analysis.missing_skills.map((line, idx) => (
                          <li key={idx}>{line}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )
            )}

            {/* 6. Project Improvement Recommendations */}
            {advisory && advisory.project_recommendations && advisory.project_recommendations.length > 0 && (
              <div id="sec-projects" className="sg-tips-card">
                <h3>Project Improvement Recommendations</h3>
                <div className="sg-tips-list">
                  {advisory.project_recommendations.map((proj, idx) => (
                    <div key={idx} className="sg-tip-row">
                      <div className="sg-tip-head">
                        <strong>{proj.project_name || 'Project ' + (idx + 1)}</strong>
                        <span>Existing project review</span>
                      </div>
                      {proj.current_strengths?.length > 0 && (
                        <div className="sg-mini-section">
                          <span className="sg-mini-label">Already good</span>
                          <ul className="sg-list compact good">
                            {proj.current_strengths.map((s, i) => <li key={i}>{s}</li>)}
                          </ul>
                        </div>
                      )}
                      {proj.improvements?.length > 0 && (
                        <div className="sg-mini-section">
                          <span className="sg-mini-label">Missing technical depth</span>
                          <ul className="sg-list compact">
                            {proj.improvements.map((s, i) => <li key={i}>{s}</li>)}
                          </ul>
                        </div>
                      )}
                      {proj.suggested_features?.length > 0 && (
                        <div className="sg-mini-section">
                          <span className="sg-mini-label">Suggested future features</span>
                          <ul className="sg-list compact">
                            {proj.suggested_features.map((s, i) => <li key={i}>{s}</li>)}
                          </ul>
                        </div>
                      )}
                      {proj.resume_bullet_rewrite?.length > 0 && (
                        <div className="sg-mini-section">
                          <span className="sg-mini-label">Suggested resume bullet rewrites</span>
                          <ul className="sg-list compact bullets">
                            {proj.resume_bullet_rewrite.map((s, i) => <li key={i}>{s}</li>)}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 7. Resume Content Improvements */}
            {advisory && advisory.resume_improvements && advisory.resume_improvements.length > 0 && (
              <div id="sec-resume" className="sg-tips-card">
                <h3>Resume Content Improvements</h3>
                <div className="sg-tips-list">
                  {advisory.resume_improvements.map((item, idx) => (
                    <div key={idx} className="sg-tip-row">
                      <div className="sg-tip-head">
                        <strong>{item.issue}</strong>
                      </div>
                      <p className="sg-muted-line"><strong>Why it matters:</strong> {item.why_it_matters}</p>
                      <p><strong>Suggested fix:</strong> {item.suggested_improvement}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 8. Certification Recommendations */}
            {advisory && advisory.certification_recommendations && advisory.certification_recommendations.length > 0 && (
              <div id="sec-certs" className="sg-tips-card">
                <h3>Certification Recommendations</h3>
                <div className="sg-tips-list">
                  {advisory.certification_recommendations.map((cert, idx) => (
                    <div key={idx} className="sg-tip-row">
                      <div className="sg-tip-head">
                        <strong>{cert.name}</strong>
                        <span>{[cert.difficulty, cert.cost_status].filter(Boolean).join(' · ')}</span>
                      </div>
                      {cert.provider && <p className="sg-muted-line"><strong>Provider:</strong> {cert.provider}</p>}
                      <p>{cert.relevance}</p>
                      {cert.learning_outcomes?.length > 0 && (
                        <ul className="sg-list compact">
                          {cert.learning_outcomes.map((o, i) => <li key={i}>{o}</li>)}
                        </ul>
                      )}
                      {isSafeHttpUrl(cert.official_url) ? (
                        <a
                          href={cert.official_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="sg-tip-res sg-ext-link"
                        >
                          Official link ↗
                        </a>
                      ) : (
                        <span className="sg-empty-note">Verify official link and current pricing directly with the provider.</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 9. Personalized 30-Day Improvement Roadmap */}
            {advisory && advisory.thirty_day_roadmap && advisory.thirty_day_roadmap.length > 0 && (
              <div id="sec-roadmap" className="sg-tips-card">
                <h3>Personalized 30-Day Improvement Roadmap</h3>
                <div className="sg-roadmap-grid">
                  {advisory.thirty_day_roadmap.map((wk, idx) => (
                    <div key={idx} className="sg-week-card">
                      <div className="sg-week-badge">Week {wk.week || idx + 1}</div>
                      <h4>{wk.focus}</h4>
                      <ul className="sg-list compact">
                        {(wk.tasks || []).map((t, i) => <li key={i}>{t}</li>)}
                      </ul>
                      {wk.expected_outcome && (
                        <div className="sg-week-outcome">
                          <strong>Outcome:</strong> {wk.expected_outcome}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 10. Final Career Advice */}
            {advisory && advisory.final_career_advice && (
              <div id="sec-advice" className="sg-tips-card">
                <h3>Final Career Advice</h3>
                {advisory.final_career_advice.recruiter_verdict && (
                  <p className="sg-prose">{advisory.final_career_advice.recruiter_verdict}</p>
                )}
                <div className="sg-compare-grid sg-subblock">
                  {advisory.final_career_advice.top_priorities?.length > 0 && (
                    <div>
                      <h4>Top 3 Next Priorities</h4>
                      <ol className="sg-list ordered">
                        {advisory.final_career_advice.top_priorities.map((p, i) => <li key={i}>{p}</li>)}
                      </ol>
                    </div>
                  )}
                  {advisory.final_career_advice.roles_to_target?.length > 0 && (
                    <div>
                      <h4>Realistic Roles to Target</h4>
                      <div className="sg-pills">
                        {advisory.final_career_advice.roles_to_target.map((role, i) => (
                          <span key={i} className="sg-pill neutral">{role}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Legacy / Quick Learning Tips (always shown when advisory is missing) */}
            {!advisory && activeReport.recommendations?.length > 0 && (
              <div className="sg-tips-card">
                <h3>Projects and topics worth exploring</h3>
                <div className="sg-tips-list">
                  {activeReport.recommendations.slice(0, 6).map((rec) => (
                    <div key={rec.skill} className="sg-tip-row">
                      <div className="sg-tip-head">
                        <strong>{rec.skill}</strong>
                        <span>{rec.tier}</span>
                      </div>
                      <p>{rec.project}</p>
                      <div className="sg-tip-res">{rec.resource}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {reports.length > 0 && (
              <div className="sg-history-card">
                <h4>Recent analyses</h4>
                <div className="sg-history-list">
                  {reports.slice(0, 5).map((rep) => (
                    <button
                      type="button"
                      key={rep.id}
                      className={
                        activeReport && activeReport.id === rep.id
                          ? 'sg-history-item active'
                          : 'sg-history-item'
                      }
                      onClick={() => openSavedReport(rep)}
                    >
                      <div>
                        <strong>{rep.jobTitle}</strong>
                        <span>{rep.sourceLabel}</span>
                      </div>
                      <span className="sg-history-score">{rep.score}%</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="sg-placeholder-card">
            <div className="sg-placeholder-icon">
              <Icon name="analysis" size={28} />
            </div>
            <h3>No report selected</h3>
            <p>Run an analysis to see how your resume or profile lines up with a job post.</p>
            <button
              type="button"
              className="primary-royal-btn compact"
              style={{ marginTop: '14px' }}
              onClick={returnToInput}
            >
              Start an analysis
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
