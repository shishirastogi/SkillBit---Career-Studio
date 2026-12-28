import React, { useEffect, useRef, useState } from 'react';
import api, { isLiveBackendEnabled } from './api.js';
import {
  RESUME_ACCENT_SWATCHES,
  RESUME_FONTS,
  RESUME_TEMPLATES,
  TARGET_COMPANIES,
  buildResumeHtmlFromProfile,
  buildTemplatePreviewHtml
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
  const [menuOpenUp, setMenuOpenUp] = useState(false);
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
  const [selectionFontSize, setSelectionFontSize] = useState(null);
  const [editorPages, setEditorPages] = useState([{ id: 'pg-0', html: '<p><br></p>' }]);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [pagesVersion, setPagesVersion] = useState(0);
  const [linkBarOpen, setLinkBarOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [hasActiveLink, setHasActiveLink] = useState(false);
  const [overflowPages, setOverflowPages] = useState({});
  const [paginateTick, setPaginateTick] = useState(0);

  const pageRefs = useRef({});
  const populatedPageIdsRef = useRef(new Set());
  const nextPageIdRef = useRef(1);
  const scrollToPageIdRef = useRef(null);
  const autoPaginatePendingRef = useRef(false);
  const overflowCheckTimerRef = useRef(null);
  const layoutPaginateTimerRef = useRef(null);
  const uploadInputRef = useRef(null);
  const wizardFileInputRef = useRef(null);
  const savedRangeRef = useRef(null);
  const activeAnchorRef = useRef(null);
  const linkInputRef = useRef(null);

  function getTargetPageHeight() {
    return editorSettings.paperSize === 'A4' ? 1123 : 1056;
  }

  function measurePageOverflows() {
    const targetHeight = getTargetPageHeight();
    const nextOverflows = {};
    for (let i = 0; i < editorPages.length; i++) {
      const pageId = editorPages[i].id;
      const el = pageRefs.current[pageId];
      if (!el) continue;
      const excess = Math.round(el.scrollHeight - targetHeight);
      if (excess > 4) {
        nextOverflows[pageId] = excess;
      }
    }
    setOverflowPages(nextOverflows);
  }

  function scheduleOverflowCheck() {
    if (overflowCheckTimerRef.current) {
      clearTimeout(overflowCheckTimerRef.current);
    }
    overflowCheckTimerRef.current = setTimeout(() => {
      measurePageOverflows();
    }, 200);
  }

  function rebalanceOverflowingPages() {
    const targetHeight = getTargetPageHeight();
    const headingTags = { H1: true, H2: true, H3: true, H4: true };

    for (let i = 0; i < editorPages.length; i++) {
      const pageEl = pageRefs.current[editorPages[i].id];
      if (!pageEl || pageEl.scrollHeight <= targetHeight + 2) {
        continue;
      }

      const overflowFrag = document.createElement('div');
      let splitSectionWrapper = null;
      let splitListWrapper = null;
      let moves = 0;

      while (pageEl.scrollHeight > targetHeight + 2 && moves < 300) {
        moves += 1;
        const lastEl = pageEl.lastElementChild;
        if (!lastEl) break;

        const isResSection =
          lastEl.tagName === 'DIV' && lastEl.classList.contains('res-section');

        if (isResSection && lastEl.children.length > 1) {
          const innerLast = lastEl.lastElementChild;
          const isInnerList =
            innerLast && (innerLast.tagName === 'UL' || innerLast.tagName === 'OL');

          if (isInnerList && innerLast.children.length > 1) {
            if (!splitSectionWrapper) {
              splitSectionWrapper = document.createElement('div');
              splitSectionWrapper.className = 'res-section';
              overflowFrag.insertBefore(splitSectionWrapper, overflowFrag.firstChild);
            }
            if (!splitListWrapper || splitListWrapper.tagName !== innerLast.tagName) {
              splitListWrapper = document.createElement(innerLast.tagName);
              splitSectionWrapper.insertBefore(splitListWrapper, splitSectionWrapper.firstChild);
            }
            splitListWrapper.insertBefore(innerLast.lastElementChild, splitListWrapper.firstChild);
            continue;
          }

          // Keep headings paired with their first content item so no heading is orphaned
          const remainingAfter = lastEl.children.length - 1;
          const firstChild = lastEl.firstElementChild;
          if (
            remainingAfter === 1 &&
            firstChild &&
            headingTags[firstChild.tagName] &&
            pageEl.children.length > 1
          ) {
            if (splitSectionWrapper) {
              splitSectionWrapper.insertBefore(innerLast, splitSectionWrapper.firstChild);
              splitSectionWrapper.insertBefore(firstChild, splitSectionWrapper.firstChild);
              lastEl.remove();
            } else {
              overflowFrag.insertBefore(lastEl, overflowFrag.firstChild);
            }
            splitSectionWrapper = null;
            splitListWrapper = null;
            continue;
          }

          if (!splitSectionWrapper) {
            splitSectionWrapper = document.createElement('div');
            splitSectionWrapper.className = 'res-section';
            overflowFrag.insertBefore(splitSectionWrapper, overflowFrag.firstChild);
          }
          splitListWrapper = null;
          splitSectionWrapper.insertBefore(innerLast, splitSectionWrapper.firstChild);
          continue;
        }

        if (
          (lastEl.tagName === 'UL' || lastEl.tagName === 'OL') &&
          lastEl.children.length > 1
        ) {
          splitSectionWrapper = null;
          if (!splitListWrapper || splitListWrapper.tagName !== lastEl.tagName) {
            splitListWrapper = document.createElement(lastEl.tagName);
            overflowFrag.insertBefore(splitListWrapper, overflowFrag.firstChild);
          }
          splitListWrapper.insertBefore(lastEl.lastElementChild, splitListWrapper.firstChild);
          continue;
        }

        if (pageEl.children.length > 1) {
          overflowFrag.insertBefore(lastEl, overflowFrag.firstChild);
          splitSectionWrapper = null;
          splitListWrapper = null;
          continue;
        }

        break;
      }

      if (overflowFrag.childNodes.length === 0) {
        continue;
      }

      if (i + 1 < editorPages.length) {
        const nextEl = pageRefs.current[editorPages[i + 1].id];
        if (nextEl) {
          // Remove empty placeholder paragraph on a blank trailing page before inserting real nodes
          if (
            nextEl.children.length === 1 &&
            nextEl.firstElementChild.tagName === 'P' &&
            !nextEl.textContent.trim()
          ) {
            nextEl.innerHTML = '';
          }
          const firstExisting = nextEl.firstChild;
          while (overflowFrag.firstChild) {
            nextEl.insertBefore(overflowFrag.firstChild, firstExisting);
          }
          continue;
        }
      }

      const newId = 'pg-' + nextPageIdRef.current++;
      setEditorPages((prev) => [...prev, { id: newId, html: overflowFrag.innerHTML }]);
      return;
    }

    autoPaginatePendingRef.current = false;
    measurePageOverflows();
  }

  function handleReflowPages() {
    autoPaginatePendingRef.current = true;
    setPaginateTick((prev) => prev + 1);
  }

  function findPageMatchForNode(node) {
    if (!node) return null;
    for (let i = 0; i < editorPages.length; i++) {
      const pageId = editorPages[i].id;
      const el = pageRefs.current[pageId];
      if (el && el.contains(node)) {
        return { index: i, el: el, pageId: pageId };
      }
    }
    return null;
  }

  function findAnchorAncestor(node, boundaryEl) {
    let curr = node && node.nodeType === 3 ? node.parentElement : node;
    while (curr && curr !== boundaryEl) {
      if (curr.tagName === 'A') {
        return curr;
      }
      curr = curr.parentElement;
    }
    return null;
  }

  function splitHtmlIntoPages(rawHtml) {
    const breakPattern = /<hr[^>]*class="[^"]*\bresume-page-break\b[^"]*"[^>]*\/?>/gi;
    const raw = typeof rawHtml === 'string' ? rawHtml : '';
    const segments = raw ? raw.split(breakPattern) : ['<p><br></p>'];
    const result = [];
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      result.push({
        id: 'pg-' + nextPageIdRef.current++,
        html: seg && seg.trim() ? seg : '<p><br></p>'
      });
    }
    if (result.length === 0) {
      result.push({ id: 'pg-' + nextPageIdRef.current++, html: '<p><br></p>' });
    }
    return result;
  }

  // Track active selection and link state across all resume pages so toolbar actions never drop them
  useEffect(() => {
    function handleSelectionChange() {
      if (stage !== 'editor') return;
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return;
      const range = sel.getRangeAt(0);
      const match = findPageMatchForNode(range.commonAncestorContainer);
      if (!match) return;

      setActivePageIndex(match.index);
      const anchor = findAnchorAncestor(range.commonAncestorContainer, match.el);
      activeAnchorRef.current = anchor;
      setHasActiveLink(Boolean(anchor));

      if (!sel.isCollapsed) {
        savedRangeRef.current = range.cloneRange();
        const startEl =
          range.startContainer.nodeType === 3
            ? range.startContainer.parentElement
            : range.startContainer;
        if (startEl) {
          const px = parseFloat(window.getComputedStyle(startEl).fontSize);
          if (!Number.isNaN(px)) {
            setSelectionFontSize(Math.round(px));
          }
        }
      } else {
        savedRangeRef.current = null;
      }
    }
    document.addEventListener('selectionchange', handleSelectionChange);
    return () => document.removeEventListener('selectionchange', handleSelectionChange);
  }, [stage, editorPages]);

  // Close 3-dot card menu when clicking elsewhere
  useEffect(() => {
    function handleOutside() {
      setOpenMenuId(null);
    }
    window.addEventListener('click', handleOutside);
    return () => window.removeEventListener('click', handleOutside);
  }, []);

  // Populate newly loaded or newly added contentEditable page sheets without clobbering live edits
  useEffect(() => {
    if (stage !== 'editor') return;
    for (let i = 0; i < editorPages.length; i++) {
      const page = editorPages[i];
      const el = pageRefs.current[page.id];
      if (el && !populatedPageIdsRef.current.has(page.id)) {
        el.innerHTML = page.html;
        populatedPageIdsRef.current.add(page.id);
        if (scrollToPageIdRef.current === page.id) {
          scrollToPageIdRef.current = null;
          setTimeout(() => {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.focus();
          }, 40);
        }
      }
    }
    if (autoPaginatePendingRef.current) {
      rebalanceOverflowingPages();
    } else {
      measurePageOverflows();
    }
  }, [stage, pagesVersion, paginateTick, editorPages]);

  // Clean up debounce timers when leaving editor
  useEffect(() => {
    return () => {
      if (overflowCheckTimerRef.current) clearTimeout(overflowCheckTimerRef.current);
      if (layoutPaginateTimerRef.current) clearTimeout(layoutPaginateTimerRef.current);
    };
  }, []);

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
    setJobTitle(tpl.sampleRole || (tpl.category === 'Entry-Level' ? 'Software Engineer' : tpl.name + ' Specialist'));
    setJobDescription('');
    setContextSource('profile');
    setWizardUploadFile(null);
    setPastedContext('');
    setCompanyDropdown('Google');
    setCustomCompany('');
    setSelectedTemplateId(tpl.id);
    setSelectedAccent(tpl.defaultAccent);
    setSelectedFont(tpl.defaultFont || RESUME_FONTS[0].value);
    setGenError('');
    setStage('wizard');
  }

  function openEditorForResume(resume, viewOnly) {
    populatedPageIdsRef.current.clear();
    pageRefs.current = {};
    savedRangeRef.current = null;
    activeAnchorRef.current = null;
    autoPaginatePendingRef.current = true;
    setOverflowPages({});
    setLinkBarOpen(false);
    setLinkUrl('');
    setHasActiveLink(false);
    setSelectionFontSize(null);
    setEditorPages(splitHtmlIntoPages(resume.html || ''));
    setActivePageIndex(0);
    setPagesVersion((prev) => prev + 1);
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
      setGenError('Upload a resume file (.pdf, .docx, or .txt) to continue.');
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
        setGenError(detail || 'Resume generation failed. Check the backend logs and try again.');
        setWizardStep(2);
        setStage('wizard');
      }
      return;
    }

    const timer1 = setTimeout(() => setGenProgress(52), 450);
    const timer2 = setTimeout(() => setGenProgress(86), 950);
    const timer3 = setTimeout(() => {
      setGenProgress(100);

      let tpl = RESUME_TEMPLATES[0];
      for (let i = 0; i < RESUME_TEMPLATES.length; i++) {
        if (RESUME_TEMPLATES[i].id === selectedTemplateId) {
          tpl = RESUME_TEMPLATES[i];
          break;
        }
      }
      const tplDefaults = tpl.defaultSettings || {};
      const html = buildResumeHtmlFromProfile(profile, {
        templateId: selectedTemplateId,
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
          fontSize: tplDefaults.fontSize || 12.5,
          lineHeight: tplDefaults.lineHeight || 1.44,
          marginX: tplDefaults.marginX || 42,
          marginY: tplDefaults.marginY || 38,
          paragraphSpacing: tplDefaults.paragraphSpacing || 7,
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

  async function handleDownloadSavedResume(resume) {
    setOpenMenuId(null);
    setDashboardError('');

    if (!isLiveBackendEnabled()) {
      setPreviewResume(resume);
      setTimeout(() => {
        window.print();
      }, 150);
      return;
    }

    try {
      const res = await api.post(
        '/resumes/' + encodeURIComponent(resume.id) + '/export-pdf',
        null,
        { responseType: 'blob' }
      );
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download =
        ((resume.title || 'resume').trim().replace(/[^a-zA-Z0-9._-]+/g, '_') || 'resume') + '.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setDashboardError('PDF download failed. Please try again.');
    }
  }

  async function handleDeleteResume(id) {
    setDashboardError('');
    if (isLiveBackendEnabled()) {
      try {
        await api.delete('/resumes/' + encodeURIComponent(id));
      } catch (err) {
        const detail = err.response && err.response.data && err.response.data.detail;
        setDashboardError(detail || 'Could not delete that resume. Please try again.');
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
        setDashboardError(detail || 'Could not upload the resume. Check the file and try again.');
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

  function getActiveCanvasElement() {
    const activePage = editorPages[activePageIndex] || editorPages[0];
    if (!activePage) return null;
    return pageRefs.current[activePage.id] || null;
  }

  function updateSetting(key, value) {
    const nextSettings = { ...editorSettings, [key]: value };
    setEditorSettings(nextSettings);

    // Sync accent color onto headings and subheadings across every page immediately
    if (key === 'accentColor') {
      for (let p = 0; p < editorPages.length; p++) {
        const pageEl = pageRefs.current[editorPages[p].id];
        if (!pageEl) continue;
        const mainHeadings = pageEl.querySelectorAll('h1');
        for (let i = 0; i < mainHeadings.length; i++) {
          mainHeadings[i].style.color = value;
        }
        const subHeadings = pageEl.querySelectorAll('h2');
        for (let i = 0; i < subHeadings.length; i++) {
          subHeadings[i].style.color = value;
          subHeadings[i].style.borderBottomColor = value;
          if (subHeadings[i].classList.contains('res-h-pip') || subHeadings[i].classList.contains('res-h-data')) {
            subHeadings[i].style.borderLeftColor = value;
          }
        }
      }
      return;
    }

    if (
      key === 'fontFamily' ||
      key === 'fontSize' ||
      key === 'lineHeight' ||
      key === 'marginX' ||
      key === 'marginY' ||
      key === 'paragraphSpacing' ||
      key === 'paperSize'
    ) {
      if (layoutPaginateTimerRef.current) {
        clearTimeout(layoutPaginateTimerRef.current);
      }
      layoutPaginateTimerRef.current = setTimeout(() => {
        autoPaginatePendingRef.current = true;
        setPaginateTick((prev) => prev + 1);
      }, 90);
    }
  }

  function applyColorOption(colorValue) {
    if (readOnlyPreview) return;

    const sel = window.getSelection();
    let range = null;
    let targetMatch = null;
    if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
      const liveRange = sel.getRangeAt(0);
      const found = findPageMatchForNode(liveRange.commonAncestorContainer);
      if (found) {
        range = liveRange.cloneRange();
        targetMatch = found;
      }
    }
    if (!range && savedRangeRef.current && !savedRangeRef.current.collapsed) {
      const found = findPageMatchForNode(savedRangeRef.current.commonAncestorContainer);
      if (found) {
        range = savedRangeRef.current.cloneRange();
        targetMatch = found;
      }
    }

    // No active text selection: apply to headings (h1) and subheadings (h2) on every page
    if (!range || !targetMatch) {
      updateSetting('accentColor', colorValue);
      return;
    }

    const activeEl = targetMatch.el;
    const startNode = range.startContainer;
    const endNode = range.endContainer;
    const startOff = range.startOffset;
    const endOff = range.endOffset;

    const walker = document.createTreeWalker(activeEl, NodeFilter.SHOW_TEXT);
    const hitNodes = [];
    let current = walker.nextNode();
    while (current) {
      if (range.intersectsNode(current) && current.nodeValue.length > 0) {
        hitNodes.push(current);
      }
      current = walker.nextNode();
    }

    if (hitNodes.length === 0) {
      updateSetting('accentColor', colorValue);
      return;
    }

    const modifiedNodes = [];
    for (let i = 0; i < hitNodes.length; i++) {
      let node = hitNodes[i];
      const isStart = node === startNode;
      const isEnd = node === endNode;
      const s = isStart ? startOff : 0;
      const e = isEnd ? endOff : node.nodeValue.length;
      if (s >= e) continue;

      if (e < node.nodeValue.length) {
        node.splitText(e);
      }
      if (s > 0) {
        node = node.splitText(s);
      }
      if (node.nodeValue.trim().length === 0 && hitNodes.length > 1) {
        continue;
      }

      const parent = node.parentElement;
      if (
        parent &&
        parent !== activeEl &&
        parent.tagName === 'SPAN' &&
        parent.childNodes.length === 1
      ) {
        parent.style.color = colorValue;
        modifiedNodes.push(parent);
      } else {
        const span = document.createElement('span');
        span.style.color = colorValue;
        node.parentNode.insertBefore(span, node);
        span.appendChild(node);
        modifiedNodes.push(span);
      }
    }

    if (modifiedNodes.length > 0 && sel) {
      const newRange = document.createRange();
      newRange.setStartBefore(modifiedNodes[0]);
      newRange.setEndAfter(modifiedNodes[modifiedNodes.length - 1]);
      sel.removeAllRanges();
      sel.addRange(newRange);
      savedRangeRef.current = newRange.cloneRange();
    }
    setEditorSettings((prev) => ({ ...prev, accentColor: colorValue }));
  }

  function runFormatCommand(command, value) {
    const activeEl = getActiveCanvasElement();
    if (!activeEl || readOnlyPreview) return;
    activeEl.focus();
    document.execCommand(command, false, value || null);
  }

  function updateSelectionFontReadout(pageIndex) {
    if (typeof pageIndex === 'number') {
      setActivePageIndex(pageIndex);
    }
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const match = findPageMatchForNode(range.commonAncestorContainer);
    if (!match) return;

    const anchor = findAnchorAncestor(range.commonAncestorContainer, match.el);
    activeAnchorRef.current = anchor;
    setHasActiveLink(Boolean(anchor));

    if (sel.isCollapsed) return;
    savedRangeRef.current = range.cloneRange();
    const startEl =
      range.startContainer.nodeType === 3
        ? range.startContainer.parentElement
        : range.startContainer;
    if (!startEl) return;
    const px = parseFloat(window.getComputedStyle(startEl).fontSize);
    if (!Number.isNaN(px)) {
      setSelectionFontSize(Math.round(px));
    }
  }

  function handleToggleLinkBar() {
    if (readOnlyPreview) return;
    if (linkBarOpen) {
      setLinkBarOpen(false);
      return;
    }

    const sel = window.getSelection();
    let targetMatch = null;
    let liveRange = null;

    if (sel && sel.rangeCount > 0) {
      const candidate = sel.getRangeAt(0);
      const found = findPageMatchForNode(candidate.commonAncestorContainer);
      if (found) {
        targetMatch = found;
        liveRange = candidate;
      }
    }

    let anchor = null;
    if (liveRange && targetMatch) {
      anchor = findAnchorAncestor(liveRange.commonAncestorContainer, targetMatch.el);
    } else if (activeAnchorRef.current && findPageMatchForNode(activeAnchorRef.current)) {
      anchor = activeAnchorRef.current;
    }

    const hasSavedRange =
      savedRangeRef.current &&
      !savedRangeRef.current.collapsed &&
      Boolean(findPageMatchForNode(savedRangeRef.current.commonAncestorContainer));

    if (liveRange && !liveRange.collapsed) {
      savedRangeRef.current = liveRange.cloneRange();
    }

    if (anchor) {
      activeAnchorRef.current = anchor;
      setLinkUrl(anchor.getAttribute('href') || '');
      setHasActiveLink(true);
    } else if (hasSavedRange || (liveRange && !liveRange.collapsed)) {
      activeAnchorRef.current = null;
      setLinkUrl('');
      setHasActiveLink(false);
    } else {
      setSaveToast('Select some text before adding a link.');
      setTimeout(() => setSaveToast(''), 2000);
      return;
    }

    setLinkBarOpen(true);
    setTimeout(() => {
      if (linkInputRef.current) {
        linkInputRef.current.focus();
        linkInputRef.current.select();
      }
    }, 30);
  }

  function handleApplyLink() {
    if (readOnlyPreview) return;
    const raw = linkUrl.trim();
    if (!raw) {
      setSaveToast('Enter a valid link address.');
      setTimeout(() => setSaveToast(''), 2000);
      return;
    }

    const lower = raw.toLowerCase();
    if (
      lower.startsWith('javascript:') ||
      lower.startsWith('vbscript:') ||
      lower.startsWith('data:')
    ) {
      setSaveToast('This link type is not allowed.');
      setTimeout(() => setSaveToast(''), 2200);
      return;
    }

    let normalizedUrl = raw;
    if (
      !lower.startsWith('http://') &&
      !lower.startsWith('https://') &&
      !lower.startsWith('mailto:')
    ) {
      if (raw.includes('@') && !raw.includes('/') && !raw.includes(':')) {
        normalizedUrl = 'mailto:' + raw;
      } else {
        normalizedUrl = 'https://' + raw;
      }
    }

    // Editing an existing link directly keeps exact text intact
    if (
      activeAnchorRef.current &&
      findPageMatchForNode(activeAnchorRef.current)
    ) {
      activeAnchorRef.current.setAttribute('href', normalizedUrl);
      activeAnchorRef.current.setAttribute('target', '_blank');
      activeAnchorRef.current.setAttribute('rel', 'noopener noreferrer');
      setLinkUrl(normalizedUrl);
      setHasActiveLink(true);
      setLinkBarOpen(false);
      setSaveToast('Link updated.');
      setTimeout(() => setSaveToast(''), 1800);
      return;
    }

    if (!savedRangeRef.current || savedRangeRef.current.collapsed) {
      setSaveToast('Select some text before adding a link.');
      setTimeout(() => setSaveToast(''), 2000);
      return;
    }

    const match = findPageMatchForNode(savedRangeRef.current.commonAncestorContainer);
    if (!match) {
      setSaveToast('Select some text before adding a link.');
      setTimeout(() => setSaveToast(''), 2000);
      return;
    }

    match.el.focus();
    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
    document.execCommand('createLink', false, normalizedUrl);

    const anchors = match.el.querySelectorAll('a');
    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i];
      const hrefVal = (a.getAttribute('href') || '').trim();
      if (hrefVal) {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
      }
    }

    setHasActiveLink(true);
    setLinkUrl(normalizedUrl);
    setLinkBarOpen(false);
    setSaveToast('Link added.');
    setTimeout(() => setSaveToast(''), 1800);
  }

  function handleRemoveLink() {
    if (readOnlyPreview) return;
    let targetEl = null;
    const sel = window.getSelection();

    if (
      activeAnchorRef.current &&
      findPageMatchForNode(activeAnchorRef.current)
    ) {
      const match = findPageMatchForNode(activeAnchorRef.current);
      targetEl = match.el;
      targetEl.focus();
      const anchorRange = document.createRange();
      anchorRange.selectNodeContents(activeAnchorRef.current);
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(anchorRange);
      }
    } else if (savedRangeRef.current) {
      const match = findPageMatchForNode(savedRangeRef.current.commonAncestorContainer);
      if (match) {
        targetEl = match.el;
        targetEl.focus();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(savedRangeRef.current);
        }
      }
    }

    if (!targetEl) return;
    document.execCommand('unlink', false, null);
    activeAnchorRef.current = null;
    setHasActiveLink(false);
    setLinkUrl('');
    setLinkBarOpen(false);
    setSaveToast('Link removed.');
    setTimeout(() => setSaveToast(''), 1800);
  }

  function handleAddPage() {
    if (readOnlyPreview) return;
    const newId = 'pg-' + nextPageIdRef.current++;
    scrollToPageIdRef.current = newId;
    const nextIndex = editorPages.length;
    setEditorPages([...editorPages, { id: newId, html: '<p><br></p>' }]);
    setActivePageIndex(nextIndex);
    setPagesVersion((prev) => prev + 1);
    setSaveToast('Page ' + (nextIndex + 1) + ' added.');
    setTimeout(() => setSaveToast(''), 1800);
  }

  function handleRemovePage(targetIndex) {
    if (readOnlyPreview || editorPages.length <= 1) return;
    const candidateIdx =
      typeof targetIndex === 'number' ? targetIndex : activePageIndex;
    const removeIdx =
      candidateIdx >= 0 && candidateIdx < editorPages.length
        ? candidateIdx
        : editorPages.length - 1;
    const removed = editorPages[removeIdx];
    if (removed) {
      delete pageRefs.current[removed.id];
      populatedPageIdsRef.current.delete(removed.id);
    }
    const nextPages = [];
    for (let i = 0; i < editorPages.length; i++) {
      if (i !== removeIdx) {
        nextPages.push(editorPages[i]);
      }
    }
    savedRangeRef.current = null;
    activeAnchorRef.current = null;
    setLinkBarOpen(false);
    setLinkUrl('');
    setHasActiveLink(false);
    setEditorPages(nextPages);
    setActivePageIndex(Math.max(0, removeIdx - 1));
    setSaveToast('Page removed');
    setTimeout(() => setSaveToast(''), 1800);
  }

  function adjustSelectedFontSize(delta) {
    if (readOnlyPreview) return;

    const sel = window.getSelection();
    let range = null;
    let targetMatch = null;
    if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
      const liveRange = sel.getRangeAt(0);
      const found = findPageMatchForNode(liveRange.commonAncestorContainer);
      if (found) {
        range = liveRange.cloneRange();
        targetMatch = found;
      }
    }
    if (!range && savedRangeRef.current && !savedRangeRef.current.collapsed) {
      const found = findPageMatchForNode(savedRangeRef.current.commonAncestorContainer);
      if (found) {
        range = savedRangeRef.current.cloneRange();
        targetMatch = found;
      }
    }

    if (!range || !targetMatch) {
      setSaveToast('Select some text to change its size.');
      setTimeout(() => setSaveToast(''), 1800);
      return;
    }

    const activeEl = targetMatch.el;
    const startNode = range.startContainer;
    const endNode = range.endContainer;
    const startOff = range.startOffset;
    const endOff = range.endOffset;

    // Collect every text node touched by the selection BEFORE mutating DOM
    const walker = document.createTreeWalker(
      activeEl,
      NodeFilter.SHOW_TEXT
    );
    const hitNodes = [];
    let current = walker.nextNode();
    while (current) {
      if (range.intersectsNode(current) && current.nodeValue.length > 0) {
        hitNodes.push(current);
      }
      current = walker.nextNode();
    }

    if (hitNodes.length === 0) {
      setSaveToast('Select some text to change its size.');
      setTimeout(() => setSaveToast(''), 1800);
      return;
    }

    // Read base computed font size from the first selected text node
    let measureEl = hitNodes[0].parentElement || activeEl;
    const firstIsStart = hitNodes[0] === startNode;
    const firstIsEnd = hitNodes[0] === endNode;
    const rawFirstLen = firstIsEnd ? endOff : hitNodes[0].nodeValue.length;
    const rawFirstStart = firstIsStart ? startOff : 0;
    if (rawFirstStart >= rawFirstLen && hitNodes.length > 1) {
      measureEl = hitNodes[1].parentElement || activeEl;
    }
    const currentPx =
      parseFloat(window.getComputedStyle(measureEl).fontSize) ||
      editorSettings.fontSize ||
      13;
    const nextPx = Math.max(8, Math.min(48, Math.round(currentPx + delta)));

    // Wrap exact selected slices of each text node in <span style="font-size: Xpx">
    const modifiedNodes = [];
    for (let i = 0; i < hitNodes.length; i++) {
      let node = hitNodes[i];
      const isStart = node === startNode;
      const isEnd = node === endNode;

      const s = isStart ? startOff : 0;
      const e = isEnd ? endOff : node.nodeValue.length;
      if (s >= e) continue;

      if (e < node.nodeValue.length) {
        node.splitText(e);
      }
      if (s > 0) {
        node = node.splitText(s);
      }

      if (node.nodeValue.trim().length === 0 && hitNodes.length > 1) {
        continue;
      }

      const parent = node.parentElement;
      if (
        parent &&
        parent !== activeEl &&
        parent.tagName === 'SPAN' &&
        parent.childNodes.length === 1
      ) {
        parent.style.fontSize = nextPx + 'px';
        modifiedNodes.push(parent);
      } else {
        const span = document.createElement('span');
        span.style.fontSize = nextPx + 'px';
        node.parentNode.insertBefore(span, node);
        span.appendChild(node);
        modifiedNodes.push(span);
      }
    }

    if (modifiedNodes.length > 0 && sel) {
      const newRange = document.createRange();
      newRange.setStartBefore(modifiedNodes[0]);
      newRange.setEndAfter(modifiedNodes[modifiedNodes.length - 1]);
      sel.removeAllRanges();
      sel.addRange(newRange);
      savedRangeRef.current = newRange.cloneRange();
      setSelectionFontSize(nextPx);
    }
  }

  async function handleSaveCurrentResume() {
    if (!activeResumeId) return false;
    const pageHtmlList = [];
    for (let i = 0; i < editorPages.length; i++) {
      const page = editorPages[i];
      const el = pageRefs.current[page.id];
      pageHtmlList.push(el ? el.innerHTML : page.html);
    }
    const latestHtml = pageHtmlList.join('<hr class="resume-page-break" />');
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
        setSaveToast(detail || 'Could not save your resume. Try again.');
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
      setSaveToast('Could not export the PDF. Try again.');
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
            <p>A clean workspace with 10 role-based templates. Pick one and make it yours.</p>
          </div>

          <div className="rb-search-box">
            <Icon name="search" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search resumes by title, role, or company..."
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
              <span>Choose a role template or start with a blank page.</span>
            </div>
            <button
              type="button"
              className="rb-subtle-btn"
              onClick={() => setShowAllTemplates(!showAllTemplates)}
            >
              {showAllTemplates ? 'Show fewer templates' : 'Browse all 10 templates'}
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
                <span className="rb-create-tag">AI-assisted</span>
              </div>
              <div className="rb-template-meta">
                <strong>Create a resume</strong>
                <span>AI-guided setup</span>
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
                  <div className="rb-mini-sheet">
                    <div
                      className="rb-mini-sheet-scale"
                      style={{
                        fontFamily: tpl.defaultFont,
                        fontSize: (tpl.defaultSettings ? tpl.defaultSettings.fontSize : 12.5) + 'px',
                        lineHeight: tpl.defaultSettings ? tpl.defaultSettings.lineHeight : 1.42
                      }}
                      dangerouslySetInnerHTML={{ __html: buildTemplatePreviewHtml(tpl) }}
                    />
                  </div>
                  <div className="rb-template-meta">
                    <strong>{tpl.name}</strong>
                    <span>{tpl.sectionOrderLabel}</span>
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
              <h2>Your resumes</h2>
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
                  <option value="modified">Recently updated</option>
                  <option value="created">Date created</option>
                  <option value="alpha">A to Z</option>
                </select>
              </div>

              <div className="rb-view-toggle" role="group" aria-label="Choose view">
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
                <span>Upload a resume</span>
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
              <p>No matches here. Try another search, or start a fresh resume.</p>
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
                            if (openMenuId === res.id) {
                              setOpenMenuId(null);
                              return;
                            }
                            const rect = e.currentTarget.getBoundingClientRect();
                            const nearViewportBottom = window.innerHeight - rect.bottom < 195;
                            const nearDocBottom =
                              rect.bottom + window.scrollY + 195 >
                              document.documentElement.scrollHeight;
                            setMenuOpenUp(nearViewportBottom || nearDocBottom);
                            setOpenMenuId(res.id);
                          }}
                          aria-label="Resume options"
                        >
                          <Icon name="dots" size={18} />
                        </button>

                        {openMenuId === res.id && (
                          <div
                            className={'rb-action-popover' + (menuOpenUp ? ' open-up' : '')}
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
                              onClick={() => handleDownloadSavedResume(res)}
                            >
                              <Icon name="download" size={16} />
                              <span>Download PDF</span>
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
                          if (openMenuId === res.id) {
                            setOpenMenuId(null);
                            return;
                          }
                          const rect = e.currentTarget.getBoundingClientRect();
                          const nearViewportBottom = window.innerHeight - rect.bottom < 195;
                          const nearDocBottom =
                            rect.bottom + window.scrollY + 195 >
                            document.documentElement.scrollHeight;
                          setMenuOpenUp(nearViewportBottom || nearDocBottom);
                          setOpenMenuId(res.id);
                        }}
                      >
                        <Icon name="dots" size={18} />
                      </button>

                      {openMenuId === res.id && (
                        <div
                          className={'rb-action-popover' + (menuOpenUp ? ' open-up' : '')}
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
                            onClick={() => handleDownloadSavedResume(res)}
                          >
                            <Icon name="download" size={16} />
                            <span>Download PDF</span>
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
                    <span>Open in editor</span>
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
              <span>Back to resumes</span>
            </button>

            <div className="rb-step-pills">
              <span className={wizardStep === 1 ? 'active' : 'done'}>
                1. Role and details
              </span>
              <span className={wizardStep === 2 ? 'active' : ''}>
                2. Look and feel
              </span>
            </div>
          </div>

          {wizardStep === 1 ? (
            <div key="wizard-step-1" className="rb-wizard-card rb-wizard-step-enter">
              <div className="rb-wizard-head">
                <h1>First, what role are you applying for?</h1>
                <p>
                  Add the role, the job post if you have it, and the details we should use to build
                  your resume.
                </p>
              </div>

              <div className="rb-form-grid">
                <label className="rb-field">
                  <span>Target job title</span>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g. Frontend Software Engineer"
                  />
                </label>

                <label className="rb-field">
                  <span>Target company</span>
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
                  <span>Company name</span>
                  <input
                    type="text"
                    value={customCompany}
                    onChange={(e) => setCustomCompany(e.target.value)}
                    placeholder="Enter the company name..."
                  />
                </label>
              )}

              <label className="rb-field">
                <span>Job description (optional, but helpful)</span>
                <textarea
                  rows={4}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the role details and skills from the job post..."
                />
              </label>

              <div className="rb-field">
                <span>Profile details source</span>
                <div className="rb-source-cards">
                  <button
                    type="button"
                    className={contextSource === 'profile' ? 'active' : ''}
                    onClick={() => setContextSource('profile')}
                  >
                    <strong>Your SkillBit profile</strong>
                    <span>Use the details already saved in your profile</span>
                  </button>
                  <button
                    type="button"
                    className={contextSource === 'upload' ? 'active' : ''}
                    onClick={() => {
                      setContextSource('upload');
                      setGenError('');
                    }}
                  >
                    <strong>Upload a resume</strong>
                    <span>Upload a PDF, DOCX, or TXT and tailor it for this role</span>
                  </button>
                  <button
                    type="button"
                    className={contextSource === 'paste' ? 'active' : ''}
                    onClick={() => {
                      setContextSource('paste');
                      setGenError('');
                    }}
                  >
                    <strong>Paste your details</strong>
                    <span>Add experience, projects, or a short bio</span>
                  </button>
                </div>
              </div>

              {contextSource === 'upload' && (
                <div className="rb-field">
                  <span>Upload an existing resume (.pdf, .docx, .txt)</span>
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
                      <span>{wizardUploadFile ? 'Change file' : 'Choose a file'}</span>
                    </button>
                    <span className="sg-empty-note">
                      {wizardUploadFile
                        ? wizardUploadFile.name
                        : 'No file selected. Your uploaded resume will be tailored to the role.'}
                    </span>
                  </div>
                </div>
              )}

              {contextSource === 'paste' && (
                <label className="rb-field">
                  <span>Your experience and highlights</span>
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
                      setGenError('Choose a resume file (.pdf, .docx, or .txt) before continuing.');
                      return;
                    }
                    setGenError('');
                    setWizardStep(2);
                  }}
                >
                  <span>Next: choose a style</span>
                  <Icon name="arrowRight" size={18} />
                </button>
              </div>
            </div>
          ) : (
            <div key="wizard-step-2" className="rb-wizard-card rb-wizard-step-enter">
              <div className="rb-wizard-head">
                <h1>Choose your template and type style</h1>
                <p>You can fine-tune spacing, text size, and heading colors in the editor.</p>
              </div>

              <div className="rb-field">
                <span>Role template (10 available)</span>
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
                        onClick={() => {
                          setSelectedTemplateId(tpl.id);
                          setSelectedAccent(tpl.defaultAccent);
                          if (tpl.defaultFont) {
                            setSelectedFont(tpl.defaultFont);
                          }
                        }}
                      >
                        <strong>{tpl.name}</strong>
                        <span>{tpl.tagline}</span>
                        <span className="rb-tpl-order">{tpl.sectionOrderLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rb-form-grid">
                <div className="rb-field">
                  <span>Heading color</span>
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
                    <label
                      className={
                        'rb-swatch rb-swatch-custom' +
                        (RESUME_ACCENT_SWATCHES.some((sw) => sw.value.toLowerCase() === selectedAccent.toLowerCase())
                          ? ''
                          : ' active')
                      }
                      style={
                        RESUME_ACCENT_SWATCHES.some((sw) => sw.value.toLowerCase() === selectedAccent.toLowerCase())
                          ? undefined
                          : { background: selectedAccent }
                      }
                      title={'Custom color (' + selectedAccent + ')'}
                    >
                      <input
                        type="color"
                        value={selectedAccent}
                        onChange={(e) => setSelectedAccent(e.target.value)}
                        aria-label="Choose a custom heading color"
                      />
                    </label>
                  </div>
                </div>

                <label className="rb-field">
                  <span>Main font</span>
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
                  <span>Build my resume</span>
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
          <h2>Putting your resume together...</h2>
          <p>
            Shaping your experience, checking key terms, and tidying up the layout.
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
            <span>All resumes</span>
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
            <span>{readOnlyPreview ? 'Edit' : 'Preview'}</span>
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
        {/* LEFT COLUMN: Multi-Page Live Editable Document Canvas */}
        <div className="rb-canvas-pane">
          <div className="rb-canvas-scroll">
            <div className="rb-pages-stack">
              {editorPages.map(function (page, idx) {
                return (
                  <React.Fragment key={page.id}>
                    {idx > 0 && (
                      <div
                        className={
                          'rb-page-divider no-print' +
                          (editorSettings.paperSize === 'A4' ? ' paper-a4' : '')
                        }
                      >
                        <span>Page {idx + 1}</span>
                      </div>
                    )}
                    <div
                      className={
                        'rb-page-frame' +
                        (idx === activePageIndex ? ' is-active' : '') +
                        (editorSettings.paperSize === 'A4' ? ' paper-a4' : '')
                      }
                    >
                      <div className="rb-page-badge no-print">
                        {overflowPages[page.id] && (
                          <button
                            type="button"
                            className="rb-page-overflow-pill"
                            onClick={handleReflowPages}
                            title="Move the extra content to the next page"
                          >
                            Overflow · Move to next page
                          </button>
                        )}
                        <span>
                          Page {idx + 1} of {editorPages.length}
                        </span>
                        {editorPages.length > 1 && (
                          <button
                            type="button"
                            className="rb-page-remove-top-btn"
                            disabled={readOnlyPreview}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemovePage(idx);
                            }}
                            title={'Delete page ' + (idx + 1)}
                            aria-label={'Delete page ' + (idx + 1)}
                          >
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                              <path d="M10 11v6" />
                              <path d="M14 11v6" />
                              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                            </svg>
                          </button>
                        )}
                      </div>
                      <div
                        ref={(el) => {
                          if (el) {
                            pageRefs.current[page.id] = el;
                          } else {
                            delete pageRefs.current[page.id];
                          }
                        }}
                        className={
                          'resume-paper ' +
                          (editorSettings.paperSize === 'A4' ? 'paper-a4' : 'paper-letter')
                        }
                        contentEditable={!readOnlyPreview}
                        suppressContentEditableWarning={true}
                        onInput={scheduleOverflowCheck}
                        onMouseDown={() => setActivePageIndex(idx)}
                        onFocus={() => setActivePageIndex(idx)}
                        onMouseUp={() => updateSelectionFontReadout(idx)}
                        onKeyUp={() => updateSelectionFontReadout(idx)}
                        style={{
                          fontFamily: editorSettings.fontFamily,
                          fontSize: editorSettings.fontSize + 'px',
                          lineHeight: editorSettings.lineHeight,
                          padding: editorSettings.marginY + 'px ' + editorSettings.marginX + 'px',
                          '--res-para-gap': editorSettings.paragraphSpacing + 'px',
                          '--res-accent': editorSettings.accentColor
                        }}
                      />
                    </div>
                  </React.Fragment>
                );
              })}

              {!readOnlyPreview && (
                <button
                  type="button"
                  className={
                    'rb-add-page-bottom-btn no-print' +
                    (editorSettings.paperSize === 'A4' ? ' paper-a4' : '')
                  }
                  onClick={handleAddPage}
                >
                  <span>+ Add page</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Minimal Neutral-Gray Formatting & Layout Pane */}
        <aside className="rb-controls-pane no-print">
          <div className="rb-controls-scroll">
            {/* Quick Text Formatting & History */}
            <div className="rb-control-card">
              <div className="rb-control-title">Text formatting</div>
              <div className="rb-btn-row-5">
                <button
                  type="button"
                  className="rb-tool-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runFormatCommand('bold')}
                  title="Bold"
                >
                  <strong>B</strong>
                </button>
                <button
                  type="button"
                  className="rb-tool-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runFormatCommand('italic')}
                  title="Italic"
                >
                  <em>I</em>
                </button>
                <button
                  type="button"
                  className="rb-tool-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runFormatCommand('underline')}
                  title="Underline"
                >
                  <span style={{ textDecoration: 'underline' }}>U</span>
                </button>
                <button
                  type="button"
                  className="rb-tool-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runFormatCommand('undo')}
                  title="Undo"
                >
                  <Icon name="undo" size={17} />
                </button>
                <button
                  type="button"
                  className="rb-tool-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runFormatCommand('redo')}
                  title="Redo"
                >
                  <Icon name="redo" size={17} />
                </button>
              </div>

              <div className="rb-fontsize-bar">
                <span className="rb-fontsize-label">Text Size</span>
                <div className="rb-fontsize-stepper" role="group" aria-label="Selected text font size">
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => adjustSelectedFontSize(-1)}
                    title="Make selected text smaller"
                  >
                    A−
                  </button>
                  <span className="rb-fontsize-value">
                    {selectionFontSize ? selectionFontSize + 'px' : 'Auto'}
                  </span>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => adjustSelectedFontSize(1)}
                    title="Make selected text larger"
                  >
                    A+
                  </button>
                </div>
              </div>

              <div className="rb-btn-row-4" style={{ marginTop: '10px' }}>
                <button
                  type="button"
                  className="rb-tool-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runFormatCommand('justifyLeft')}
                  title="Align left"
                >
                  <Icon name="alignLeft" size={17} />
                </button>
                <button
                  type="button"
                  className="rb-tool-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runFormatCommand('justifyCenter')}
                  title="Align center"
                >
                  <Icon name="alignCenter" size={17} />
                </button>
                <button
                  type="button"
                  className="rb-tool-btn"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runFormatCommand('justifyRight')}
                  title="Align right"
                >
                  <Icon name="alignRight" size={17} />
                </button>
                <button
                  type="button"
                  className="rb-tool-btn"
                  onMouseDown={(e) => e.preventDefault()}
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
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runFormatCommand('insertUnorderedList')}
                >
                  <span>• Bulleted list</span>
                </button>
                <button
                  type="button"
                  className="rb-tool-btn labeled"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runFormatCommand('insertOrderedList')}
                >
                  <span>1. Numbered list</span>
                </button>
              </div>

              <button
                type="button"
                className={
                  'rb-tool-btn labeled rb-link-toggle-btn' + (linkBarOpen || hasActiveLink ? ' active' : '')
                }
                style={{ marginTop: '10px', width: '100%' }}
                disabled={readOnlyPreview}
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleToggleLinkBar}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
                <span>{hasActiveLink ? 'Edit link' : 'Add link'}</span>
              </button>

              {linkBarOpen && (
                <div className="rb-link-bar">
                  <input
                    ref={linkInputRef}
                    type="url"
                    placeholder="https://example.com or mailto:..."
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleApplyLink();
                      } else if (e.key === 'Escape') {
                        setLinkBarOpen(false);
                      }
                    }}
                    aria-label="Link address"
                  />
                  <div className="rb-link-bar-actions">
                    <button
                      type="button"
                      className="rb-link-apply-btn"
                      onClick={handleApplyLink}
                    >
                      Apply
                    </button>
                    {hasActiveLink && (
                      <button
                        type="button"
                        className="rb-link-unlink-btn"
                        onClick={handleRemoveLink}
                      >
                        Remove link
                      </button>
                    )}
                    <button
                      type="button"
                      className="rb-link-close-btn"
                      onClick={() => setLinkBarOpen(false)}
                      title="Close"
                    >
                      ×
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Typography */}
            <div className="rb-control-card">
              <div className="rb-control-title">Type and color</div>

              <label className="rb-mini-field">
                <span>Font Family</span>
                <select
                  value={editorSettings.fontFamily}
                  onChange={(e) => updateSetting('fontFamily', e.target.value)}
                >
                  {RESUME_FONTS.map(function (f) {
                    return (
                      <option
                        key={f.label}
                        value={f.value}
                        style={{ fontFamily: f.value }}
                      >
                        {f.label}
                      </option>
                    );
                  })}
                </select>
              </label>

              <div className="rb-mini-field" style={{ marginTop: '14px' }}>
                <span>Text and heading color</span>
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
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => applyColorOption(sw.value)}
                      />
                    );
                  })}
                  <label
                    className={
                      'rb-swatch rb-swatch-custom' +
                      (RESUME_ACCENT_SWATCHES.some(
                        (sw) => sw.value.toLowerCase() === editorSettings.accentColor.toLowerCase()
                      )
                        ? ''
                        : ' active')
                    }
                    style={
                      RESUME_ACCENT_SWATCHES.some(
                        (sw) => sw.value.toLowerCase() === editorSettings.accentColor.toLowerCase()
                      )
                        ? undefined
                        : { background: editorSettings.accentColor }
                    }
                    title={'Custom color (' + editorSettings.accentColor + ')'}
                  >
                    <input
                      type="color"
                      value={editorSettings.accentColor}
                      onChange={(e) => applyColorOption(e.target.value)}
                      aria-label="Choose a custom text or heading color"
                    />
                  </label>
                </div>
                <span className="rb-color-hint">
                  Changes the selected text, or headings when nothing is selected.
                </span>
              </div>

              <div style={{ marginTop: '16px' }}>
                <ThickSlider
                  label="Font size"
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
                  label="Line height"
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
              <div className="rb-control-title">Page layout and margins</div>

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

              <div className="rb-pages-control">
                <div className="rb-pages-head">
                  <span>Pages</span>
                  <span className="rb-pages-count">{editorPages.length}</span>
                </div>
                {Object.keys(overflowPages).length > 0 && (
                  <button
                    type="button"
                    className="rb-tool-btn labeled rb-reflow-btn"
                    disabled={readOnlyPreview}
                    onClick={handleReflowPages}
                  >
                    <span>Fit content and split pages</span>
                  </button>
                )}
              </div>

              <div style={{ marginTop: '16px' }}>
                <ThickSlider
                  label="Side margins"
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
                  label="Top and bottom margins"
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
                  label="Paragraph spacing"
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
