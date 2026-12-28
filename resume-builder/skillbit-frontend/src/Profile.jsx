import React, { useState } from 'react';
import api, { isLiveBackendEnabled } from './api.js';
import { Icon } from './ui.jsx';

const LANGUAGE_LEVELS = [
  'Native',
  'Fluent',
  'Professional',
  'Conversational',
  'Basic'
];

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

  const skills = profile.skills || [];
  const experience = profile.experience || [];
  const education = profile.education || [];
  const projects = profile.projects || [];
  const certifications = profile.certifications || [];
  const achievements = profile.achievements || [];
  const languages = profile.languages || [];
  const volunteering = profile.volunteering || [];
  const publications = profile.publications || [];

  function updateField(key, value) {
    setProfile({ ...profile, [key]: value });
  }

  function handleAddSkill(e) {
    e.preventDefault();
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (skills.indexOf(trimmed) === -1) {
      setProfile({ ...profile, skills: [...skills, trimmed] });
    }
    setNewSkill('');
  }

  function handleRemoveSkill(skillName) {
    const next = [];
    for (let i = 0; i < skills.length; i++) {
      if (skills[i] !== skillName) next.push(skills[i]);
    }
    setProfile({ ...profile, skills: next });
  }

  function handleAddExperience() {
    const item = {
      id: 'exp-' + Date.now(),
      role: 'Your role',
      company: 'Company name',
      period: '2026 – Present',
      location: 'Remote',
      bullets: ['What did you improve, build, or make easier? Add a result if you can.']
    };
    setProfile({ ...profile, experience: [item, ...experience] });
  }

  function updateExperience(id, key, value) {
    const next = [];
    for (let i = 0; i < experience.length; i++) {
      const exp = experience[i];
      next.push(exp.id === id ? { ...exp, [key]: value } : exp);
    }
    setProfile({ ...profile, experience: next });
  }

  function removeExperience(id) {
    const next = [];
    for (let i = 0; i < experience.length; i++) {
      if (experience[i].id !== id) next.push(experience[i]);
    }
    setProfile({ ...profile, experience: next });
  }

  function handleAddEducation() {
    const item = {
      id: 'edu-' + Date.now(),
      degree: 'Degree or program',
      institution: 'University or institute',
      period: '2022 – 2026',
      details: 'GPA, honors, or relevant coursework'
    };
    setProfile({ ...profile, education: [item, ...education] });
  }

  function updateEducation(id, key, value) {
    const next = [];
    for (let i = 0; i < education.length; i++) {
      const edu = education[i];
      next.push(edu.id === id ? { ...edu, [key]: value } : edu);
    }
    setProfile({ ...profile, education: next });
  }

  function removeEducation(id) {
    const next = [];
    for (let i = 0; i < education.length; i++) {
      if (education[i].id !== id) next.push(education[i]);
    }
    setProfile({ ...profile, education: next });
  }

  function handleAddProject() {
    const item = {
      id: 'proj-' + Date.now(),
      name: 'New Project',
      tech: 'React, FastAPI',
      description: 'What did you build, how did you build it, and what changed because of it?'
    };
    setProfile({ ...profile, projects: [item, ...projects] });
  }

  function updateProject(id, key, value) {
    const next = [];
    for (let i = 0; i < projects.length; i++) {
      const p = projects[i];
      next.push(p.id === id ? { ...p, [key]: value } : p);
    }
    setProfile({ ...profile, projects: next });
  }

  function removeProject(id) {
    const next = [];
    for (let i = 0; i < projects.length; i++) {
      if (projects[i].id !== id) next.push(projects[i]);
    }
    setProfile({ ...profile, projects: next });
  }

  function handleAddCertification() {
    const item = {
      id: 'cert-' + Date.now(),
      name: 'Certification or license name',
      issuer: 'Issuing organization',
      year: '2026'
    };
    setProfile({ ...profile, certifications: [item, ...certifications] });
  }

  function updateCertification(id, key, value) {
    const next = [];
    for (let i = 0; i < certifications.length; i++) {
      const cert = certifications[i];
      next.push(cert.id === id ? { ...cert, [key]: value } : cert);
    }
    setProfile({ ...profile, certifications: next });
  }

  function removeCertification(id) {
    const next = [];
    for (let i = 0; i < certifications.length; i++) {
      if (certifications[i].id !== id) next.push(certifications[i]);
    }
    setProfile({ ...profile, certifications: next });
  }

  function handleAddAchievement() {
    const item = {
      id: 'ach-' + Date.now(),
      title: 'Award or Recognition',
      issuer: 'Organization / Event',
      year: '2026',
      description: 'What did you do to earn it? Add the result or impact.'
    };
    setProfile({ ...profile, achievements: [item, ...achievements] });
  }

  function updateAchievement(id, key, value) {
    const next = [];
    for (let i = 0; i < achievements.length; i++) {
      const ach = achievements[i];
      next.push(ach.id === id ? { ...ach, [key]: value } : ach);
    }
    setProfile({ ...profile, achievements: next });
  }

  function removeAchievement(id) {
    const next = [];
    for (let i = 0; i < achievements.length; i++) {
      if (achievements[i].id !== id) next.push(achievements[i]);
    }
    setProfile({ ...profile, achievements: next });
  }

  function handleAddLanguage() {
    const item = {
      id: 'lang-' + Date.now(),
      name: '',
      proficiency: 'Professional'
    };
    setProfile({ ...profile, languages: [...languages, item] });
  }

  function updateLanguage(id, key, value) {
    const next = [];
    for (let i = 0; i < languages.length; i++) {
      const lang = languages[i];
      next.push(lang.id === id ? { ...lang, [key]: value } : lang);
    }
    setProfile({ ...profile, languages: next });
  }

  function removeLanguage(id) {
    const next = [];
    for (let i = 0; i < languages.length; i++) {
      if (languages[i].id !== id) next.push(languages[i]);
    }
    setProfile({ ...profile, languages: next });
  }

  function handleAddVolunteering() {
    const item = {
      id: 'vol-' + Date.now(),
      role: 'Volunteer role',
      organization: 'Organization or club',
      period: '2025 – Present',
      description: 'What did you lead, support, or help improve?'
    };
    setProfile({ ...profile, volunteering: [item, ...volunteering] });
  }

  function updateVolunteering(id, key, value) {
    const next = [];
    for (let i = 0; i < volunteering.length; i++) {
      const vol = volunteering[i];
      next.push(vol.id === id ? { ...vol, [key]: value } : vol);
    }
    setProfile({ ...profile, volunteering: next });
  }

  function removeVolunteering(id) {
    const next = [];
    for (let i = 0; i < volunteering.length; i++) {
      if (volunteering[i].id !== id) next.push(volunteering[i]);
    }
    setProfile({ ...profile, volunteering: next });
  }

  function handleAddPublication() {
    const item = {
      id: 'pub-' + Date.now(),
      title: 'Paper, article, or research title',
      venue: 'Journal, conference, or platform',
      year: '2026',
      url: ''
    };
    setProfile({ ...profile, publications: [item, ...publications] });
  }

  function updatePublication(id, key, value) {
    const next = [];
    for (let i = 0; i < publications.length; i++) {
      const pub = publications[i];
      next.push(pub.id === id ? { ...pub, [key]: value } : pub);
    }
    setProfile({ ...profile, publications: next });
  }

  function removePublication(id) {
    const next = [];
    for (let i = 0; i < publications.length; i++) {
      if (publications[i].id !== id) next.push(publications[i]);
    }
    setProfile({ ...profile, publications: next });
  }

  async function handleSaveBanner() {
    setErrorMsg('');
    if (!isLiveBackendEnabled()) {
      setSavedNotice('Profile is ready to use in Resume Builder and Job Match.');
      setTimeout(() => setSavedNotice(''), 2400);
      return;
    }

    setSaving(true);
    try {
      const res = await api.put('/profile', profile);
      if (res.data) {
        setProfile(res.data);
      }
      setSavedNotice('Profile saved.');
      setTimeout(() => setSavedNotice(''), 2400);
    } catch (err) {
      const detail = err.response && err.response.data && err.response.data.detail;
      setErrorMsg(detail || 'Could not save your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="pf-workspace">
      <div className="page-header">
        <div>
          <h1>Career Profile</h1>
          <p>
            Your career details, all in one place. Reuse them in your resumes and job match
            reports.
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
            <span>{saving ? 'Saving...' : 'Save profile'}</span>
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
                value={profile.fullName || ''}
                onChange={(e) => updateField('fullName', e.target.value)}
              />
            </label>
            <label className="sg-field">
              <span>Headline or target role</span>
              <input
                type="text"
                value={profile.headline || ''}
                onChange={(e) => updateField('headline', e.target.value)}
              />
            </label>
            <label className="sg-field">
              <span>Email</span>
              <input
                type="email"
                value={profile.email || ''}
                onChange={(e) => updateField('email', e.target.value)}
              />
            </label>
            <label className="sg-field">
              <span>Phone</span>
              <input
                type="text"
                value={profile.phone || ''}
                onChange={(e) => updateField('phone', e.target.value)}
              />
            </label>
            <label className="sg-field">
              <span>Location</span>
              <input
                type="text"
                value={profile.location || ''}
                onChange={(e) => updateField('location', e.target.value)}
              />
            </label>
            <label className="sg-field">
              <span>Portfolio website</span>
              <input
                type="text"
                value={profile.website || ''}
                placeholder="yourportfolio.com"
                onChange={(e) => updateField('website', e.target.value)}
              />
            </label>
            <label className="sg-field">
              <span>LinkedIn URL</span>
              <input
                type="text"
                value={profile.linkedin || ''}
                placeholder="linkedin.com/in/yourname"
                onChange={(e) => updateField('linkedin', e.target.value)}
              />
            </label>
            <label className="sg-field">
              <span>GitHub URL</span>
              <input
                type="text"
                value={profile.github || ''}
                placeholder="github.com/yourname"
                onChange={(e) => updateField('github', e.target.value)}
              />
            </label>
          </div>

          <label className="sg-field" style={{ marginTop: '14px' }}>
            <span>Professional Summary</span>
            <textarea
              rows={3}
              value={profile.summary || ''}
              onChange={(e) => updateField('summary', e.target.value)}
            />
          </label>
        </section>

        {/* Skills */}
        <section className="pf-card">
          <h3>Skills ({skills.length})</h3>
          <form className="pf-skill-add" onSubmit={handleAddSkill}>
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="Add a skill (e.g. Docker, GraphQL, Figma)..."
            />
            <button type="submit" className="primary-royal-btn compact">
              Add
            </button>
          </form>

          <div className="pf-skill-chips">
            {skills.map(function (skill) {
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
            <h3>Work Experience ({experience.length})</h3>
            <button type="button" className="rb-subtle-btn" onClick={handleAddExperience}>
              + Add Role
            </button>
          </div>

          <div className="pf-stack">
            {experience.length === 0 ? (
              <p className="sg-empty-note pf-empty-note">
                No experience added yet. Add a job, internship, or freelance project when you are
                ready.
              </p>
            ) : (
              experience.map(function (exp) {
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
                      <span>Key contributions (one per line)</span>
                      <textarea
                        rows={3}
                        value={(exp.bullets || []).join('\n')}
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
              })
            )}
          </div>
        </section>

        {/* Education */}
        <section className="pf-card">
          <div className="pf-card-head">
            <h3>Education ({education.length})</h3>
            <button type="button" className="rb-subtle-btn" onClick={handleAddEducation}>
              + Add Education
            </button>
          </div>

          <div className="pf-stack">
            {education.length === 0 ? (
              <p className="sg-empty-note pf-empty-note">
                No education added yet. Add your degree, institution, and any relevant coursework
                or honors.
              </p>
            ) : (
              education.map(function (edu) {
                return (
                  <div key={edu.id} className="pf-subcard">
                    <div className="pf-two-col">
                      <label className="sg-field">
                        <span>Degree or program</span>
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                        />
                      </label>
                      <label className="sg-field">
                        <span>Institution</span>
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) => updateEducation(edu.id, 'institution', e.target.value)}
                        />
                      </label>
                      <label className="sg-field">
                        <span>Period</span>
                        <input
                          type="text"
                          value={edu.period}
                          onChange={(e) => updateEducation(edu.id, 'period', e.target.value)}
                        />
                      </label>
                      <label className="sg-field">
                        <span>GPA / Honors / Details</span>
                        <input
                          type="text"
                          value={edu.details || ''}
                          onChange={(e) => updateEducation(edu.id, 'details', e.target.value)}
                        />
                      </label>
                    </div>

                    <div className="pf-subcard-foot">
                      <button
                        type="button"
                        className="inline-danger-btn"
                        onClick={() => removeEducation(edu.id)}
                      >
                        Remove education
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Projects */}
        <section className="pf-card">
          <div className="pf-card-head">
            <h3>Projects ({projects.length})</h3>
            <button type="button" className="rb-subtle-btn" onClick={handleAddProject}>
              + Add Project
            </button>
          </div>

          <div className="pf-stack">
            {projects.length === 0 ? (
              <p className="sg-empty-note pf-empty-note">
                No projects yet. Add an app, case study, or anything you are proud to show.
              </p>
            ) : (
              projects.map(function (proj) {
                return (
                  <div key={proj.id} className="pf-subcard">
                    <div className="pf-two-col">
                      <label className="sg-field">
                        <span>Project name</span>
                        <input
                          type="text"
                          value={proj.name}
                          onChange={(e) => updateProject(proj.id, 'name', e.target.value)}
                        />
                      </label>
                      <label className="sg-field">
                        <span>Tech stack or tools</span>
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
              })
            )}
          </div>
        </section>

        {/* Certifications & Licenses */}
        <section className="pf-card">
          <div className="pf-card-head">
            <h3>Certifications &amp; Licenses ({certifications.length})</h3>
            <button type="button" className="rb-subtle-btn" onClick={handleAddCertification}>
              + Add Certification
            </button>
          </div>

          <div className="pf-stack">
            {certifications.length === 0 ? (
              <p className="sg-empty-note pf-empty-note">
                No certifications yet. Add professional licenses, industry certificates, or course
                credentials.
              </p>
            ) : (
              certifications.map(function (cert) {
                return (
                  <div key={cert.id} className="pf-subcard">
                    <div className="pf-three-col">
                      <label className="sg-field">
                        <span>Certification or license</span>
                        <input
                          type="text"
                          value={cert.name}
                          onChange={(e) => updateCertification(cert.id, 'name', e.target.value)}
                        />
                      </label>
                      <label className="sg-field">
                        <span>Issued by</span>
                        <input
                          type="text"
                          value={cert.issuer || ''}
                          onChange={(e) => updateCertification(cert.id, 'issuer', e.target.value)}
                        />
                      </label>
                      <label className="sg-field">
                        <span>Year</span>
                        <input
                          type="text"
                          value={cert.year || ''}
                          placeholder="2026"
                          onChange={(e) => updateCertification(cert.id, 'year', e.target.value)}
                        />
                      </label>
                    </div>

                    <div className="pf-subcard-foot">
                      <button
                        type="button"
                        className="inline-danger-btn"
                        onClick={() => removeCertification(cert.id)}
                      >
                        Remove certification
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Achievements & Awards */}
        <section className="pf-card">
          <div className="pf-card-head">
            <h3>Achievements &amp; Awards ({achievements.length})</h3>
            <button type="button" className="rb-subtle-btn" onClick={handleAddAchievement}>
              + Add Achievement
            </button>
          </div>

          <div className="pf-stack">
            {achievements.length === 0 ? (
              <p className="sg-empty-note pf-empty-note">
                Add hackathons, scholarships, competition results, or recognition at work.
              </p>
            ) : (
              achievements.map(function (ach) {
                return (
                  <div key={ach.id} className="pf-subcard">
                    <div className="pf-three-col">
                      <label className="sg-field">
                        <span>Title</span>
                        <input
                          type="text"
                          value={ach.title}
                          onChange={(e) => updateAchievement(ach.id, 'title', e.target.value)}
                        />
                      </label>
                      <label className="sg-field">
                        <span>Organization or event</span>
                        <input
                          type="text"
                          value={ach.issuer || ''}
                          onChange={(e) => updateAchievement(ach.id, 'issuer', e.target.value)}
                        />
                      </label>
                      <label className="sg-field">
                        <span>Year</span>
                        <input
                          type="text"
                          value={ach.year || ''}
                          placeholder="2026"
                          onChange={(e) => updateAchievement(ach.id, 'year', e.target.value)}
                        />
                      </label>
                    </div>

                    <label className="sg-field" style={{ marginTop: '10px' }}>
                      <span>Details</span>
                      <textarea
                        rows={2}
                        value={ach.description || ''}
                        onChange={(e) => updateAchievement(ach.id, 'description', e.target.value)}
                      />
                    </label>

                    <div className="pf-subcard-foot">
                      <button
                        type="button"
                        className="inline-danger-btn"
                        onClick={() => removeAchievement(ach.id)}
                      >
                        Remove achievement
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Languages */}
        <section className="pf-card">
          <div className="pf-card-head">
            <h3>Languages ({languages.length})</h3>
            <button type="button" className="rb-subtle-btn" onClick={handleAddLanguage}>
              + Add Language
            </button>
          </div>

          <div className="pf-stack">
            {languages.length === 0 ? (
              <p className="sg-empty-note pf-empty-note">
                Add the languages you speak and your comfort level in each.
              </p>
            ) : (
              languages.map(function (lang) {
                return (
                  <div key={lang.id} className="pf-subcard">
                    <div className="pf-two-col">
                      <label className="sg-field">
                        <span>Language</span>
                        <input
                          type="text"
                          value={lang.name}
                          placeholder="e.g. English, Hindi, Spanish"
                          onChange={(e) => updateLanguage(lang.id, 'name', e.target.value)}
                        />
                      </label>
                      <label className="sg-field">
                        <span>Proficiency</span>
                        <select
                          value={lang.proficiency || 'Professional'}
                          onChange={(e) => updateLanguage(lang.id, 'proficiency', e.target.value)}
                        >
                          {LANGUAGE_LEVELS.map(function (level) {
                            return (
                              <option key={level} value={level}>
                                {level}
                              </option>
                            );
                          })}
                        </select>
                      </label>
                    </div>

                    <div className="pf-subcard-foot">
                      <button
                        type="button"
                        className="inline-danger-btn"
                        onClick={() => removeLanguage(lang.id)}
                      >
                        Remove language
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Volunteering & Leadership */}
        <section className="pf-card">
          <div className="pf-card-head">
            <h3>Volunteering &amp; Leadership ({volunteering.length})</h3>
            <button type="button" className="rb-subtle-btn" onClick={handleAddVolunteering}>
              + Add Experience
            </button>
          </div>

          <div className="pf-stack">
            {volunteering.length === 0 ? (
              <p className="sg-empty-note pf-empty-note">
                Add club roles, mentoring, volunteering, or community work.
              </p>
            ) : (
              volunteering.map(function (vol) {
                return (
                  <div key={vol.id} className="pf-subcard">
                    <div className="pf-three-col">
                      <label className="sg-field">
                        <span>Role</span>
                        <input
                          type="text"
                          value={vol.role}
                          onChange={(e) => updateVolunteering(vol.id, 'role', e.target.value)}
                        />
                      </label>
                      <label className="sg-field">
                        <span>Organization</span>
                        <input
                          type="text"
                          value={vol.organization}
                          onChange={(e) =>
                            updateVolunteering(vol.id, 'organization', e.target.value)
                          }
                        />
                      </label>
                      <label className="sg-field">
                        <span>Period</span>
                        <input
                          type="text"
                          value={vol.period || ''}
                          onChange={(e) => updateVolunteering(vol.id, 'period', e.target.value)}
                        />
                      </label>
                    </div>

                    <label className="sg-field" style={{ marginTop: '10px' }}>
                      <span>What you did and the impact</span>
                      <textarea
                        rows={2}
                        value={vol.description || ''}
                        onChange={(e) => updateVolunteering(vol.id, 'description', e.target.value)}
                      />
                    </label>

                    <div className="pf-subcard-foot">
                      <button
                        type="button"
                        className="inline-danger-btn"
                        onClick={() => removeVolunteering(vol.id)}
                      >
                        Remove entry
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Publications & Research */}
        <section className="pf-card">
          <div className="pf-card-head">
            <h3>Publications &amp; Research ({publications.length})</h3>
            <button type="button" className="rb-subtle-btn" onClick={handleAddPublication}>
              + Add Publication
            </button>
          </div>

          <div className="pf-stack">
            {publications.length === 0 ? (
              <p className="sg-empty-note pf-empty-note">
                Add research papers, articles, case studies, or talks you have given.
              </p>
            ) : (
              publications.map(function (pub) {
                return (
                  <div key={pub.id} className="pf-subcard">
                    <div className="pf-two-col">
                      <label className="sg-field">
                        <span>Title</span>
                        <input
                          type="text"
                          value={pub.title}
                          onChange={(e) => updatePublication(pub.id, 'title', e.target.value)}
                        />
                      </label>
                      <label className="sg-field">
                        <span>Journal, conference, or platform</span>
                        <input
                          type="text"
                          value={pub.venue || ''}
                          onChange={(e) => updatePublication(pub.id, 'venue', e.target.value)}
                        />
                      </label>
                      <label className="sg-field">
                        <span>Year</span>
                        <input
                          type="text"
                          value={pub.year || ''}
                          placeholder="2026"
                          onChange={(e) => updatePublication(pub.id, 'year', e.target.value)}
                        />
                      </label>
                      <label className="sg-field">
                        <span>Link (optional)</span>
                        <input
                          type="url"
                          value={pub.url || ''}
                          placeholder="https://..."
                          onChange={(e) => updatePublication(pub.id, 'url', e.target.value)}
                        />
                      </label>
                    </div>

                    <div className="pf-subcard-foot">
                      <button
                        type="button"
                        className="inline-danger-btn"
                        onClick={() => removePublication(pub.id)}
                      >
                        Remove publication
                      </button>
                    </div>
                  </div>
                );
              })
            )}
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
              <p className="sg-empty-note pf-empty-note">Loading your resumes...</p>
            ) : resumes.length === 0 ? (
              <p className="sg-empty-note pf-empty-note">
                No saved resumes yet. Create one or upload an existing file in Resume Builder.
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
