import React, { useEffect, useRef, useState } from 'react';
import api, { isLiveBackendEnabled } from './api.js';
import { LEARNING_TIPS, SAMPLE_JOB_DESCRIPTION, SKILL_CATALOG } from './data.js';
import { Icon } from './ui.jsx';

export default function SkillGap({ resumes, profile, reports, setReports }) {
  // 'input' | 'waiting' | 'report'
  const [stage, setStage] = useState('input');
  const [sourceType, setSourceType] = useState('profile'); // 'profile' | 'resume'
  const [selectedResumeId, setSelectedResumeId] = useState(resumes[0] ? resumes[0].id : '');
  const [jobTitle, setJobTitle] = useState('Senior Frontend & Full-Stack Engineer');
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

  async function runSkillGapAnalysis() {
    setErrorMsg('');
    if (!jobDescription.trim()) {
      setErrorMsg('Please paste a job description first.');
      return;
    }
    if (sourceType === 'resume' && !uploadedFile && !selectedResumeId) {
      setErrorMsg('Please select a saved resume or choose another source.');
      return;
    }

    setStage('waiting');
    setProgress(12);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    timerRef.current = setInterval(() => {
      setProgress((prev) => (prev < 88 ? prev + 8 : prev));
    }, 550);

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
        }, 280);
      } catch (err) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        const detail = err.response && err.response.data && err.response.data.detail;
        setErrorMsg(detail || 'Skill gap analysis failed. Check backend logs and try again.');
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
      const recommendations = [];
      for (let i = 0; i < gapsToTeach.length; i++) {
        const name = gapsToTeach[i].name;
        const tip = LEARNING_TIPS[name] || {
          project: 'Build a focused mini-project showcasing ' + name + ' and document measurable outcomes on GitHub.',
          resource: 'Official ' + name + ' documentation & guided hands-on lab'
        };
        recommendations.push({
          skill: name,
          tier: gapsToTeach[i].tier,
          project: tip.project,
          resource: tip.resource
        });
      }

      const report = {
        id: 'rep-' + Date.now(),
        jobTitle: jobTitle.trim() || 'Target Role Analysis',
        sourceLabel: sourceLabel,
        score: score,
        matched: matched,
        related: related,
        missing: missing,
        recommendations: recommendations,
        createdAt: new Date().toISOString()
      };

      setProgress(100);
      setReports([report, ...reports]);
      setActiveReport(report);
      setStage('report');
    }, 1150);
  }

  let statusText = 'Reading your candidate details...';
  if (progress >= 80) {
    statusText = 'Finalizing your personalized match report...';
  } else if (progress >= 55) {
    statusText = 'Building learning & project recommendations...';
  } else if (progress >= 30) {
    statusText = 'Comparing required & preferred skills with AI...';
  }

  const scoreVal = activeReport ? activeReport.score : 0;
  const ringCircumference = 2 * Math.PI * 52;
  const ringOffset = ringCircumference - (scoreVal / 100) * ringCircumference;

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
                <h1>Job Analysis &amp; Skill Matching</h1>
                <p>
                  Insert the target job description and pick which resume or profile details to
                  compare against.
                </p>
              </div>
            </div>

            <div className="sg-step-pills">
              <span className="active">1. Job &amp; Details</span>
              <span>2. Match Report</span>
            </div>
          </div>

          <div className="sg-input-card">
            <div className="sg-field">
              <span>Select Candidate Details From</span>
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
                  Existing Profile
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
                  <span>{uploadedFileName ? uploadedFileName : 'Upload Resume'}</span>
                  <input type="file" accept=".txt,.pdf,.docx" onChange={handleFileUpload} />
                </label>
              </div>
            </div>

            {sourceType === 'resume' && !uploadedText && (
              <label className="sg-field">
                <span>Select Saved Resume</span>
                {resumes.length === 0 ? (
                  <p className="sg-empty-note" style={{ margin: '4px 0 0' }}>
                    No saved resumes yet. Create one in Resume Builder or upload a file above.
                  </p>
                ) : (
                  <select
                    value={selectedResumeId}
                    onChange={(e) => setSelectedResumeId(e.target.value)}
                  >
                    {resumes.map(function (r) {
                      return (
                        <option key={r.id} value={r.id}>
                          {r.title}
                        </option>
                      );
                    })}
                  </select>
                )}
              </label>
            )}

            <label className="sg-field">
              <span>Target Job Title</span>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g., Full-Stack Software Engineer"
              />
            </label>

            <label className="sg-field">
              <span>Job Description</span>
              <textarea
                rows={10}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the full job description with Required and Preferred skills..."
              />
            </label>

            {errorMsg && <div className="form-error">{errorMsg}</div>}

            <div className="sg-input-footer">
              <span className="sg-empty-note">
                Weighted score: Required skills (2.0×), Preferred skills (1.0×), Related skills
                (0.5× credit).
              </span>
              <button
                type="button"
                className="primary-royal-btn"
                onClick={runSkillGapAnalysis}
              >
                <Icon name="analysis" size={18} />
                <span>Analyze Skill Match</span>
              </button>
            </div>
          </div>

          {reports.length > 0 && (
            <div className="sg-history-card" style={{ marginTop: '20px' }}>
              <h4>Recent Analysis History</h4>
              <div className="sg-history-list">
                {reports.slice(0, 5).map(function (rep) {
                  return (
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
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // STAGE 2: WAITING SCREEN — WHILE THE LLM REPORT IS BEING GENERATED
  // =========================================================================
  if (stage === 'waiting') {
    return (
      <div key="sg-waiting" className="sg-workspace rb-stage-enter">
        <div className="sg-waiting-card">
          <div className="sg-wait-pulse">
            <Icon name="analysis" size={32} />
          </div>
          <h2>Please wait — generating your report</h2>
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
  // STAGE 3: REPORT PAGE — FULL-WIDTH MATCH SCORE & BREAKDOWN
  // =========================================================================
  return (
    <div key="sg-report" className="sg-workspace rb-stage-enter">
      <div className="sg-report-shell">
        <div className="sg-stage-top">
          <button
            type="button"
            className="ghost-pill-btn"
            onClick={returnToInput}
          >
            <Icon name="arrowLeft" size={16} />
            <span>New Analysis</span>
          </button>

          <div className="sg-step-pills">
            <span className="done">1. Job &amp; Details</span>
            <span className="active">2. Match Report</span>
          </div>
        </div>

        {activeReport ? (
          <div className="sg-results-col">
            <div className="sg-blush-card">
              <div className="sg-blush-copy">
                <span className="sg-blush-tag">Match Score</span>
                <h2>{activeReport.jobTitle}</h2>
                <p>Checked against: {activeReport.sourceLabel}</p>
                <div className="sg-blush-stats">
                  <span>
                    <strong>{activeReport.matched.length}</strong> Exact
                  </span>
                  <span>
                    <strong>{activeReport.related.length}</strong> Related
                  </span>
                  <span>
                    <strong>{activeReport.missing.length}</strong> Missing
                  </span>
                </div>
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

            <div className="sg-breakdown-card">
              <div className="sg-pill-group">
                <h4>Exact Matches ({activeReport.matched.length})</h4>
                <div className="sg-pills">
                  {activeReport.matched.length === 0 ? (
                    <span className="sg-empty-note">None yet</span>
                  ) : (
                    activeReport.matched.map(function (s) {
                      return (
                        <span key={s.name} className="sg-pill matched">
                          {s.name} <em>{s.tier}</em>
                        </span>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="sg-pill-group">
                <h4>Related Skills — Half Credit ({activeReport.related.length})</h4>
                <div className="sg-pills">
                  {activeReport.related.length === 0 ? (
                    <span className="sg-empty-note">None detected</span>
                  ) : (
                    activeReport.related.map(function (s) {
                      return (
                        <span key={s.name} className="sg-pill related">
                          {s.name} <em>{s.tier}</em>
                        </span>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="sg-pill-group">
                <h4>Missing Skills ({activeReport.missing.length})</h4>
                <div className="sg-pills">
                  {activeReport.missing.length === 0 ? (
                    <span className="sg-empty-note">Zero gaps — strong alignment!</span>
                  ) : (
                    activeReport.missing.map(function (s) {
                      return (
                        <span key={s.name} className="sg-pill missing">
                          {s.name} <em>{s.tier}</em>
                        </span>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {activeReport.recommendations.length > 0 && (
              <div className="sg-tips-card">
                <h3>Recommended Projects &amp; Study Path</h3>
                <div className="sg-tips-list">
                  {activeReport.recommendations.slice(0, 6).map(function (rec) {
                    return (
                      <div key={rec.skill} className="sg-tip-row">
                        <div className="sg-tip-head">
                          <strong>{rec.skill}</strong>
                          <span>{rec.tier}</span>
                        </div>
                        <p>{rec.project}</p>
                        <div className="sg-tip-res">{rec.resource}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {reports.length > 0 && (
              <div className="sg-history-card">
                <h4>Recent Analysis History</h4>
                <div className="sg-history-list">
                  {reports.slice(0, 5).map(function (rep) {
                    return (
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
                    );
                  })}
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
            <p>Start a new analysis to compare your resume or profile against a job posting.</p>
            <button
              type="button"
              className="primary-royal-btn compact"
              style={{ marginTop: '14px' }}
              onClick={returnToInput}
            >
              Start Analysis
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
