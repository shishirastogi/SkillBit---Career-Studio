import React, { useEffect, useRef, useState } from 'react';
import api, { isLiveBackendEnabled } from './api.js';
import { LEARNING_TIPS, SAMPLE_JOB_DESCRIPTION, SKILL_CATALOG } from './data.js';
import { Icon } from './ui.jsx';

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
  const [showAllReports, setShowAllReports] = useState(false);
  const [historySearch, setHistorySearch] = useState('');
  const [radarMode, setRadarMode] = useState('weighted'); // 'weighted' | 'exact'
  const [radarScope, setRadarScope] = useState('all'); // 'all' | 'required'
  const [selectedAxisKey, setSelectedAxisKey] = useState(null);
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

  function formatReportDate(isoStr) {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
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

  async function handleDeleteReport(e, reportId) {
    e.stopPropagation();
    if (isLiveBackendEnabled()) {
      try {
        await api.delete('/skill-gap/reports/' + encodeURIComponent(reportId));
      } catch (err) {
        const detail = err.response && err.response.data && err.response.data.detail;
        setErrorMsg(detail || 'Could not delete that report. Please try again.');
        return;
      }
    }

    const nextReports = [];
    for (let i = 0; i < reports.length; i++) {
      if (reports[i].id !== reportId) {
        nextReports.push(reports[i]);
      }
    }
    setReports(nextReports);
    if (activeReport && activeReport.id === reportId) {
      setActiveReport(nextReports[0] || null);
    }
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
        setErrorMsg(
          detail || 'The analysis could not be completed. Check the backend logs and try again.'
        );
        setStage('input');
      }
      return;
    }

    // Local fallback when Live FastAPI Backend is disabled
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
          (profile.summary || '') +
          ' ' +
          (profile.skills || []).join(' ') +
          ' ' +
          (profile.projects || []).map((p) => (p.tech || '') + ' ' + (p.description || '')).join(' ') +
          ' ' +
          (profile.certifications || []).map((c) => c.name || '').join(' ');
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
          matched.push({
            name: item.skill.name,
            tier: item.tier,
            category: item.skill.family || 'General',
            evidence: 'Matched directly in ' + sourceLabel
          });
        } else if (candidateFamilies[item.skill.family]) {
          earnedWeight += item.weight * 0.5;
          related.push({
            name: item.skill.name,
            tier: item.tier,
            category: item.skill.family || 'General',
            evidence: 'Related skill in ' + (item.skill.family || 'same area')
          });
        } else {
          missing.push({
            name: item.skill.name,
            tier: item.tier,
            category: item.skill.family || 'General',
            evidence: ''
          });
        }
      }

      const score = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;

      const gapsToTeach = missing.concat(related);
      const recommendations = [];
      for (let i = 0; i < gapsToTeach.length; i++) {
        const gap = gapsToTeach[i];
        const tip = LEARNING_TIPS[gap.name] || {
          project:
            'Build a focused mini-project showcasing ' +
            gap.name +
            ' and document measurable outcomes on GitHub.',
          resource: 'Official ' + gap.name + ' documentation & guided hands-on lab'
        };
        const isMissing = i < missing.length;
        const priority = isMissing && gap.tier === 'Required' ? 'high' : isMissing ? 'medium' : 'low';
        recommendations.push({
          skill: gap.name,
          tier: gap.tier,
          priority: priority,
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

  function renderHistorySection(highlightActive) {
    if (reports.length === 0) return null;

    const query = historySearch.trim().toLowerCase();
    const filtered = [];
    for (let i = 0; i < reports.length; i++) {
      const rep = reports[i];
      if (!query) {
        filtered.push(rep);
        continue;
      }
      const titleHit = (rep.jobTitle || '').toLowerCase().indexOf(query) !== -1;
      const srcHit = (rep.sourceLabel || '').toLowerCase().indexOf(query) !== -1;
      if (titleHit || srcHit) {
        filtered.push(rep);
      }
    }

    const visible = showAllReports ? filtered : filtered.slice(0, 3);
    const hiddenCount = Math.max(0, reports.length - 3);

    return (
      <div className="sg-history-card" style={{ marginTop: highlightActive ? '0' : '22px' }}>
        <div className="sg-history-head">
          <div className="sg-history-title-row">
            <h4>{showAllReports ? 'All saved reports' : 'Recent analyses'}</h4>
            <span className="sg-count-badge">{reports.length}</span>
          </div>

          {reports.length > 3 && (
            <button
              type="button"
              className="sg-show-all-btn"
              onClick={() => {
                setShowAllReports(!showAllReports);
                if (showAllReports) setHistorySearch('');
              }}
            >
              {showAllReports ? 'Show fewer' : 'Show all (' + reports.length + ')'}
            </button>
          )}
        </div>

        {showAllReports && reports.length >= 5 && (
          <div className="sg-history-search">
            <Icon name="search" size={16} />
            <input
              type="text"
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              placeholder="Filter reports by role or resume..."
            />
            {historySearch && (
              <button
                type="button"
                className="sg-search-clear"
                onClick={() => setHistorySearch('')}
                aria-label="Clear filter"
              >
                ×
              </button>
            )}
          </div>
        )}

        <div className={'sg-history-list' + (showAllReports ? ' is-expanded' : '')}>
          {visible.length === 0 ? (
            <p className="sg-empty-note" style={{ margin: '6px 0' }}>
              No saved reports match "{historySearch}".
            </p>
          ) : (
            visible.map(function (rep) {
              const isCurrent = highlightActive && activeReport && activeReport.id === rep.id;
              const dateLabel = formatReportDate(rep.createdAt);
              const totalCount =
                (rep.matched ? rep.matched.length : 0) +
                (rep.related ? rep.related.length : 0) +
                (rep.missing ? rep.missing.length : 0);

              return (
                <div
                  key={rep.id}
                  role="button"
                  tabIndex={0}
                  className={'sg-history-item' + (isCurrent ? ' active' : '')}
                  onClick={() => openSavedReport(rep)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openSavedReport(rep);
                    }
                  }}
                >
                  <div className="sg-history-main">
                    <strong>{rep.jobTitle}</strong>
                    <span className="sg-history-meta">
                      {rep.sourceLabel}
                      {dateLabel ? ' · ' + dateLabel : ''}
                      {totalCount > 0 ? ' · ' + totalCount + ' skills' : ''}
                    </span>
                  </div>

                  <div className="sg-history-right">
                    <span className="sg-history-score">{rep.score}%</span>
                    <button
                      type="button"
                      className="sg-history-del-btn"
                      onClick={(e) => handleDeleteReport(e, rep.id)}
                      title="Delete report"
                      aria-label={'Delete report ' + rep.jobTitle}
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {!showAllReports && hiddenCount > 0 && (
          <button
            type="button"
            className="sg-history-more-link"
            onClick={() => setShowAllReports(true)}
          >
            View {hiddenCount} earlier {hiddenCount === 1 ? 'report' : 'reports'} →
          </button>
        )}
      </div>
    );
  }

  let statusText = 'Reading your resume and profile...';
  if (progress >= 80) {
    statusText = 'Finishing your match report...';
  } else if (progress >= 55) {
    statusText = 'Finding useful projects and learning steps...';
  } else if (progress >= 30) {
    statusText = 'Comparing your skills with the job requirements...';
  }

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
                <h1>Job match analysis</h1>
                <p>
                  Add a job description and choose the resume or profile you want to compare.
                </p>
              </div>
            </div>

            <div className="sg-step-pills">
              <span className="active">1. Job details</span>
              <span>2. Match report</span>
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
              <span>Target role</span>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Full-Stack Software Engineer"
              />
            </label>

            <label className="sg-field">
              <span>Job Description</span>
              <textarea
                rows={10}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description, including required and preferred skills..."
              />
            </label>

            {errorMsg && <div className="form-error">{errorMsg}</div>}

            <div className="sg-input-footer">
              <span className="sg-empty-note">
                How the score works: required skills count 2x, preferred skills 1x, and related
                skills earn half credit.
              </span>
              <button
                type="button"
                className="primary-royal-btn"
                onClick={runSkillGapAnalysis}
              >
                <Icon name="analysis" size={18} />
                <span>Check my skill match</span>
              </button>
            </div>
          </div>

          {renderHistorySection(false)}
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
          <h2>Putting your match report together...</h2>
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
  // STAGE 3: EXECUTIVE MATCH REPORT PAGE WITH THEME-AWARE COMPARISON CHARTS
  // =========================================================================
  const matchedList = activeReport && activeReport.matched ? activeReport.matched : [];
  const relatedList = activeReport && activeReport.related ? activeReport.related : [];
  const missingList = activeReport && activeReport.missing ? activeReport.missing : [];
  const recsList = activeReport && activeReport.recommendations ? activeReport.recommendations : [];
  const scoreVal = activeReport ? activeReport.score : 0;
  const totalSkills = matchedList.length + relatedList.length + missingList.length;

  // Compute real breakdown metrics strictly from report buckets (Required vs Preferred + Categories)
  function normalizeCategoryLabel(rawCat) {
    const clean = String(rawCat || '').trim().replace(/\s+/g, ' ');
    if (!clean) return 'General';
    const low = clean.toLowerCase();
    if (low === 'language' || low === 'languages' || low === 'programming language' || low === 'programming languages') {
      return 'Languages';
    }
    if (low === 'database' || low === 'databases' || low === 'db' || low === 'data store' || low === 'data stores') {
      return 'Databases';
    }
    if (low === 'framework' || low === 'frameworks' || low === 'library' || low === 'libraries' || low === 'web framework' || low === 'web frameworks') {
      return 'Frameworks';
    }
    if (low === 'frontend' || low === 'front-end' || low === 'ui' || low === 'frontend framework' || low === 'frontend frameworks') {
      return 'Frontend';
    }
    if (low === 'backend' || low === 'back-end' || low === 'api' || low === 'apis' || low === 'server') {
      return 'Backend';
    }
    if (low === 'devops' || low === 'ci/cd' || low === 'cicd' || low === 'infrastructure' || low === 'container' || low === 'containers' || low === 'containerization') {
      return 'DevOps';
    }
    if (low === 'cloud' || low === 'cloud platform' || low === 'cloud platforms') {
      return 'Cloud';
    }
    if (low === 'design' || low === 'ui/ux' || low === 'ui/ux design' || low === 'ux' || low === 'design tool' || low === 'design tools' || low === 'design system' || low === 'design systems') {
      return 'Design';
    }
    if (low === 'test' || low === 'testing' || low === 'testing tool' || low === 'testing tools' || low === 'qa' || low === 'automation') {
      return 'Testing';
    }
    if (low === 'tool' || low === 'tools' || low === 'dev tool' || low === 'dev tools' || low === 'developer tool' || low === 'developer tools' || low === 'version control') {
      return 'Tools';
    }
    if (low === 'data' || low === 'ai' || low === 'ml' || low === 'machine learning' || low === 'analytics' || low === 'data science' || low === 'data & ai') {
      return 'Data & AI';
    }
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  }

  let reqTotal = 0;
  let reqEarned = 0;
  let reqExact = 0;
  let reqRelated = 0;
  let reqMissing = 0;
  let prefTotal = 0;
  let prefEarned = 0;
  let prefExact = 0;
  let prefRelated = 0;
  const categoryStats = {};
  const categoryReqStats = {};

  function addToBuckets(list, credit, bucketStatus) {
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      const isReq = item.tier === 'Required';
      if (isReq) {
        reqTotal += 1;
        reqEarned += credit;
        if (credit === 1) reqExact += 1;
        else if (credit === 0.5) reqRelated += 1;
        else reqMissing += 1;
      } else {
        prefTotal += 1;
        prefEarned += credit;
        if (credit === 1) prefExact += 1;
        else if (credit === 0.5) prefRelated += 1;
      }

      const catName = normalizeCategoryLabel(item.category);
      if (!categoryStats[catName]) {
        categoryStats[catName] = { label: catName, total: 0, earned: 0, exact: 0, related: 0, items: [] };
      }
      categoryStats[catName].total += 1;
      categoryStats[catName].earned += credit;
      if (credit === 1) categoryStats[catName].exact += 1;
      else if (credit === 0.5) categoryStats[catName].related += 1;
      categoryStats[catName].items.push({
        name: item.name,
        tier: item.tier,
        status: bucketStatus
      });

      if (isReq) {
        if (!categoryReqStats[catName]) {
          categoryReqStats[catName] = { label: catName, total: 0, earned: 0, exact: 0, related: 0, items: [] };
        }
        categoryReqStats[catName].total += 1;
        categoryReqStats[catName].earned += credit;
        if (credit === 1) categoryReqStats[catName].exact += 1;
        else if (credit === 0.5) categoryReqStats[catName].related += 1;
        categoryReqStats[catName].items.push({
          name: item.name,
          tier: item.tier,
          status: bucketStatus
        });
      }
    }
  }

  addToBuckets(matchedList, 1, 'matched');
  addToBuckets(relatedList, 0.5, 'related');
  addToBuckets(missingList, 0, 'missing');

  const reqPct = reqTotal > 0 ? Math.round((reqEarned / reqTotal) * 100) : 0;
  const prefPct = prefTotal > 0 ? Math.round((prefEarned / prefTotal) * 100) : 0;
  const exactPct = totalSkills > 0 ? Math.round((matchedList.length / totalSkills) * 100) : 0;
  const relatedSharePct = totalSkills > 0 ? Math.round((relatedList.length / totalSkills) * 100) : 0;
  const missingSharePct = totalSkills > 0 ? Math.round((missingList.length / totalSkills) * 100) : 0;
  const coveragePct =
    totalSkills > 0
      ? Math.round(((matchedList.length + relatedList.length) / totalSkills) * 100)
      : 0;

  // Radial mini-donut gauges for the key qualification percentages
  const miniGaugeR = 31;
  const miniGaugeCirc = 2 * Math.PI * miniGaugeR;
  const radialMetrics = [];
  if (reqTotal > 0) {
    radialMetrics.push({
      id: 'required',
      label: 'Required',
      pct: reqPct,
      sub: reqExact + '/' + reqTotal + ' exact',
      extra: reqRelated > 0 ? '+' + reqRelated + ' rel.' : 'Core must-haves'
    });
  }
  if (prefTotal > 0) {
    radialMetrics.push({
      id: 'preferred',
      label: 'Preferred',
      pct: prefPct,
      sub: prefExact + '/' + prefTotal + ' exact',
      extra: prefRelated > 0 ? '+' + prefRelated + ' rel.' : 'Bonus skills'
    });
  }
  radialMetrics.push({
    id: 'direct',
    label: 'Direct Match',
    pct: exactPct,
    sub: matchedList.length + '/' + totalSkills + ' skills',
    extra: 'Total coverage ' + coveragePct + '%'
  });

  // Sort real deduplicated categories by count (and collapse any accidental singular/plural dupes)
  const catList = Object.values(categoryStats).sort((a, b) => b.total - a.total);
  const barCategories = [];
  for (let i = 0; i < catList.length && i < 6; i++) {
    const c = catList[i];
    if (c.label !== 'General' || catList.length <= 2) {
      barCategories.push({
        label: c.label,
        total: c.total,
        exactPct: Math.round((c.exact / c.total) * 100),
        relatedPct: Math.round((c.related / c.total) * 100),
        scorePct: Math.round((c.earned / c.total) * 100),
        exact: c.exact,
        related: c.related
      });
    }
  }

  // Choose scoped categories (All JD vs Required Only) and build up to 8 radar axes
  const activeCatSource =
    radarScope === 'required' && Object.keys(categoryReqStats).length >= 3
      ? categoryReqStats
      : categoryStats;
  const scopedCatList = Object.values(activeCatSource).sort((a, b) => b.total - a.total);
  const realCatAxes = [];
  for (let i = 0; i < scopedCatList.length && i < 8; i++) {
    const c = scopedCatList[i];
    if (c.label !== 'General' || scopedCatList.length >= 3) {
      const wPct = Math.round((c.earned / c.total) * 100);
      const ePct = Math.round((c.exact / c.total) * 100);
      realCatAxes.push({
        key: c.label,
        label: c.label.length > 14 ? c.label.slice(0, 13) + '…' : c.label,
        fullLabel: c.label,
        weightedPct: wPct,
        exactPct: ePct,
        pct: radarMode === 'exact' ? ePct : wPct,
        total: c.total,
        exact: c.exact,
        related: c.related,
        missing: Math.max(0, c.total - c.exact - c.related),
        detail: c.exact + '/' + c.total,
        items: c.items
      });
    }
  }

  const fallbackAxes = [
    {
      key: 'Required',
      label: 'Required',
      fullLabel: 'Required qualifications',
      weightedPct: reqTotal > 0 ? reqPct : scoreVal,
      exactPct: reqTotal > 0 ? Math.round((reqExact / reqTotal) * 100) : exactPct,
      pct:
        radarMode === 'exact'
          ? reqTotal > 0
            ? Math.round((reqExact / reqTotal) * 100)
            : exactPct
          : reqTotal > 0
          ? reqPct
          : scoreVal,
      total: reqTotal,
      exact: reqExact,
      related: reqRelated,
      missing: reqMissing,
      detail: reqExact + '/' + reqTotal,
      items: matchedList.concat(relatedList, missingList).filter((s) => s.tier === 'Required').map((s) => ({
        name: s.name,
        tier: s.tier,
        status: matchedList.indexOf(s) !== -1 ? 'matched' : relatedList.indexOf(s) !== -1 ? 'related' : 'missing'
      }))
    },
    {
      key: 'Preferred',
      label: 'Preferred',
      fullLabel: 'Preferred qualifications',
      weightedPct: prefTotal > 0 ? prefPct : scoreVal,
      exactPct: prefTotal > 0 ? Math.round((prefExact / prefTotal) * 100) : exactPct,
      pct:
        radarMode === 'exact'
          ? prefTotal > 0
            ? Math.round((prefExact / prefTotal) * 100)
            : exactPct
          : prefTotal > 0
          ? prefPct
          : scoreVal,
      total: prefTotal,
      exact: prefExact,
      related: prefRelated,
      missing: Math.max(0, prefTotal - prefExact - prefRelated),
      detail: prefExact + '/' + prefTotal,
      items: matchedList.concat(relatedList, missingList).filter((s) => s.tier !== 'Required').map((s) => ({
        name: s.name,
        tier: s.tier,
        status: matchedList.indexOf(s) !== -1 ? 'matched' : relatedList.indexOf(s) !== -1 ? 'related' : 'missing'
      }))
    },
    {
      key: 'Exact Match',
      label: 'Exact Match',
      fullLabel: 'Direct exact matches',
      weightedPct: exactPct,
      exactPct: exactPct,
      pct: exactPct,
      total: totalSkills,
      exact: matchedList.length,
      related: 0,
      missing: totalSkills - matchedList.length,
      detail: matchedList.length + '/' + totalSkills,
      items: matchedList.map((s) => ({ name: s.name, tier: s.tier, status: 'matched' }))
    },
    {
      key: 'Coverage',
      label: 'Coverage',
      fullLabel: 'Total skill coverage',
      weightedPct: coveragePct,
      exactPct: exactPct,
      pct: radarMode === 'exact' ? exactPct : coveragePct,
      total: totalSkills,
      exact: matchedList.length,
      related: relatedList.length,
      missing: missingList.length,
      detail: matchedList.length + relatedList.length + '/' + totalSkills,
      items: matchedList.map((s) => ({ name: s.name, tier: s.tier, status: 'matched' })).concat(
        relatedList.map((s) => ({ name: s.name, tier: s.tier, status: 'related' }))
      )
    },
    {
      key: 'Overall Fit',
      label: 'Overall Fit',
      fullLabel: 'Weighted overall score',
      weightedPct: scoreVal,
      exactPct: exactPct,
      pct: radarMode === 'exact' ? exactPct : scoreVal,
      total: totalSkills,
      exact: matchedList.length,
      related: relatedList.length,
      missing: missingList.length,
      detail: scoreVal + '%',
      items: []
    }
  ];

  const radarAxes = realCatAxes.length >= 3 ? realCatAxes : fallbackAxes;

  // Default Inspector to the lowest-scoring area so the panel is immediately insightful
  let weakestAxis = radarAxes[0];
  for (let i = 1; i < radarAxes.length; i++) {
    if (radarAxes[i].pct < weakestAxis.pct) {
      weakestAxis = radarAxes[i];
    }
  }
  let activeAxis = weakestAxis;
  if (selectedAxisKey) {
    for (let i = 0; i < radarAxes.length; i++) {
      if (radarAxes[i].key === selectedAxisKey) {
        activeAxis = radarAxes[i];
        break;
      }
    }
  }

  const radarW = 436;
  const radarH = 352;
  const radarCx = radarW / 2;
  const radarCy = radarH / 2 + 2;
  const radarR = 112;
  const radarRingPcts = [0.25, 0.5, 0.75, 1];

  function getRadarPoint(index, total, fraction) {
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
    return {
      x: radarCx + Math.cos(angle) * radarR * fraction,
      y: radarCy + Math.sin(angle) * radarR * fraction,
      angle: angle
    };
  }

  const targetPolyPoints = [];
  const weightedPolyPoints = [];
  const exactPolyPoints = [];
  for (let i = 0; i < radarAxes.length; i++) {
    const tp = getRadarPoint(i, radarAxes.length, 1);
    const wp = getRadarPoint(i, radarAxes.length, Math.max(0.05, radarAxes[i].weightedPct / 100));
    const ep = getRadarPoint(i, radarAxes.length, Math.max(0.05, radarAxes[i].exactPct / 100));
    targetPolyPoints.push(tp.x.toFixed(1) + ',' + tp.y.toFixed(1));
    weightedPolyPoints.push(wp.x.toFixed(1) + ',' + wp.y.toFixed(1));
    exactPolyPoints.push(ep.x.toFixed(1) + ',' + ep.y.toFixed(1));
  }
  const activePolyPoints = radarMode === 'exact' ? exactPolyPoints : weightedPolyPoints;
  const canFilterRequired = Object.keys(categoryReqStats).length >= 3;

  // Verdict wording
  let verdictLabel = 'Early Match';
  if (scoreVal >= 80) {
    verdictLabel = 'Strong Fit';
  } else if (scoreVal >= 60) {
    verdictLabel = 'Competitive Fit';
  } else if (scoreVal >= 40) {
    verdictLabel = 'Developing Fit';
  }

  // Sort recommendations High -> Medium -> Low priority
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const sortedRecs = recsList.slice().sort((a, b) => {
    const pa = priorityOrder[a.priority] !== undefined ? priorityOrder[a.priority] : a.tier === 'Required' ? 0 : 1;
    const pb = priorityOrder[b.priority] !== undefined ? priorityOrder[b.priority] : b.tier === 'Required' ? 0 : 1;
    return pa - pb;
  });

  const exactShare = totalSkills > 0 ? (matchedList.length / totalSkills) * 100 : 0;
  const relatedShare = totalSkills > 0 ? (relatedList.length / totalSkills) * 100 : 0;
  const missingShare = totalSkills > 0 ? (missingList.length / totalSkills) * 100 : 0;

  const ringCircumference = 2 * Math.PI * 54;
  const ringOffset = ringCircumference - (scoreVal / 100) * ringCircumference;
  const analyzedDate = activeReport ? formatReportDate(activeReport.createdAt) : '';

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
            <span className="done">1. Job details</span>
            <span className="active">2. Match report</span>
          </div>
        </div>

        {activeReport ? (
          <div className="sg-results-col">
            {/* Executive Summary Header */}
            <div className="sg-exec-card">
              <div className="sg-exec-copy">
                <div className="sg-exec-badges">
                  <span className="sg-verdict-pill">{verdictLabel}</span>
                  {analyzedDate && <span className="sg-date-pill">{analyzedDate}</span>}
                </div>
                <h2>{activeReport.jobTitle}</h2>
                <p className="sg-exec-source">
                  Compared with: <strong>{activeReport.sourceLabel}</strong>
                </p>
                <p className="sg-exec-summary">
                  You directly meet <strong>{reqExact} of {reqTotal}</strong> required
                  qualifications and <strong>{prefExact} of {prefTotal}</strong> preferred skills
                  {relatedList.length > 0
                    ? ', with ' + relatedList.length + ' related skills earning half credit.'
                    : '.'}
                </p>
              </div>

              <div className="sg-ring-wrap sg-exec-ring">
                <svg width="136" height="136" viewBox="0 0 136 136">
                  <circle
                    cx="68"
                    cy="68"
                    r="54"
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.2)"
                    strokeWidth="12"
                  />
                  <circle
                    cx="68"
                    cy="68"
                    r="54"
                    fill="none"
                    stroke="var(--hero-accent)"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    transform="rotate(-90 68 68)"
                    style={{ transition: 'stroke-dashoffset 0.75s cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />
                </svg>
                <div className="sg-ring-value sg-exec-ring-value">
                  <span>{scoreVal}%</span>
                  <small>Match</small>
                </div>
              </div>
            </div>

            {/* 4-Tile KPI Strip */}
            <div className="sg-kpi-grid">
              <div className="sg-kpi-card">
                <span className="sg-kpi-label">Exact matches</span>
                <strong className="sg-kpi-num">{matchedList.length}</strong>
                <span className="sg-kpi-sub">{exactPct}% of listed skills</span>
              </div>
              <div className="sg-kpi-card">
                <span className="sg-kpi-label">Related skills</span>
                <strong className="sg-kpi-num">{relatedList.length}</strong>
                <span className="sg-kpi-sub">Half credit toward score</span>
              </div>
              <div className="sg-kpi-card">
                <span className="sg-kpi-label">Skills to build</span>
                <strong className="sg-kpi-num">{missingList.length}</strong>
                <span className="sg-kpi-sub">
                  {reqMissing > 0 ? reqMissing + ' required gap' + (reqMissing === 1 ? '' : 's') : 'All required covered'}
                </span>
              </div>
              <div className="sg-kpi-card">
                <span className="sg-kpi-label">Total assessed</span>
                <strong className="sg-kpi-num">{totalSkills}</strong>
                <span className="sg-kpi-sub">
                  {reqTotal} required · {prefTotal} preferred
                </span>
              </div>
            </div>

            {/* 2-Column Theme-Colored Comparison Graphs */}
            <div className="sg-charts-grid">
              {/* Chart A: Radial Percentage Gauges + Stacked Category Breakdown */}
              <div className="sg-chart-card">
                <div className="sg-chart-head">
                  <div>
                    <h3>Skills &amp; qualification breakdown</h3>
                    <p>Job requirement alignment shown as ring gauges and skill-area bars.</p>
                  </div>
                </div>

                {/* Mini Radial Ring Gauges */}
                <div className="sg-gauges-row">
                  {radialMetrics.map(function (gm) {
                    const gOffset = miniGaugeCirc - (gm.pct / 100) * miniGaugeCirc;
                    return (
                      <div key={gm.id} className="sg-gauge-tile">
                        <div className="sg-gauge-ring-wrap">
                          <svg width="76" height="76" viewBox="0 0 76 76">
                            <circle
                              cx="38"
                              cy="38"
                              r={miniGaugeR}
                              fill="none"
                              stroke="var(--theme-ring-track)"
                              strokeWidth="7"
                            />
                            <circle
                              cx="38"
                              cy="38"
                              r={miniGaugeR}
                              fill="none"
                              stroke={gm.id === 'preferred' ? 'var(--royal-bright)' : 'var(--royal-mid)'}
                              strokeWidth="7"
                              strokeLinecap="round"
                              strokeDasharray={miniGaugeCirc}
                              strokeDashoffset={gOffset}
                              transform="rotate(-90 38 38)"
                              style={{ transition: 'stroke-dashoffset 0.65s cubic-bezier(0.22, 1, 0.36, 1)' }}
                            />
                          </svg>
                          <span className="sg-gauge-pct">{gm.pct}%</span>
                        </div>
                        <strong className="sg-gauge-label">{gm.label}</strong>
                        <span className="sg-gauge-sub">{gm.sub}</span>
                        <span className="sg-gauge-extra">{gm.extra}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Single Stacked Bar per Skill Area (Exact + Related vs Remaining) */}
                {barCategories.length > 0 && (
                  <div className="sg-area-bars">
                    {barCategories.map(function (cat) {
                      return (
                        <div key={cat.label} className="sg-area-row">
                          <div className="sg-bar-meta">
                            <strong>{cat.label}</strong>
                            <span>
                              {cat.exact} exact
                              {cat.related > 0 ? ' · ' + cat.related + ' related' : ''} · {cat.total} total · <b>{cat.scorePct}%</b>
                            </span>
                          </div>
                          <div className="sg-area-track" title={cat.label + ': ' + cat.scorePct + '% match'}>
                            {cat.exactPct > 0 && (
                              <div className="sg-area-seg exact" style={{ width: cat.exactPct + '%' }} />
                            )}
                            {cat.relatedPct > 0 && (
                              <div className="sg-area-seg related" style={{ width: cat.relatedPct + '%' }} />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Stacked Composition Summary */}
                <div className="sg-composition">
                  <div className="sg-composition-bar" role="img" aria-label="Skill match composition">
                    {exactShare > 0 && (
                      <div
                        className="sg-comp-seg exact"
                        style={{ width: exactShare + '%' }}
                        title={'Exact: ' + matchedList.length}
                      />
                    )}
                    {relatedShare > 0 && (
                      <div
                        className="sg-comp-seg related"
                        style={{ width: relatedShare + '%' }}
                        title={'Related: ' + relatedList.length}
                      />
                    )}
                    {missingShare > 0 && (
                      <div
                        className="sg-comp-seg missing"
                        style={{ width: missingShare + '%' }}
                        title={'To build: ' + missingList.length}
                      />
                    )}
                  </div>
                  <div className="sg-composition-legend">
                    <span><i className="sg-comp-dot exact" /> Exact ({matchedList.length} · {exactPct}%)</span>
                    <span><i className="sg-comp-dot related" /> Related ({relatedList.length} · {relatedSharePct}%)</span>
                    <span><i className="sg-comp-dot missing" /> To build ({missingList.length} · {missingSharePct}%)</span>
                  </div>
                </div>
              </div>

              {/* Chart B: Flagship Interactive SVG Radar Comparison Graph */}
              <div className="sg-chart-card sg-radar-card">
                <div className="sg-radar-top">
                  <div>
                    <h3>Qualification profile radar</h3>
                    <p>
                      {realCatAxes.length >= 3
                        ? 'Click or hover any skill area to inspect exact matches and gaps.'
                        : 'Click or hover any dimension to inspect your match breakdown.'}
                    </p>
                  </div>

                  <div className="sg-radar-controls">
                    <div className="sg-seg-toggle" role="group" aria-label="Radar scoring mode">
                      <button
                        type="button"
                        className={radarMode === 'weighted' ? 'active' : ''}
                        onClick={() => setRadarMode('weighted')}
                      >
                        Weighted
                      </button>
                      <button
                        type="button"
                        className={radarMode === 'exact' ? 'active' : ''}
                        onClick={() => setRadarMode('exact')}
                      >
                        Exact only
                      </button>
                    </div>
                    {canFilterRequired && (
                      <div className="sg-seg-toggle" role="group" aria-label="Skill tier scope">
                        <button
                          type="button"
                          className={radarScope === 'all' ? 'active' : ''}
                          onClick={() => {
                            setRadarScope('all');
                            setSelectedAxisKey(null);
                          }}
                        >
                          All
                        </button>
                        <button
                          type="button"
                          className={radarScope === 'required' ? 'active' : ''}
                          onClick={() => {
                            setRadarScope('required');
                            setSelectedAxisKey(null);
                          }}
                        >
                          Required
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="sg-radar-wrap">
                  <svg
                    viewBox={'0 0 ' + radarW + ' ' + radarH}
                    className="sg-radar-svg"
                    role="img"
                    aria-label="Interactive qualification comparison radar chart"
                  >
                    <defs>
                      <radialGradient id="sgRadarFillGrad" cx="50%" cy="50%" r="55%">
                        <stop offset="0%" stopColor="var(--royal-bright)" stopOpacity="0.18" />
                        <stop offset="100%" stopColor="var(--royal-mid)" stopOpacity="0.42" />
                      </radialGradient>
                      <filter id="sgRadarGlow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow
                          dx="0"
                          dy="4"
                          stdDeviation="6"
                          floodColor="var(--royal-mid)"
                          floodOpacity="0.22"
                        />
                      </filter>
                    </defs>

                    {/* Concentric alternating subtle bands + grid rings */}
                    {radarRingPcts.slice().reverse().map(function (frac, rIdx) {
                      const ringPts = [];
                      for (let i = 0; i < radarAxes.length; i++) {
                        const pt = getRadarPoint(i, radarAxes.length, frac);
                        ringPts.push(pt.x.toFixed(1) + ',' + pt.y.toFixed(1));
                      }
                      const isOuter = frac === 1;
                      const isAlt = rIdx % 2 === 0;
                      return (
                        <polygon
                          key={frac}
                          points={ringPts.join(' ')}
                          fill={isAlt ? 'var(--theme-soft)' : 'var(--white)'}
                          fillOpacity={isAlt ? '0.52' : '0.45'}
                          stroke={isOuter ? 'var(--theme-border-strong)' : 'var(--theme-border)'}
                          strokeWidth={isOuter ? '1.35' : '1'}
                          strokeDasharray={isOuter ? '5 4' : undefined}
                          className="sg-radar-ring"
                        />
                      );
                    })}

                    {/* Radial spokes */}
                    {radarAxes.map(function (axis, idx) {
                      const outer = getRadarPoint(idx, radarAxes.length, 1);
                      const isActive = activeAxis && activeAxis.key === axis.key;
                      return (
                        <line
                          key={'spoke-' + axis.key}
                          x1={radarCx}
                          y1={radarCy}
                          x2={outer.x}
                          y2={outer.y}
                          stroke={isActive ? 'var(--royal-mid)' : 'var(--theme-border)'}
                          strokeWidth={isActive ? '1.7' : '1'}
                          strokeDasharray={isActive ? '3 3' : undefined}
                          opacity={isActive ? '0.85' : '0.7'}
                        />
                      );
                    })}

                    {/* Scale labels along top spoke */}
                    {[0.25, 0.5, 0.75].map(function (frac) {
                      const y = radarCy - radarR * frac;
                      return (
                        <text
                          key={'tick-' + frac}
                          x={radarCx + 6}
                          y={y + 3}
                          className="sg-radar-tick"
                        >
                          {Math.round(frac * 100)}
                        </text>
                      );
                    })}

                    {/* In Weighted mode, draw subtle inner dashed line for Exact-only so users see half-credit lift */}
                    {radarMode === 'weighted' && (
                      <polygon
                        points={exactPolyPoints.join(' ')}
                        fill="none"
                        stroke="var(--royal-bright)"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                        opacity="0.58"
                        className="sg-radar-poly"
                      />
                    )}

                    {/* Main filled profile polygon */}
                    <polygon
                      points={activePolyPoints.join(' ')}
                      fill="url(#sgRadarFillGrad)"
                      stroke="var(--royal-mid)"
                      strokeWidth="2.6"
                      strokeLinejoin="round"
                      filter="url(#sgRadarGlow)"
                      className="sg-radar-poly"
                    />

                    {/* Interactive vertices & generous non-overlapping labels */}
                    {radarAxes.map(function (axis, idx) {
                      const up = getRadarPoint(idx, radarAxes.length, Math.max(0.05, axis.pct / 100));
                      const outer = getRadarPoint(idx, radarAxes.length, 1);
                      const cosA = Math.cos(outer.angle);
                      const sinA = Math.sin(outer.angle);
                      const labelX = radarCx + cosA * (radarR + 28);
                      let labelY = radarCy + sinA * (radarR + 24);
                      if (sinA < -0.82) labelY -= 12;
                      if (sinA > 0.82) labelY += 8;

                      const anchor =
                        Math.abs(cosA) < 0.22 ? 'middle' : cosA > 0 ? 'start' : 'end';
                      const isActive = activeAxis && activeAxis.key === axis.key;

                      return (
                        <g
                          key={axis.key}
                          className={'sg-radar-axis-node' + (isActive ? ' is-active' : '')}
                          onMouseEnter={() => setSelectedAxisKey(axis.key)}
                          onClick={() => setSelectedAxisKey(axis.key)}
                          style={{ cursor: 'pointer' }}
                        >
                          {/* Invisible wide hit area for smooth hovering */}
                          <circle cx={up.x} cy={up.y} r="16" fill="transparent" />
                          <circle cx={labelX} cy={labelY} r="24" fill="transparent" />

                          {isActive && (
                            <circle
                              cx={up.x}
                              cy={up.y}
                              r="11"
                              fill="var(--royal-bright)"
                              fillOpacity="0.18"
                            />
                          )}

                          <circle
                            cx={up.x}
                            cy={up.y}
                            r={isActive ? '6' : '4.5'}
                            fill="var(--hero-accent)"
                            stroke="var(--royal-mid)"
                            strokeWidth={isActive ? '2.8' : '2.2'}
                            className="sg-radar-dot"
                          />

                          <text
                            x={labelX}
                            y={labelY - 5}
                            textAnchor={anchor}
                            dominantBaseline="middle"
                            className={'sg-radar-label' + (isActive ? ' is-active' : '')}
                          >
                            {axis.label}
                          </text>
                          <text
                            x={labelX}
                            y={labelY + 11}
                            textAnchor={anchor}
                            dominantBaseline="middle"
                            className="sg-radar-pct"
                          >
                            {axis.pct}% · {axis.detail}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Compact Legend */}
                <div className="sg-radar-footer">
                  <span className="sg-legend-item">
                    <i className="sg-legend-dot dashed" /> Target (100%)
                  </span>
                  <span className="sg-legend-item">
                    <i className="sg-legend-dot user" />
                    {radarMode === 'weighted' ? 'Weighted match' : 'Exact match'}
                  </span>
                  {radarMode === 'weighted' && (
                    <span className="sg-legend-item">
                      <i className="sg-legend-dot exact-line" /> Exact only
                    </span>
                  )}
                </div>

                {/* Live Interactive Axis Inspector Panel */}
                {activeAxis && (
                  <div className="sg-radar-inspector">
                    <div className="sg-inspector-head">
                      <div>
                        <strong>{activeAxis.fullLabel}</strong>
                        <span>
                          {activeAxis.exact} exact
                          {activeAxis.related > 0 ? ' · ' + activeAxis.related + ' related' : ''}
                          {activeAxis.missing > 0 ? ' · ' + activeAxis.missing + ' missing' : ''}
                        </span>
                      </div>
                      <div className="sg-inspector-scores">
                        <span className="sg-insp-badge main">{activeAxis.weightedPct}% weighted</span>
                        {activeAxis.exactPct !== activeAxis.weightedPct && (
                          <span className="sg-insp-badge sub">{activeAxis.exactPct}% exact</span>
                        )}
                      </div>
                    </div>

                    {activeAxis.items && activeAxis.items.length > 0 && (
                      <div className="sg-inspector-chips">
                        {activeAxis.items.map(function (sk) {
                          return (
                            <span key={sk.name} className={'sg-insp-chip ' + sk.status}>
                              {sk.name}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* 3-Column Skill Breakdown Matrix */}
            <div className="sg-matrix-grid">
              <div className="sg-matrix-card matched">
                <div className="sg-matrix-head">
                  <h4>Exact matches</h4>
                  <span className="sg-matrix-count">{matchedList.length}</span>
                </div>
                {matchedList.length === 0 ? (
                  <span className="sg-empty-note">Nothing to show yet</span>
                ) : (
                  <ul className="sg-matrix-list">
                    {matchedList.map(function (s) {
                      return (
                        <li key={s.name}>
                          <div className="sg-matrix-row-top">
                            <strong>{s.name}</strong>
                            <span className={'sg-tier-tag ' + (s.tier === 'Required' ? 'req' : 'pref')}>
                              {s.tier}
                            </span>
                          </div>
                          {s.evidence && <p>{s.evidence}</p>}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="sg-matrix-card related">
                <div className="sg-matrix-head">
                  <h4>Related skills (half credit)</h4>
                  <span className="sg-matrix-count">{relatedList.length}</span>
                </div>
                {relatedList.length === 0 ? (
                  <span className="sg-empty-note">No related skills found</span>
                ) : (
                  <ul className="sg-matrix-list">
                    {relatedList.map(function (s) {
                      return (
                        <li key={s.name}>
                          <div className="sg-matrix-row-top">
                            <strong>{s.name}</strong>
                            <span className={'sg-tier-tag ' + (s.tier === 'Required' ? 'req' : 'pref')}>
                              {s.tier}
                            </span>
                          </div>
                          {s.evidence && <p>{s.evidence}</p>}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="sg-matrix-card missing">
                <div className="sg-matrix-head">
                  <h4>Skills to work on</h4>
                  <span className="sg-matrix-count">{missingList.length}</span>
                </div>
                {missingList.length === 0 ? (
                  <span className="sg-empty-note">No gaps found. Looking good!</span>
                ) : (
                  <ul className="sg-matrix-list">
                    {missingList.map(function (s) {
                      return (
                        <li key={s.name}>
                          <div className="sg-matrix-row-top">
                            <strong>{s.name}</strong>
                            <span className={'sg-tier-tag ' + (s.tier === 'Required' ? 'req' : 'pref')}>
                              {s.tier}
                            </span>
                          </div>
                          {s.category && s.category !== 'General' && (
                            <p>Area: {s.category}</p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>

            {/* Prioritized Learning Roadmap */}
            {sortedRecs.length > 0 && (
              <div className="sg-tips-card">
                <div className="sg-section-row">
                  <div>
                    <h3>Projects and topics worth exploring</h3>
                    <p className="sg-empty-note" style={{ margin: '2px 0 0' }}>
                      Ordered from highest impact gaps to bonus skills.
                    </p>
                  </div>
                  <span className="sg-count-badge">{sortedRecs.length} steps</span>
                </div>

                <div className="sg-tips-grid">
                  {sortedRecs.map(function (rec, idx) {
                    const pLevel =
                      rec.priority === 'high' || rec.tier === 'Required'
                        ? 'high'
                        : rec.priority === 'low'
                        ? 'low'
                        : 'medium';
                    const pLabel =
                      pLevel === 'high'
                        ? 'High priority'
                        : pLevel === 'medium'
                        ? 'Recommended'
                        : 'Polish';

                    return (
                      <div key={rec.skill + '-' + idx} className="sg-tip-row">
                        <div className="sg-tip-head">
                          <div className="sg-tip-title-wrap">
                            <span className="sg-tip-num">{idx + 1}</span>
                            <strong>{rec.skill}</strong>
                          </div>
                          <span className={'sg-prio-pill ' + pLevel}>{pLabel}</span>
                        </div>
                        <p>{rec.project}</p>
                        {rec.resource && <div className="sg-tip-res">{rec.resource}</div>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {renderHistorySection(true)}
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
