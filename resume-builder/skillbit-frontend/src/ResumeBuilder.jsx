import React, { useEffect, useRef, useState } from 'react';
import api, { isLiveBackendEnabled } from './api.js';
import {
  RESUME_ACCENT_SWATCHES,
  RESUME_FONTS,
  RESUME_TEMPLATES,
  TARGET_COMPANIES,
  buildResumeHtmlFromProfile
} from './data.js';
import { Icon, ThickSlider } from './ui.jsx';

export default function ResumeBuilder({
  resumes,
  setResumes,
  profile,
  defaultPaperSize
}) {
  // 'dashboard' | 'wizard' | 'generating' | 'editor'
  const [stage, setStage] = useState('dashboard');

  // Dashboard controls
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('modified'); // 'modified' | 'created' | 'alpha'
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [openMenuId, setOpenMenuId] = useState(null);
  const [previewResume, setPreviewResume] = useState(null);
  const [showAllTemplates, setShowAllTemplates] = useState(false);

  // AI Creation Wizard state
  const [wizardStep, setWizardStep] = useState(1); // 1: Role & Context, 2: Styling
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [contextSource, setContextSource] = useState('profile'); // 'profile' | 'upload' | 'paste'
  const [wizardUploadFile, setWizardUploadFile] = useState(null);
  const [pastedContext, setPastedContext] = useState('');
  const [companyDropdown, setCompanyDropdown] = useState('Google');
  const [customCompany, setCustomCompany] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState('software-it');
  const [selectedAccent, setSelectedAccent] = useState('#181A1F');
  const [selectedFont, setSelectedFont] = useState("'Plus Jakarta Sans', sans-serif");
  const [genProgress, setGenProgress] = useState(0);
  const [genError, setGenError] = useState('');
  const [dashboardError, setDashboardError] = useState('');

  // Editor state
  const [activeResumeId, setActiveResumeId] = useState(null);
  const [editorTitle, setEditorTitle] = useState('');
  const [editorSettings, setEditorSettings] = useState({
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    fontSize: 13,
    lineHeight: 1.5,
    marginX: 44,
    marginY: 40,
    paragraphSpacing: 8,
    accentColor: '#181A1F',
    paperSize: defaultPaperSize || 'Letter'
  });
  const [saveToast, setSaveToast] = useState('');
  const [readOnlyPreview, setReadOnlyPreview] = useState(false);

  const canvasRef = useRef(null);
  const uploadInputRef = useRef(null);
  const wizardFileInputRef = useRef(null);

  // Close 3-dot card menu when clicking elsewhere
  useEffect(() => {
    function handleOutside() {
      setOpenMenuId(null);
    }
    window.addEventListener('click', handleOutside);
    return () => window.removeEventListener('click', handleOutside);
  }, []);

  // Populate live contentEditable canvas when opening editor
  useEffect(() => {
    if (stage === 'editor' && canvasRef.current && activeResumeId) {
      let found = null;
      for (let i = 0; i < resumes.length; i++) {
        if (resumes[i].id === activeResumeId) {
          found = resumes[i];
          break;
        }
      }
      if (found) {
        canvasRef.current.innerHTML = found.html;
      }
    }
  }, [stage, activeResumeId]);

  function openNewWizard(presetTemplateId) {
    const tplId = presetTemplateId || 'software-it';
    let tpl = RESUME_TEMPLATES[0];
    for (let i = 0; i < RESUME_TEMPLATES.length; i++) {
      if (RESUME_TEMPLATES[i].id === tplId) {
        tpl = RESUME_TEMPLATES[i];
        break;
      }
    }
    setWizardStep(1);
    setJobTitle(tpl.category === 'Entry-Level' ? 'Software Engineer' : tpl.name + ' Specialist');
    setJobDescription('');
    setContextSource('profile');
    setWizardUploadFile(null);
    setPastedContext('');
    setCompanyDropdown('Google');
    setCustomCompany('');
    setSelectedTemplateId(tpl.id);
    setSelectedAccent(tpl.defaultAccent);
    setSelectedFont(RESUME_FONTS[0].value);
    setGenError('');
    setStage('wizard');
  }

  function openEditorForResume(resume, viewOnly) {
    setActiveResumeId(resume.id);
    setEditorTitle(resume.title);
    setEditorSettings({
      fontFamily: resume.settings.fontFamily || "'Plus Jakarta Sans', sans-serif",
      fontSize: resume.settings.fontSize || 13,
      lineHeight: resume.settings.lineHeight || 1.5,
      marginX: resume.settings.marginX || 44,
      marginY: resume.settings.marginY || 40,
      paragraphSpacing: resume.settings.paragraphSpacing || 8,
      accentColor: resume.settings.accentColor || '#181A1F',
      paperSize: resume.settings.paperSize || defaultPaperSize || 'Letter'
    });
    setReadOnlyPreview(Boolean(viewOnly));
    setStage('editor');
  }

  async function handleStartGeneration() {
    setGenError('');
    if (contextSource === 'upload' && !wizardUploadFile) {
      setGenError('Please upload a resume file (.pdf, .docx, or .txt) first.');
      setWizardStep(1);
      return;
    }

    setStage('generating');
    setGenProgress(15);

    const targetCompany =
      companyDropdown === 'Other' ? customCompany.trim() : companyDropdown;

    if (isLiveBackendEnabled()) {
      const progressTimer = setInterval(() => {
        setGenProgress((prev) => (prev < 86 ? prev + 9 : prev));
      }, 650);

      try {
        let res;
        if (contextSource === 'upload' && wizardUploadFile) {
          const formData = new FormData();
          formData.append('file', wizardUploadFile);
          formData.append('jobTitle', jobTitle.trim() || profile.headline || 'Software Engineer');
          formData.append('jobDescription', jobDescription);
          formData.append('company', targetCompany || 'General');
          formData.append('templateId', selectedTemplateId);
          formData.append('accentColor', selectedAccent);
          formData.append('fontFamily', selectedFont);
          res = await api.post('/resumes/generate-from-file', formData);
        } else {
          res = await api.post('/resumes/generate', {
            jobTitle: jobTitle.trim() || profile.headline || 'Software Engineer',
            jobDescription: jobDescription,
            company: targetCompany || 'General',
            contextSource: contextSource,
            pastedContext: contextSource === 'paste' ? pastedContext : '',
            templateId: selectedTemplateId,
            accentColor: selectedAccent,
            fontFamily: selectedFont
          });
        }
        clearInterval(progressTimer);
        setGenProgress(100);
        const created = res.data;
        setResumes([created, ...resumes]);
        openEditorForResume(created, false);
      } catch (err) {
        clearInterval(progressTimer);
        const detail = err.response && err.response.data && err.response.data.detail;
        setGenError(detail || 'AI resume generation failed. Check backend logs and try again.');
        setWizardStep(2);
        setStage('wizard');
      }
      return;
    }

    const timer1 = setTimeout(() => setGenProgress(52), 450);
    const timer2 = setTimeout(() => setGenProgress(86), 950);
    const timer3 = setTimeout(() => {
      setGenProgress(100);

      const html = buildResumeHtmlFromProfile(profile, {
        jobTitle: jobTitle.trim() || profile.headline,
        company: targetCompany,
        jobDescription: jobDescription,
        pastedContext: contextSource === 'paste' ? pastedContext : '',
        accentColor: selectedAccent
      });

      const nowIso = new Date().toISOString();
      const newResume = {
        id: 'res-' + Date.now(),
        title:
          (jobTitle.trim() || 'Untitled Resume') +
          (targetCompany ? ' — ' + targetCompany : ''),
        role: jobTitle.trim() || 'General',
        company: targetCompany || 'General',
        templateId: selectedTemplateId,
        createdAt: nowIso,
        updatedAt: nowIso,
        settings: {
          fontFamily: selectedFont,
          fontSize: 13,
          lineHeight: 1.5,
          marginX: 44,
          marginY: 40,
          paragraphSpacing: 8,
          accentColor: selectedAccent,
          paperSize: defaultPaperSize || 'Letter'
        },
        html: html
      };

      setResumes([newResume, ...resumes]);
      openEditorForResume(newResume, false);
    }, 1450);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }

  async function handleDeleteResume(id) {
    setDashboardError('');
    if (isLiveBackendEnabled()) {
      try {
        await api.delete('/resumes/' + encodeURIComponent(id));
      } catch (err) {
        const detail = err.response && err.response.data && err.response.data.detail;
        setDashboardError(detail || 'Failed to delete resume.');
        setOpenMenuId(null);
        return;
      }
    }
    const next = [];
    for (let i = 0; i < resumes.length; i++) {
      if (resumes[i].id !== id) {
        next.push(resumes[i]);
      }
    }
    setResumes(next);
    setOpenMenuId(null);
  }

  async function handleUploadResumeFile(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setDashboardError('');

    if (isLiveBackendEnabled()) {
      const formData = new FormData();
      formData.append('file', file);
      try {
        const res = await api.post('/resumes/upload', formData);
        const uploaded = res.data;
        setResumes([uploaded, ...resumes]);
        openEditorForResume(uploaded, false);
      } catch (err) {
        const detail = err.response && err.response.data && err.response.data.detail;
        setDashboardError(detail || 'Failed to upload resume file.');
      } finally {
        e.target.value = '';
      }
      return;
    }

    const cleanName = file.name.replace(/\.[^/.]+$/, '');
    const reader = new FileReader();

    reader.onload = function () {
      const rawText = typeof reader.result === 'string' ? reader.result : '';
      const safeText = rawText
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .slice(0, 4000);

      const importedHtml =
        safeText.trim().length > 20 && file.name.toLowerCase().endsWith('.txt')
          ? '<div class="res-header"><h1>' +
            cleanName +
            '</h1><div class="res-headline">Imported Document</div></div><div class="res-section"><h2>CONTENT</h2><p style="white-space:pre-wrap">' +
            safeText +
            '</p></div>'
          : buildResumeHtmlFromProfile(profile, {
              jobTitle: cleanName,
              company: 'Imported',
              accentColor: '#181A1F'
            });

      const nowIso = new Date().toISOString();
      const uploaded = {
        id: 'res-' + Date.now(),
        title: cleanName,
        role: 'Imported Resume',
        company: 'Uploaded File',
        templateId: 'software-it',
        createdAt: nowIso,
        updatedAt: nowIso,
        settings: {
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: 13,
          lineHeight: 1.5,
          marginX: 44,
          marginY: 40,
          paragraphSpacing: 8,
          accentColor: '#181A1F',
          paperSize: defaultPaperSize || 'Letter'
        },
        html: importedHtml
      };

      setResumes([uploaded, ...resumes]);
      openEditorForResume(uploaded, false);
    };

    if (file.name.toLowerCase().endsWith('.txt')) {
      reader.readAsText(file);
    } else {
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  }

  function updateSetting(key, value) {
    const nextSettings = { ...editorSettings, [key]: value };
    setEditorSettings(nextSettings);

    // Sync accent color onto live subheadings immediately
    if (key === 'accentColor' && canvasRef.current) {
      const headings = canvasRef.current.querySelectorAll('h2');
      for (let i = 0; i < headings.length; i++) {
        headings[i].style.color = value;
        headings[i].style.borderBottomColor = value;
      }
    }
  }

  function runFormatCommand(command, value) {
    if (!canvasRef.current || readOnlyPreview) return;
    canvasRef.current.focus();
    document.execCommand(command, false, value || null);
  }

  async function handleSaveCurrentResume() {
    if (!activeResumeId) return false;
    const latestHtml = canvasRef.current ? canvasRef.current.innerHTML : '';
    let activeItem = null;
    for (let i = 0; i < resumes.length; i++) {
      if (resumes[i].id === activeResumeId) {
        activeItem = resumes[i];
        break;
      }
    }
    if (!activeItem) return false;

    if (isLiveBackendEnabled()) {
      try {
        const res = await api.put('/resumes/' + encodeURIComponent(activeResumeId), {
          title: editorTitle.trim() || activeItem.title,
          role: activeItem.role,
          company: activeItem.company,
          templateId: activeItem.templateId,
          html: latestHtml,
          settings: editorSettings
        });
        const saved = res.data;
        const updatedList = [];
        for (let i = 0; i < resumes.length; i++) {
          updatedList.push(resumes[i].id === activeResumeId ? saved : resumes[i]);
        }
        setResumes(updatedList);
        setSaveToast('Saved just now');
        setTimeout(() => setSaveToast(''), 2200);
        return true;
      } catch (err) {
        const detail = err.response && err.response.data && err.response.data.detail;
        setSaveToast(detail || 'Save failed');
        setTimeout(() => setSaveToast(''), 2600);
        return false;
      }
    }

    const updatedList = [];
    for (let i = 0; i < resumes.length; i++) {
      const item = resumes[i];
      if (item.id === activeResumeId) {
        updatedList.push({
          ...item,
          title: editorTitle.trim() || item.title,
          updatedAt: new Date().toISOString(),
          settings: editorSettings,
          html: latestHtml
        });
      } else {
        updatedList.push(item);
      }
    }
    setResumes(updatedList);
    setSaveToast('Saved just now');
    setTimeout(() => setSaveToast(''), 2200);
    return true;
  }

  async function handleExportPdf() {
    const savedOk = await handleSaveCurrentResume();
    if (!isLiveBackendEnabled()) {
      setTimeout(() => {
        window.print();
      }, 120);
      return;
    }
    if (!savedOk || !activeResumeId) return;

    try {
      const res = await api.post(
        '/resumes/' + encodeURIComponent(activeResumeId) + '/export-pdf',
        null,
        { responseType: 'blob' }
      );
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = ((editorTitle || 'resume').trim().replace(/[^a-zA-Z0-9._-]+/g, '_') || 'resume') + '.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setSaveToast('PDF export failed');
      setTimeout(() => setSaveToast(''), 2600);
    }
  }

  // Filter & sort saved resumes for Dashboard
  const filteredResumes = [];
  const q = searchQuery.trim().toLowerCase();
  for (let i = 0; i < resumes.length; i++) {
    const r = resumes[i];
    if (
      !q ||
      r.title.toLowerCase().indexOf(q) !== -1 ||
      r.role.toLowerCase().indexOf(q) !== -1 ||
      r.company.toLowerCase().indexOf(q) !== -1
    ) {
      filteredResumes.push(r);
    }
  }

  filteredResumes.sort(function (a, b) {
    if (sortBy === 'alpha') {
      return a.title.localeCompare(b.title);
    }
    if (sortBy === 'created') {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }
    return new Date(b.updatedAt) - new Date(a.updatedAt);
  });

  function formatShortDate(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  // =========================================================================
  // STAGE 1: GOOGLE DOCS-INSPIRED DASHBOARD (STRICT NEUTRAL GRAY MONOCHROME)
  // =========================================================================
  if (stage === 'dashboard') {
    const visibleTemplates = showAllTemplates
      ? RESUME_TEMPLATES
      : RESUME_TEMPLATES.slice(0, 5);

    return (
      <div key="stage-dashboard" className="rb-workspace rb-stage-enter">
        {/* Top Search Bar */}
        <div className="rb-topbar">
          <div className="rb-topbar-title">
            <h1>Resume Builder</h1>
            <p>Neutral, distraction-free studio with 10 role-specific templates.</p>
          </div>

          <div className="rb-search-box">
            <Icon name="search" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search saved resumes by title, role, or company..."
            />
            {searchQuery && (
              <button
                type="button"
                className="rb-search-clear"
                onClick={() => setSearchQuery('')}
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* Top Section: Create New + 10 Role-Specific Template Gallery */}
        <section className="rb-gallery-band">
          <div className="rb-section-head">
            <div>
              <h2>Start a new resume</h2>
              <span>Pick a role template or start fresh with AI tailoring</span>
            </div>
            <button
              type="button"
              className="rb-subtle-btn"
              onClick={() => setShowAllTemplates(!showAllTemplates)}
            >
              {showAllTemplates ? 'Collapse gallery' : 'Show all 10 templates'}
            </button>
          </div>

          <div className="rb-template-grid">
            {/* Primary Create New Card */}
            <button
              type="button"
              className="rb-template-card rb-create-card"
              onClick={() => openNewWizard('software-it')}
            >
              <div className="rb-create-preview">
                <div className="rb-create-plus">
                  <Icon name="plus" size={28} />
                </div>
                <span className="rb-create-tag">AI Powered</span>
              </div>
              <div className="rb-template-meta">
                <strong>Create New Resume</strong>
                <span>Guided AI setup</span>
              </div>
            </button>

            {visibleTemplates.map(function (tpl) {
              return (
                <button
                  type="button"
                  key={tpl.id}
                  className="rb-template-card"
                  onClick={() => openNewWizard(tpl.id)}
                >
                  <div className={'rb-mini-sheet layout-' + tpl.layoutStyle}>
                    <div className="mini-head" />
                    <div className="mini-sub" />
                    <div className="mini-rule" />
                    <div className="mini-line w-85" />
                    <div className="mini-line w-70" />
                    <div className="mini-rule light" />
                    <div className="mini-line w-90" />
                    <div className="mini-line w-60" />
                    <div className="mini-pills">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                  <div className="rb-template-meta">
                    <strong>{tpl.name}</strong>
                    <span>{tpl.category}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Bottom Section: Previously Saved Resumes */}
        <section className="rb-saved-band">
          <div className="rb-saved-toolbar">
            <div className="rb-section-head-inline">
              <h2>Saved resumes</h2>
              <span className="rb-count-pill">{filteredResumes.length}</span>
            </div>

            <div className="rb-toolbar-actions">
              <div className="rb-select-wrap">
                <label htmlFor="rb-sort">Sort</label>
                <select
                  id="rb-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="modified">Last Modified</option>
                  <option value="created">Date Created</option>
                  <option value="alpha">A – Z</option>
                </select>
              </div>

              <div className="rb-view-toggle" role="group" aria-label="View mode">
                <button
                  type="button"
                  className={viewMode === 'grid' ? 'active' : ''}
                  onClick={() => setViewMode('grid')}
                  title="Grid view"
                >
                  <Icon name="grid" size={18} />
                </button>
                <button
                  type="button"
                  className={viewMode === 'list' ? 'active' : ''}
                  onClick={() => setViewMode('list')}
                  title="List view"
                >
                  <Icon name="list" size={18} />
                </button>
              </div>

              <input
                ref={uploadInputRef}
                type="file"
                accept=".pdf,.docx,.txt"
                style={{ display: 'none' }}
                onChange={handleUploadResumeFile}
              />
              <button
                type="button"
                className="rb-dark-btn"
                onClick={() => uploadInputRef.current && uploadInputRef.current.click()}
              >
                <Icon name="upload" size={17} />
                <span>Upload Resume</span>
              </button>
            </div>
          </div>

          {dashboardError && (
            <div className="form-error" style={{ marginBottom: '14px' }}>
              {dashboardError}
            </div>
          )}

          {filteredResumes.length === 0 ? (
            <div className="rb-empty-state">
              <p>No resumes match your search.</p>
              <button
                type="button"
                className="rb-dark-btn"
                onClick={() => openNewWizard('software-it')}
              >
                Create your first resume
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="rb-saved-grid">
              {filteredResumes.map(function (res) {
                return (
                  <div key={res.id} className="rb-doc-card">
                    <div
                      className="rb-doc-thumb"
                      onClick={() => openEditorForResume(res, false)}
                      role="button"
                      tabIndex={0}
                    >
                      <div
                        className="rb-doc-thumb-scale"
                        style={{ fontFamily: res.settings.fontFamily }}
                        dangerouslySetInnerHTML={{ __html: res.html }}
                      />
                    </div>

                    <div className="rb-doc-footer">
                      <div
                        className="rb-doc-info"
                        onClick={() => openEditorForResume(res, false)}
                      >
                        <strong>{res.title}</strong>
                        <span>
                          {res.company} · Edited {formatShortDate(res.updatedAt)}
                        </span>
                      </div>

                      <div className="rb-dots-wrap">
                        <button
                          type="button"
                          className="rb-dots-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(openMenuId === res.id ? null : res.id);
                          }}
                          aria-label="Resume actions"
                        >
                          <Icon name="dots" size={18} />
                        </button>

                        {openMenuId === res.id && (
                          <div
                            className="rb-action-popover"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                openEditorForResume(res, false);
                              }}
                            >
                              <Icon name="edit" size={16} />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                setPreviewResume(res);
                              }}
                            >
                              <Icon name="eye" size={16} />
                              <span>View</span>
                            </button>
                            <button
                              type="button"
                              className="danger"
                              onClick={() => handleDeleteResume(res.id)}
                            >
                              <Icon name="trash" size={16} />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rb-saved-list">
              {filteredResumes.map(function (res) {
                return (
                  <div key={res.id} className="rb-list-row">
                    <div
                      className="rb-list-main"
                      onClick={() => openEditorForResume(res, false)}
                    >
                      <div className="rb-list-icon">
                        <Icon name="resume" size={18} />
                      </div>
                      <div>
                        <strong>{res.title}</strong>
                        <span>
                          {res.role} · {res.company}
                        </span>
                      </div>
                    </div>

                    <span className="rb-list-date">
                      Updated {formatShortDate(res.updatedAt)}
                    </span>

                    <div className="rb-dots-wrap">
                      <button
                        type="button"
                        className="rb-dots-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId(openMenuId === res.id ? null : res.id);
                        }}
                      >
                        <Icon name="dots" size={18} />
                      </button>

                      {openMenuId === res.id && (
                        <div
                          className="rb-action-popover"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              openEditorForResume(res, false);
                            }}
                          >
                            <Icon name="edit" size={16} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              setPreviewResume(res);
                            }}
                          >
                            <Icon name="eye" size={16} />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            className="danger"
                            onClick={() => handleDeleteResume(res.id)}
                          >
                            <Icon name="trash" size={16} />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Quick View Modal */}
        {previewResume && (
          <div className="rb-modal-backdrop" onClick={() => setPreviewResume(null)}>
            <div className="rb-modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="rb-modal-head">
                <div>
                  <h3>{previewResume.title}</h3>
                  <span>
                    {previewResume.role} · {previewResume.company}
                  </span>
                </div>
                <div className="rb-modal-actions">
                  <button
                    type="button"
                    className="rb-dark-btn"
                    onClick={() => {
                      const target = previewResume;
                      setPreviewResume(null);
                      openEditorForResume(target, false);
                    }}
                  >
                    <Icon name="edit" size={16} />
                    <span>Open in Editor</span>
                  </button>
                  <button
                    type="button"
                    className="rb-subtle-btn"
                    onClick={() => setPreviewResume(null)}
                  >
                    Close
                  </button>
                </div>
              </div>
              <div className="rb-modal-body">
                <div
                  className="resume-paper preview-only"
                  style={{
                    fontFamily: previewResume.settings.fontFamily,
                    fontSize: previewResume.settings.fontSize + 'px',
                    lineHeight: previewResume.settings.lineHeight,
                    padding:
                      previewResume.settings.marginY +
                      'px ' +
                      previewResume.settings.marginX +
                      'px'
                  }}
                  dangerouslySetInnerHTML={{ __html: previewResume.html }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // STAGE 2: AI CREATION WIZARD (2 CLEAN STEPS + LOADING SCREEN)
  // =========================================================================
  if (stage === 'wizard') {
    return (
      <div key="stage-wizard" className="rb-workspace rb-stage-enter">
        <div className="rb-wizard-shell">
          <div className="rb-wizard-top">
            <button
              type="button"
              className="rb-subtle-btn"
              onClick={() => setStage('dashboard')}
            >
              <Icon name="arrowLeft" size={16} />
              <span>Back to Resumes</span>
            </button>

            <div className="rb-step-pills">
              <span className={wizardStep === 1 ? 'active' : 'done'}>
                1. Role &amp; Context
              </span>
              <span className={wizardStep === 2 ? 'active' : ''}>
                2. Visual Preferences
              </span>
            </div>
          </div>

          {wizardStep === 1 ? (
            <div key="wizard-step-1" className="rb-wizard-card rb-wizard-step-enter">
              <div className="rb-wizard-head">
                <h1>Tell SkillBit what you are applying for</h1>
                <p>
                  Provide your target role, optional job description, and where to pull your
                  background from.
                </p>
              </div>

              <div className="rb-form-grid">
                <label className="rb-field">
                  <span>Job Title</span>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g., Frontend Software Engineer"
                  />
                </label>

                <label className="rb-field">
                  <span>Optimize for Target Company</span>
                  <select
                    value={companyDropdown}
                    onChange={(e) => setCompanyDropdown(e.target.value)}
                  >
                    {TARGET_COMPANIES.map(function (c) {
                      return (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      );
                    })}
                  </select>
                </label>
              </div>

              {companyDropdown === 'Other' && (
                <label className="rb-field">
                  <span>Custom Company Name</span>
                  <input
                    type="text"
                    value={customCompany}
                    onChange={(e) => setCustomCompany(e.target.value)}
                    placeholder="Type the company name manually..."
                  />
                </label>
              )}

              <label className="rb-field">
                <span>Job Description (Optional — boosts keyword tailoring)</span>
                <textarea
                  rows={4}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste key responsibilities and skills from the job posting..."
                />
              </label>

              <div className="rb-field">
                <span>User Profile Context Source</span>
                <div className="rb-source-cards">
                  <button
                    type="button"
                    className={contextSource === 'profile' ? 'active' : ''}
                    onClick={() => setContextSource('profile')}
                  >
                    <strong>SkillBit Profile</strong>
                    <span>Auto-fill from your saved account profile</span>
                  </button>
                  <button
                    type="button"
                    className={contextSource === 'upload' ? 'active' : ''}
                    onClick={() => {
                      setContextSource('upload');
                      setGenError('');
                    }}
                  >
                    <strong>Upload Resume</strong>
                    <span>Upload PDF, DOCX, or TXT and tailor it to this role</span>
                  </button>
                  <button
                    type="button"
                    className={contextSource === 'paste' ? 'active' : ''}
                    onClick={() => {
                      setContextSource('paste');
                      setGenError('');
                    }}
                  >
                    <strong>Copy &amp; Paste</strong>
                    <span>Paste raw experience or summary text</span>
                  </button>
                </div>
              </div>

              {contextSource === 'upload' && (
                <div className="rb-field">
                  <span>Upload Existing Resume (.pdf, .docx, .txt)</span>
                  <input
                    ref={wizardFileInputRef}
                    type="file"
                    accept=".pdf,.docx,.txt"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const picked = e.target.files && e.target.files[0];
                      if (picked) {
                        setWizardUploadFile(picked);
                        setGenError('');
                      }
                    }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="rb-dark-btn"
                      onClick={() => wizardFileInputRef.current && wizardFileInputRef.current.click()}
                    >
                      <Icon name="upload" size={17} />
                      <span>{wizardUploadFile ? 'Change File' : 'Choose Resume File'}</span>
                    </button>
                    <span className="sg-empty-note">
                      {wizardUploadFile
                        ? wizardUploadFile.name
                        : 'No file selected yet — AI will rewrite it for the target role.'}
                    </span>
                  </div>
                </div>
              )}

              {contextSource === 'paste' && (
                <label className="rb-field">
                  <span>Paste Your Background / Highlights</span>
                  <textarea
                    rows={4}
                    value={pastedContext}
                    onChange={(e) => setPastedContext(e.target.value)}
                    placeholder="Paste your bio, projects, or previous resume text..."
                  />
                </label>
              )}

              {genError && wizardStep === 1 && (
                <div className="form-error">{genError}</div>
              )}

              <div className="rb-wizard-footer">
                <button
                  type="button"
                  className="rb-subtle-btn"
                  onClick={() => setStage('dashboard')}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="rb-dark-btn large"
                  onClick={() => {
                    if (contextSource === 'upload' && !wizardUploadFile) {
                      setGenError('Please upload a resume file (.pdf, .docx, or .txt) before continuing.');
                      return;
                    }
                    setGenError('');
                    setWizardStep(2);
                  }}
                >
                  <span>Next: Styling Preferences</span>
                  <Icon name="arrowRight" size={18} />
                </button>
              </div>
            </div>
          ) : (
            <div key="wizard-step-2" className="rb-wizard-card rb-wizard-step-enter">
              <div className="rb-wizard-head">
                <h1>Choose template, tone &amp; typography</h1>
                <p>You can refine every margin, size, and heading color live inside the editor.</p>
              </div>

              <div className="rb-field">
                <span>Role Template (10 Available)</span>
                <div className="rb-wizard-tpl-grid">
                  {RESUME_TEMPLATES.map(function (tpl) {
                    return (
                      <button
                        type="button"
                        key={tpl.id}
                        className={
                          selectedTemplateId === tpl.id
                            ? 'rb-tpl-pill active'
                            : 'rb-tpl-pill'
                        }
                        onClick={() => setSelectedTemplateId(tpl.id)}
                      >
                        <strong>{tpl.name}</strong>
                        <span>{tpl.tagline}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rb-form-grid">
                <div className="rb-field">
                  <span>Subheading Accent Tone</span>
                  <div className="rb-swatch-row">
                    {RESUME_ACCENT_SWATCHES.map(function (sw) {
                      return (
                        <button
                          type="button"
                          key={sw.value}
                          className={
                            selectedAccent === sw.value
                              ? 'rb-swatch active'
                              : 'rb-swatch'
                          }
                          style={{ backgroundColor: sw.value }}
                          title={sw.name}
                          onClick={() => setSelectedAccent(sw.value)}
                        />
                      );
                    })}
                  </div>
                </div>

                <label className="rb-field">
                  <span>Primary Font Family</span>
                  <select
                    value={selectedFont}
                    onChange={(e) => setSelectedFont(e.target.value)}
                  >
                    {RESUME_FONTS.map(function (f) {
                      return (
                        <option key={f.label} value={f.value}>
                          {f.label}
                        </option>
                      );
                    })}
                  </select>
                </label>
              </div>

              {genError && (
                <div className="form-error" style={{ marginTop: '14px' }}>
                  {genError}
                </div>
              )}

              <div className="rb-wizard-footer">
                <button
                  type="button"
                  className="rb-subtle-btn"
                  onClick={() => setWizardStep(1)}
                >
                  <Icon name="arrowLeft" size={16} />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  className="rb-dark-btn large"
                  onClick={handleStartGeneration}
                >
                  <Icon name="spark" size={18} />
                  <span>Generate Resume</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // STAGE 2.5: AI GENERATION LOADING SCREEN
  // =========================================================================
  if (stage === 'generating') {
    return (
      <div key="stage-generating" className="rb-workspace rb-stage-enter">
        <div className="rb-generating-card">
          <div className="rb-gen-pulse">
            <Icon name="spark" size={30} />
          </div>
          <h2>Crafting your tailored resume...</h2>
          <p>
            Aligning experience bullets, structuring ATS-safe headings, and calibrating
            typography.
          </p>
          <div className="rb-gen-bar">
            <div className="rb-gen-fill" style={{ width: genProgress + '%' }} />
          </div>
          <span className="rb-gen-pct">{genProgress}% complete</span>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STAGE 3: STRICTLY SIDE-BY-SIDE SPLIT-SCREEN RESUME EDITOR
  // LEFT = Live Editable Resume Canvas | RIGHT = Minimal Neutral Settings Pane
  // =========================================================================
  return (
    <div key="stage-editor" className="rb-editor-shell rb-stage-enter">
      {/* Editor Top Bar */}
      <div className="rb-editor-bar no-print">
        <div className="rb-editor-bar-left">
          <button
            type="button"
            className="rb-subtle-btn"
            onClick={() => {
              handleSaveCurrentResume();
              setStage('dashboard');
            }}
          >
            <Icon name="arrowLeft" size={16} />
            <span>All Resumes</span>
          </button>

          <input
            type="text"
            className="rb-title-input"
            value={editorTitle}
            onChange={(e) => setEditorTitle(e.target.value)}
            aria-label="Resume title"
          />

          {saveToast && <span className="rb-save-toast">{saveToast}</span>}
        </div>

        <div className="rb-editor-bar-right">
          <button
            type="button"
            className="rb-subtle-btn"
            onClick={() => setReadOnlyPreview(!readOnlyPreview)}
          >
            <Icon name={readOnlyPreview ? 'edit' : 'eye'} size={16} />
            <span>{readOnlyPreview ? 'Edit Mode' : 'Preview'}</span>
          </button>

          <button
            type="button"
            className="rb-subtle-btn"
            onClick={handleSaveCurrentResume}
          >
            <span>Save</span>
          </button>

          <button type="button" className="rb-dark-btn" onClick={handleExportPdf}>
            <Icon name="download" size={16} />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* STRICT SIDE-BY-SIDE GRID: LEFT = RESUME CANVAS, RIGHT = SETTINGS PANE */}
      <div className="rb-split-grid">
        {/* LEFT COLUMN: Live Editable Document Canvas */}
        <div className="rb-canvas-pane">
          <div className="rb-canvas-scroll">
            <div
              ref={canvasRef}
              className={
                'resume-paper ' +
                (editorSettings.paperSize === 'A4' ? 'paper-a4' : 'paper-letter')
              }
              contentEditable={!readOnlyPreview}
              suppressContentEditableWarning={true}
              style={{
                fontFamily: editorSettings.fontFamily,
                fontSize: editorSettings.fontSize + 'px',
                lineHeight: editorSettings.lineHeight,
                padding: editorSettings.marginY + 'px ' + editorSettings.marginX + 'px',
                '--res-para-gap': editorSettings.paragraphSpacing + 'px'
              }}
            />
          </div>
        </div>

        {/* RIGHT COLUMN: Minimal Neutral-Gray Formatting & Layout Pane */}
        <aside className="rb-controls-pane no-print">
          <div className="rb-controls-scroll">
            {/* Quick Text Formatting & History */}
            <div className="rb-control-card">
              <div className="rb-control-title">Text Formatting</div>
              <div className="rb-btn-row-5">
                <button
                  type="button"
                  className="rb-tool-btn"
                  onClick={() => runFormatCommand('bold')}
                  title="Bold"
                >
                  <strong>B</strong>
                </button>
                <button
                  type="button"
                  className="rb-tool-btn"
                  onClick={() => runFormatCommand('italic')}
                  title="Italic"
                >
                  <em>I</em>
                </button>
                <button
                  type="button"
                  className="rb-tool-btn"
                  onClick={() => runFormatCommand('underline')}
                  title="Underline"
                >
                  <span style={{ textDecoration: 'underline' }}>U</span>
                </button>
                <button
                  type="button"
                  className="rb-tool-btn"
                  onClick={() => runFormatCommand('undo')}
                  title="Undo"
                >
                  <Icon name="undo" size={17} />
                </button>
                <button
                  type="button"
                  className="rb-tool-btn"
                  onClick={() => runFormatCommand('redo')}
                  title="Redo"
                >
                  <Icon name="redo" size={17} />
                </button>
              </div>

              <div className="rb-btn-row-4" style={{ marginTop: '10px' }}>
                <button
                  type="button"
                  className="rb-tool-btn"
                  onClick={() => runFormatCommand('justifyLeft')}
                  title="Align Left"
                >
                  <Icon name="alignLeft" size={17} />
                </button>
                <button
                  type="button"
                  className="rb-tool-btn"
                  onClick={() => runFormatCommand('justifyCenter')}
                  title="Align Center"
                >
                  <Icon name="alignCenter" size={17} />
                </button>
                <button
                  type="button"
                  className="rb-tool-btn"
                  onClick={() => runFormatCommand('justifyRight')}
                  title="Align Right"
                >
                  <Icon name="alignRight" size={17} />
                </button>
                <button
                  type="button"
                  className="rb-tool-btn"
                  onClick={() => runFormatCommand('justifyFull')}
                  title="Justify"
                >
                  <Icon name="alignJustify" size={17} />
                </button>
              </div>

              <div className="rb-btn-row-2" style={{ marginTop: '10px' }}>
                <button
                  type="button"
                  className="rb-tool-btn labeled"
                  onClick={() => runFormatCommand('insertUnorderedList')}
                >
                  <span>• Bullet List</span>
                </button>
                <button
                  type="button"
                  className="rb-tool-btn labeled"
                  onClick={() => runFormatCommand('insertOrderedList')}
                >
                  <span>1. Numbered</span>
                </button>
              </div>
            </div>

            {/* Typography */}
            <div className="rb-control-card">
              <div className="rb-control-title">Typography &amp; Tone</div>

              <label className="rb-mini-field">
                <span>Font Family</span>
                <select
                  value={editorSettings.fontFamily}
                  onChange={(e) => updateSetting('fontFamily', e.target.value)}
                >
                  {RESUME_FONTS.map(function (f) {
                    return (
                      <option key={f.label} value={f.value}>
                        {f.label}
                      </option>
                    );
                  })}
                </select>
              </label>

              <div className="rb-mini-field" style={{ marginTop: '14px' }}>
                <span>Heading Accent Color</span>
                <div className="rb-swatch-row">
                  {RESUME_ACCENT_SWATCHES.map(function (sw) {
                    return (
                      <button
                        type="button"
                        key={sw.value}
                        className={
                          editorSettings.accentColor === sw.value
                            ? 'rb-swatch active'
                            : 'rb-swatch'
                        }
                        style={{ backgroundColor: sw.value }}
                        title={sw.name}
                        onClick={() => updateSetting('accentColor', sw.value)}
                      />
                    );
                  })}
                </div>
              </div>

              <div style={{ marginTop: '16px' }}>
                <ThickSlider
                  label="Font Size"
                  value={editorSettings.fontSize}
                  min={10}
                  max={17}
                  step={0.5}
                  unit="px"
                  onChange={(v) => updateSetting('fontSize', v)}
                />
              </div>

              <div style={{ marginTop: '14px' }}>
                <ThickSlider
                  label="Line Height"
                  value={editorSettings.lineHeight}
                  min={1.2}
                  max={2.0}
                  step={0.05}
                  unit="×"
                  onChange={(v) => updateSetting('lineHeight', v)}
                />
              </div>
            </div>

            {/* Margins & Paragraph Spacing */}
            <div className="rb-control-card">
              <div className="rb-control-title">Page Layout &amp; Margins</div>

              <div className="rb-paper-toggle">
                <button
                  type="button"
                  className={editorSettings.paperSize === 'Letter' ? 'active' : ''}
                  onClick={() => updateSetting('paperSize', 'Letter')}
                >
                  US Letter
                </button>
                <button
                  type="button"
                  className={editorSettings.paperSize === 'A4' ? 'active' : ''}
                  onClick={() => updateSetting('paperSize', 'A4')}
                >
                  ISO A4
                </button>
              </div>

              <div style={{ marginTop: '16px' }}>
                <ThickSlider
                  label="Horizontal Margins"
                  value={editorSettings.marginX}
                  min={20}
                  max={72}
                  step={2}
                  unit="px"
                  onChange={(v) => updateSetting('marginX', v)}
                />
              </div>

              <div style={{ marginTop: '14px' }}>
                <ThickSlider
                  label="Vertical Margins"
                  value={editorSettings.marginY}
                  min={20}
                  max={72}
                  step={2}
                  unit="px"
                  onChange={(v) => updateSetting('marginY', v)}
                />
              </div>

              <div style={{ marginTop: '14px' }}>
                <ThickSlider
                  label="Paragraph Spacing"
                  value={editorSettings.paragraphSpacing}
                  min={2}
                  max={20}
                  step={1}
                  unit="px"
                  onChange={(v) => updateSetting('paragraphSpacing', v)}
                />
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
