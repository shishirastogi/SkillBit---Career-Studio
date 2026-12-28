import React, { useState } from 'react';
import api, { isLiveBackendEnabled } from './api.js';
import { Icon } from './ui.jsx';

export default function Profile({
  profile,
  setProfile,
  resumes = [],
  loadingWorkspace = false,
  onOpenResumes
}) {
  const [newSkill, setNewSkill] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  function updateField(key, value) {
    setProfile({ ...profile, [key]: value });
  }

  function handleAddSkill(e) {
    e.preventDefault();
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (profile.skills.indexOf(trimmed) === -1) {
      setProfile({ ...profile, skills: [...profile.skills, trimmed] });
    }
    setNewSkill('');
  }

  function handleRemoveSkill(skillName) {
    const next = [];
    for (let i = 0; i < profile.skills.length; i++) {
      if (profile.skills[i] !== skillName) {
        next.push(profile.skills[i]);
      }
    }
    setProfile({ ...profile, skills: next });
  }

  function handleAddExperience() {
    const item = {
      id: 'exp-' + Date.now(),
      role: 'New Role Title',
      company: 'Company Name',
      period: '2026 – Present',
      location: 'Remote',
      bullets: ['Describe your key measurable contribution here.']
    };
    setProfile({ ...profile, experience: [item, ...profile.experience] });
  }

  function updateExperience(id, key, value) {
    const next = [];
    for (let i = 0; i < profile.experience.length; i++) {
      const exp = profile.experience[i];
      if (exp.id === id) {
        next.push({ ...exp, [key]: value });
      } else {
        next.push(exp);
      }
    }
    setProfile({ ...profile, experience: next });
  }

  function removeExperience(id) {
    const next = [];
    for (let i = 0; i < profile.experience.length; i++) {
      if (profile.experience[i].id !== id) {
        next.push(profile.experience[i]);
      }
    }
    setProfile({ ...profile, experience: next });
  }

  function handleAddProject() {
    const item = {
      id: 'proj-' + Date.now(),
      name: 'New Project',
      tech: 'React, FastAPI',
      description: 'Short summary of what you built and its impact.'
    };
    setProfile({ ...profile, projects: [item, ...profile.projects] });
  }

  function updateProject(id, key, value) {
    const next = [];
    for (let i = 0; i < profile.projects.length; i++) {
      const p = profile.projects[i];
      if (p.id === id) {
        next.push({ ...p, [key]: value });
      } else {
        next.push(p);
      }
    }
    setProfile({ ...profile, projects: next });
  }

  function removeProject(id) {
    const next = [];
    for (let i = 0; i < profile.projects.length; i++) {
      if (profile.projects[i].id !== id) {
        next.push(profile.projects[i]);
      }
    }
    setProfile({ ...profile, projects: next });
  }

  async function handleSaveBanner() {
    setErrorMsg('');
    if (!isLiveBackendEnabled()) {
      setSavedNotice('Profile synced with Resume Builder & Skill Gap');
      setTimeout(() => setSavedNotice(''), 2400);
      return;
    }

    setSaving(true);
    try {
      const res = await api.put('/profile', profile);
      if (res.data) {
        setProfile(res.data);
      }
      setSavedNotice('Profile saved to your account');
      setTimeout(() => setSavedNotice(''), 2400);
    } catch (err) {
      const detail = err.response && err.response.data && err.response.data.detail;
      setErrorMsg(detail || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="pf-workspace">
      <div className="page-header">
        <div>
          <h1>User Profile</h1>
          <p>
            Your master career record. Every update feeds directly into AI Resume Builder and Job
            Analysis.
          </p>
        </div>

        <div className="page-header-actions">
          {savedNotice && <span className="sync-badge">{savedNotice}</span>}
          {errorMsg && <span className="form-error">{errorMsg}</span>}
          <button
            type="button"
            className="primary-royal-btn compact"
            onClick={handleSaveBanner}
            disabled={saving}
          >
            <Icon name="check" size={17} />
            <span>{saving ? 'Saving...' : 'Save Profile'}</span>
          </button>
        </div>
      </div>

      <div className="pf-grid">
        {/* Personal Info */}
        <section className="pf-card">
          <h3>Personal Details</h3>
          <div className="pf-two-col">
            <label className="sg-field">
              <span>Full Name</span>
              <input
                type="text"
                value={profile.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
              />
            </label>
            <label className="sg-field">
              <span>Headline / Target Role</span>
              <input
                type="text"
                value={profile.headline}
                onChange={(e) => updateField('headline', e.target.value)}
              />
            </label>
            <label className="sg-field">
              <span>Email</span>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => updateField('email', e.target.value)}
              />
            </label>
            <label className="sg-field">
              <span>Phone</span>
              <input
                type="text"
                value={profile.phone}
                onChange={(e) => updateField('phone', e.target.value)}
              />
            </label>
            <label className="sg-field">
              <span>Location</span>
              <input
                type="text"
                value={profile.location}
                onChange={(e) => updateField('location', e.target.value)}
              />
            </label>
            <label className="sg-field">
              <span>Portfolio Website</span>
              <input
                type="text"
                value={profile.website}
                onChange={(e) => updateField('website', e.target.value)}
              />
            </label>
          </div>

          <label className="sg-field" style={{ marginTop: '14px' }}>
            <span>Professional Summary</span>
            <textarea
              rows={3}
              value={profile.summary}
              onChange={(e) => updateField('summary', e.target.value)}
            />
          </label>
        </section>

        {/* Skills */}
        <section className="pf-card">
          <h3>Skills ({profile.skills.length})</h3>
          <form className="pf-skill-add" onSubmit={handleAddSkill}>
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="Add a skill (e.g., Docker, GraphQL, Figma)..."
            />
            <button type="submit" className="primary-royal-btn compact">
              Add
            </button>
          </form>

          <div className="pf-skill-chips">
            {profile.skills.map(function (skill) {
              return (
                <span key={skill} className="pf-chip">
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    aria-label={'Remove ' + skill}
                  >
                    ×
                  </button>
                </span>
              );
            })}
          </div>
        </section>

        {/* Experience */}
        <section className="pf-card">
          <div className="pf-card-head">
            <h3>Work Experience</h3>
            <button type="button" className="rb-subtle-btn" onClick={handleAddExperience}>
              + Add Role
            </button>
          </div>

          <div className="pf-stack">
            {profile.experience.map(function (exp) {
              return (
                <div key={exp.id} className="pf-subcard">
                  <div className="pf-two-col">
                    <label className="sg-field">
                      <span>Role</span>
                      <input
                        type="text"
                        value={exp.role}
                        onChange={(e) => updateExperience(exp.id, 'role', e.target.value)}
                      />
                    </label>
                    <label className="sg-field">
                      <span>Company</span>
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) => updateExperience(exp.id, 'company', e.target.value)}
                      />
                    </label>
                    <label className="sg-field">
                      <span>Period</span>
                      <input
                        type="text"
                        value={exp.period}
                        onChange={(e) => updateExperience(exp.id, 'period', e.target.value)}
                      />
                    </label>
                    <label className="sg-field">
                      <span>Location</span>
                      <input
                        type="text"
                        value={exp.location}
                        onChange={(e) => updateExperience(exp.id, 'location', e.target.value)}
                      />
                    </label>
                  </div>

                  <label className="sg-field" style={{ marginTop: '10px' }}>
                    <span>Impact Bullets (one per line)</span>
                    <textarea
                      rows={3}
                      value={exp.bullets.join('\n')}
                      onChange={(e) =>
                        updateExperience(
                          exp.id,
                          'bullets',
                          e.target.value.split('\n').filter((line) => line.trim() !== '')
                        )
                      }
                    />
                  </label>

                  <div className="pf-subcard-foot">
                    <button
                      type="button"
                      className="inline-danger-btn"
                      onClick={() => removeExperience(exp.id)}
                    >
                      Remove role
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Projects */}
        <section className="pf-card">
          <div className="pf-card-head">
            <h3>Projects</h3>
            <button type="button" className="rb-subtle-btn" onClick={handleAddProject}>
              + Add Project
            </button>
          </div>

          <div className="pf-stack">
            {profile.projects.map(function (proj) {
              return (
                <div key={proj.id} className="pf-subcard">
                  <div className="pf-two-col">
                    <label className="sg-field">
                      <span>Project Name</span>
                      <input
                        type="text"
                        value={proj.name}
                        onChange={(e) => updateProject(proj.id, 'name', e.target.value)}
                      />
                    </label>
                    <label className="sg-field">
                      <span>Tech Stack</span>
                      <input
                        type="text"
                        value={proj.tech}
                        onChange={(e) => updateProject(proj.id, 'tech', e.target.value)}
                      />
                    </label>
                  </div>

                  <label className="sg-field" style={{ marginTop: '10px' }}>
                    <span>Description</span>
                    <textarea
                      rows={2}
                      value={proj.description}
                      onChange={(e) => updateProject(proj.id, 'description', e.target.value)}
                    />
                  </label>

                  <div className="pf-subcard-foot">
                    <button
                      type="button"
                      className="inline-danger-btn"
                      onClick={() => removeProject(proj.id)}
                    >
                      Remove project
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Saved Resumes from Account */}
        <section className="pf-card">
          <div className="pf-card-head">
            <h3>Saved Resumes ({resumes.length})</h3>
            {onOpenResumes && (
              <button type="button" className="rb-subtle-btn" onClick={onOpenResumes}>
                Open Resume Builder
              </button>
            )}
          </div>

          <div className="pf-stack">
            {loadingWorkspace ? (
              <p className="sg-empty-note">Loading saved resumes...</p>
            ) : resumes.length === 0 ? (
              <p className="sg-empty-note">
                No saved resumes yet. Create or upload one in Resume Builder.
              </p>
            ) : (
              resumes.map(function (item) {
                const updatedText = item.updatedAt
                  ? new Date(item.updatedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })
                  : '';
                return (
                  <div key={item.id} className="pf-subcard">
                    <div className="pf-card-head" style={{ marginBottom: 0 }}>
                      <div>
                        <strong>{item.title}</strong>
                        <p className="sg-empty-note" style={{ margin: '4px 0 0' }}>
                          {item.role || 'General'} · {item.company || 'General'}
                          {updatedText ? ' · Updated ' + updatedText : ''}
                        </p>
                      </div>
                      {onOpenResumes && (
                        <button
                          type="button"
                          className="rb-subtle-btn"
                          onClick={onOpenResumes}
                        >
                          View
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
