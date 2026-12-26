import { useEffect, useState } from "react";
import api, { getApiErrorMessage } from "./api";
import { Button, Card, Field } from "./components";

function normalizeContent(raw) {
  const safe = raw || {};
  const info = safe.personal_info || {};
  return {
    personal_info: {
      full_name: info.full_name || "",
      email: info.email || "",
      phone: info.phone || "",
      location: info.location || "",
      linkedin: info.linkedin || "",
      github: info.github || "",
      portfolio: info.portfolio || "",
    },
    professional_summary: safe.professional_summary || "",
    skills: Array.isArray(safe.skills) ? safe.skills : [],
    education: Array.isArray(safe.education) ? safe.education : [],
    experience: Array.isArray(safe.experience) ? safe.experience : [],
    projects: Array.isArray(safe.projects) ? safe.projects : [],
    certifications: Array.isArray(safe.certifications) ? safe.certifications : [],
  };
}

function ResumeBuilder() {
  const [resumes, setResumes] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [resumeTitle, setResumeTitle] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [content, setContent] = useState(null);
  const [isLegacy, setIsLegacy] = useState(false);

  const [loadingList, setLoadingList] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadResumes() {
    setLoadingList(true);
    try {
      const res = await api.get("/resumes");
      setResumes(res.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load saved resumes."));
    } finally {
      setLoadingList(false);
    }
  }

  useEffect(() => {
    loadResumes();
  }, []);

  function openResume(resume) {
    setSelectedId(resume.id);
    setResumeTitle(resume.title || "Resume");
    setMessage("");
    setError("");

    if (resume.template_name === "ats_classic") {
      setIsLegacy(false);
      setContent(normalizeContent(resume.content_snapshot));
    } else {
      setIsLegacy(true);
      setContent(null);
    }
  }

  async function handleGenerate(e) {
    e.preventDefault();
    setMessage("");
    setError("");
    setGenerating(true);

    try {
      const res = await api.post("/resumes/generate", {
        title: newTitle.trim() || null,
        target_role: targetRole.trim() || null,
      });
      const created = res.data;
      setNewTitle("");
      await loadResumes();
      openResume(created);
      setMessage("Resume generated from your profile. Review and edit below.");
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not generate resume."));
    } finally {
      setGenerating(false);
    }
  }

  async function handleSave() {
    if (!selectedId || !content) return;
    setMessage("");
    setError("");
    setSaving(true);

    // Convert empty optional strings back to null for clean JSON storage
    const payloadContent = {
      personal_info: {
        full_name: content.personal_info.full_name.trim(),
        email: content.personal_info.email.trim(),
        phone: content.personal_info.phone.trim() || null,
        location: content.personal_info.location.trim() || null,
        linkedin: content.personal_info.linkedin.trim() || null,
        github: content.personal_info.github.trim() || null,
        portfolio: content.personal_info.portfolio.trim() || null,
      },
      professional_summary: content.professional_summary.trim(),
      skills: content.skills.map((group) => ({
        category: group.category.trim() || "Skills",
        items: (group.items || []).map((i) => i.trim()).filter(Boolean),
      })),
      education: content.education.map((edu) => ({
        degree: edu.degree.trim(),
        institution: edu.institution.trim(),
        start_date: edu.start_date?.trim() || null,
        end_date: edu.end_date?.trim() || null,
        grade: edu.grade?.trim() || null,
      })),
      experience: content.experience.map((exp) => ({
        job_title: exp.job_title.trim(),
        company: exp.company.trim(),
        start_date: exp.start_date?.trim() || null,
        end_date: exp.end_date?.trim() || null,
        location: exp.location?.trim() || null,
        bullet_points: (exp.bullet_points || []).map((b) => b.trim()).filter(Boolean),
      })),
      projects: content.projects.map((proj) => ({
        title: proj.title.trim(),
        technologies: (proj.technologies || []).map((t) => t.trim()).filter(Boolean),
        bullet_points: (proj.bullet_points || []).map((b) => b.trim()).filter(Boolean),
        project_url: proj.project_url?.trim() || null,
      })),
      certifications: content.certifications.map((cert) => ({
        name: cert.name.trim(),
        issuer: cert.issuer?.trim() || null,
        date: cert.date?.trim() || null,
      })),
    };

    try {
      const res = await api.put(`/resumes/${selectedId}`, {
        title: resumeTitle.trim() || "Resume",
        content_snapshot: payloadContent,
      });
      setMessage("Resume saved.");
      setContent(normalizeContent(res.data.content_snapshot));
      setResumeTitle(res.data.title);
      await loadResumes();
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not save resume."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setMessage("");
    setError("");
    try {
      await api.delete(`/resumes/${id}`);
      if (selectedId === id) {
        setSelectedId(null);
        setContent(null);
        setIsLegacy(false);
      }
      await loadResumes();
      setMessage("Resume deleted.");
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not delete resume."));
    }
  }

  async function handleExportPdf(id, title) {
    setError("");
    setExporting(true);
    try {
      const res = await api.get(`/resumes/${id}/export-pdf`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${(title || "resume").replace(/\s+/g, "_")}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not export PDF."));
    } finally {
      setExporting(false);
    }
  }

  // Simple state update helpers
  function updatePersonal(field, value) {
    setContent((prev) => ({
      ...prev,
      personal_info: { ...prev.personal_info, [field]: value },
    }));
  }

  function updateArrayItem(section, index, field, value) {
    setContent((prev) => {
      const updated = [...prev[section]];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, [section]: updated };
    });
  }

  function removeArrayItem(section, index) {
    setContent((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index),
    }));
  }

  function addArrayItem(section, emptyItem) {
    setContent((prev) => ({
      ...prev,
      [section]: [...prev[section], emptyItem],
    }));
  }

  function updateBullet(section, itemIndex, bulletIndex, value) {
    setContent((prev) => {
      const updated = [...prev[section]];
      const bullets = [...(updated[itemIndex].bullet_points || [])];
      bullets[bulletIndex] = value;
      updated[itemIndex] = { ...updated[itemIndex], bullet_points: bullets };
      return { ...prev, [section]: updated };
    });
  }

  function addBullet(section, itemIndex) {
    setContent((prev) => {
      const updated = [...prev[section]];
      const bullets = [...(updated[itemIndex].bullet_points || []), ""];
      updated[itemIndex] = { ...updated[itemIndex], bullet_points: bullets };
      return { ...prev, [section]: updated };
    });
  }

  function removeBullet(section, itemIndex, bulletIndex) {
    setContent((prev) => {
      const updated = [...prev[section]];
      const bullets = (updated[itemIndex].bullet_points || []).filter((_, i) => i !== bulletIndex);
      updated[itemIndex] = { ...updated[itemIndex], bullet_points: bullets };
      return { ...prev, [section]: updated };
    });
  }

  return (
    <div className="rb-page">
      <header className="page-header">
        <h1>AI Resume Builder</h1>
        <p>
          Generate a tailored, ATS-friendly resume from your saved profile, edit text and bullets,
          and download a selectable-text PDF. Your original profile stays unchanged.
        </p>
      </header>

      {message && <div className="status-msg">{message}</div>}
      {error && <div className="error-msg">{error}</div>}

      <Card
        title="Generate Resume from Profile"
        subtitle="Creates a new editable resume snapshot using Groq AI."
      >
        <form onSubmit={handleGenerate} className="inline-row">
          <Field label="Target Role (optional)">
            <input
              className="input"
              placeholder="e.g. Backend Engineer"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
            />
          </Field>
          <Field label="Resume Title (optional)">
            <input
              className="input"
              placeholder="e.g. Backend Engineer 2026"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
          </Field>
          <Button type="submit" disabled={generating}>
            {generating ? "Generating..." : "Generate Resume"}
          </Button>
        </form>
      </Card>

      <Card title="Saved Resumes">
        {loadingList && <p>Loading resumes...</p>}
        {!loadingList && resumes.length === 0 && (
          <p>No resumes yet. Click Generate Resume above to create your first one.</p>
        )}
        {resumes.map((r) => (
          <div key={r.id} className="list-row">
            <div>
              <strong>{r.title}</strong>
              <div className="list-row-meta">
                {r.template_name === "ats_classic" ? "ATS Template" : "Legacy resume"}
              </div>
            </div>
            <div className="action-group">
              <Button variant="secondary" size="sm" onClick={() => openResume(r)}>
                {selectedId === r.id ? "Editing" : "Open"}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleExportPdf(r.id, r.title)}
                disabled={exporting}
              >
                Download PDF
              </Button>
              <Button variant="danger" size="sm" onClick={() => handleDelete(r.id)}>
                Delete
              </Button>
            </div>
          </div>
        ))}
      </Card>

      {isLegacy && selectedId && (
        <Card title={resumeTitle}>
          <p>
            This resume was created with the older rich-text editor. You can still download its
            PDF above, or click <strong>Generate Resume</strong> to create a new structured ATS
            resume from your profile.
          </p>
        </Card>
      )}

      {content && selectedId && (
        <div>
          <div className="rb-action-bar">
            <Field label="Resume Title">
              <input
                className="input"
                value={resumeTitle}
                onChange={(e) => setResumeTitle(e.target.value)}
              />
            </Field>
            <div className="action-group">
              <Button onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </Button>
              <Button
                variant="secondary"
                onClick={() => handleExportPdf(selectedId, resumeTitle)}
                disabled={exporting}
              >
                {exporting ? "Preparing PDF..." : "Download PDF"}
              </Button>
            </div>
          </div>

          <div className="rb-grid">
            {/* LEFT PANEL: Simple controlled text editor */}
            <div className="rb-editor">
              <Card title="Personal Info">
                <div className="form-grid">
                  <Field label="Full Name">
                    <input
                      className="input"
                      value={content.personal_info.full_name}
                      onChange={(e) => updatePersonal("full_name", e.target.value)}
                    />
                  </Field>
                  <Field label="Email">
                    <input
                      className="input"
                      value={content.personal_info.email}
                      onChange={(e) => updatePersonal("email", e.target.value)}
                    />
                  </Field>
                  <Field label="Phone">
                    <input
                      className="input"
                      value={content.personal_info.phone}
                      onChange={(e) => updatePersonal("phone", e.target.value)}
                    />
                  </Field>
                  <Field label="Location">
                    <input
                      className="input"
                      value={content.personal_info.location}
                      onChange={(e) => updatePersonal("location", e.target.value)}
                    />
                  </Field>
                  <Field label="LinkedIn">
                    <input
                      className="input"
                      value={content.personal_info.linkedin}
                      onChange={(e) => updatePersonal("linkedin", e.target.value)}
                    />
                  </Field>
                  <Field label="GitHub">
                    <input
                      className="input"
                      value={content.personal_info.github}
                      onChange={(e) => updatePersonal("github", e.target.value)}
                    />
                  </Field>
                </div>
                <div className="rb-spacer">
                  <Field label="Portfolio">
                    <input
                      className="input"
                      value={content.personal_info.portfolio}
                      onChange={(e) => updatePersonal("portfolio", e.target.value)}
                    />
                  </Field>
                </div>
              </Card>

              <Card title="Professional Summary">
                <textarea
                  className="textarea"
                  rows={4}
                  value={content.professional_summary}
                  onChange={(e) =>
                    setContent((prev) => ({ ...prev, professional_summary: e.target.value }))
                  }
                />
              </Card>

              <Card title="Skills">
                <div className="form-stack">
                  {content.skills.map((group, idx) => (
                    <div key={idx} className="rb-entry">
                      <div className="rb-entry-head">
                        <input
                          className="input"
                          placeholder="Category (e.g. Languages)"
                          value={group.category}
                          onChange={(e) =>
                            updateArrayItem("skills", idx, "category", e.target.value)
                          }
                        />
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => removeArrayItem("skills", idx)}
                        >
                          Remove
                        </Button>
                      </div>
                      <input
                        className="input"
                        placeholder="Comma-separated skills"
                        value={(group.items || []).join(", ")}
                        onChange={(e) =>
                          updateArrayItem(
                            "skills",
                            idx,
                            "items",
                            e.target.value.split(",").map((s) => s.trimStart())
                          )
                        }
                      />
                    </div>
                  ))}
                  <div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => addArrayItem("skills", { category: "", items: [] })}
                    >
                      + Add Skill Group
                    </Button>
                  </div>
                </div>
              </Card>

              <Card title="Experience">
                <div className="form-stack">
                  {content.experience.map((exp, idx) => (
                    <div key={idx} className="rb-entry">
                      <div className="form-grid">
                        <Field label="Job Title">
                          <input
                            className="input"
                            value={exp.job_title}
                            onChange={(e) =>
                              updateArrayItem("experience", idx, "job_title", e.target.value)
                            }
                          />
                        </Field>
                        <Field label="Company">
                          <input
                            className="input"
                            value={exp.company}
                            onChange={(e) =>
                              updateArrayItem("experience", idx, "company", e.target.value)
                            }
                          />
                        </Field>
                        <Field label="Start Date">
                          <input
                            className="input"
                            value={exp.start_date || ""}
                            onChange={(e) =>
                              updateArrayItem("experience", idx, "start_date", e.target.value)
                            }
                          />
                        </Field>
                        <Field label="End Date">
                          <input
                            className="input"
                            value={exp.end_date || ""}
                            onChange={(e) =>
                              updateArrayItem("experience", idx, "end_date", e.target.value)
                            }
                          />
                        </Field>
                      </div>
                      <Field label="Location">
                        <input
                          className="input"
                          value={exp.location || ""}
                          onChange={(e) =>
                            updateArrayItem("experience", idx, "location", e.target.value)
                          }
                        />
                      </Field>
                      <div className="rb-bullets">
                        <span className="field-label">Bullet Points</span>
                        {(exp.bullet_points || []).map((bullet, bIdx) => (
                          <div key={bIdx} className="rb-bullet-row">
                            <textarea
                              className="textarea"
                              rows={2}
                              value={bullet}
                              onChange={(e) =>
                                updateBullet("experience", idx, bIdx, e.target.value)
                              }
                            />
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => removeBullet("experience", idx, bIdx)}
                            >
                              ×
                            </Button>
                          </div>
                        ))}
                      </div>
                      <div className="action-group">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => addBullet("experience", idx)}
                        >
                          + Add Bullet
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => removeArrayItem("experience", idx)}
                        >
                          Remove Experience
                        </Button>
                      </div>
                    </div>
                  ))}
                  <div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        addArrayItem("experience", {
                          job_title: "",
                          company: "",
                          start_date: "",
                          end_date: "",
                          location: "",
                          bullet_points: [""],
                        })
                      }
                    >
                      + Add Experience
                    </Button>
                  </div>
                </div>
              </Card>

              <Card title="Projects">
                <div className="form-stack">
                  {content.projects.map((proj, idx) => (
                    <div key={idx} className="rb-entry">
                      <Field label="Project Title">
                        <input
                          className="input"
                          value={proj.title}
                          onChange={(e) =>
                            updateArrayItem("projects", idx, "title", e.target.value)
                          }
                        />
                      </Field>
                      <Field label="Technologies (comma-separated)">
                        <input
                          className="input"
                          value={(proj.technologies || []).join(", ")}
                          onChange={(e) =>
                            updateArrayItem(
                              "projects",
                              idx,
                              "technologies",
                              e.target.value.split(",").map((s) => s.trimStart())
                            )
                          }
                        />
                      </Field>
                      <Field label="Project URL">
                        <input
                          className="input"
                          value={proj.project_url || ""}
                          onChange={(e) =>
                            updateArrayItem("projects", idx, "project_url", e.target.value)
                          }
                        />
                      </Field>
                      <div className="rb-bullets">
                        <span className="field-label">Bullet Points</span>
                        {(proj.bullet_points || []).map((bullet, bIdx) => (
                          <div key={bIdx} className="rb-bullet-row">
                            <textarea
                              className="textarea"
                              rows={2}
                              value={bullet}
                              onChange={(e) =>
                                updateBullet("projects", idx, bIdx, e.target.value)
                              }
                            />
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => removeBullet("projects", idx, bIdx)}
                            >
                              ×
                            </Button>
                          </div>
                        ))}
                      </div>
                      <div className="action-group">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => addBullet("projects", idx)}
                        >
                          + Add Bullet
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => removeArrayItem("projects", idx)}
                        >
                          Remove Project
                        </Button>
                      </div>
                    </div>
                  ))}
                  <div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        addArrayItem("projects", {
                          title: "",
                          technologies: [],
                          bullet_points: [""],
                          project_url: "",
                        })
                      }
                    >
                      + Add Project
                    </Button>
                  </div>
                </div>
              </Card>

              <Card title="Education">
                <div className="form-stack">
                  {content.education.map((edu, idx) => (
                    <div key={idx} className="rb-entry">
                      <div className="form-grid">
                        <Field label="Degree">
                          <input
                            className="input"
                            value={edu.degree}
                            onChange={(e) =>
                              updateArrayItem("education", idx, "degree", e.target.value)
                            }
                          />
                        </Field>
                        <Field label="Institution">
                          <input
                            className="input"
                            value={edu.institution}
                            onChange={(e) =>
                              updateArrayItem("education", idx, "institution", e.target.value)
                            }
                          />
                        </Field>
                        <Field label="Start Date">
                          <input
                            className="input"
                            value={edu.start_date || ""}
                            onChange={(e) =>
                              updateArrayItem("education", idx, "start_date", e.target.value)
                            }
                          />
                        </Field>
                        <Field label="End Date">
                          <input
                            className="input"
                            value={edu.end_date || ""}
                            onChange={(e) =>
                              updateArrayItem("education", idx, "end_date", e.target.value)
                            }
                          />
                        </Field>
                      </div>
                      <Field label="Grade / GPA">
                        <input
                          className="input"
                          value={edu.grade || ""}
                          onChange={(e) =>
                            updateArrayItem("education", idx, "grade", e.target.value)
                          }
                        />
                      </Field>
                      <div>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => removeArrayItem("education", idx)}
                        >
                          Remove Education
                        </Button>
                      </div>
                    </div>
                  ))}
                  <div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        addArrayItem("education", {
                          degree: "",
                          institution: "",
                          start_date: "",
                          end_date: "",
                          grade: "",
                        })
                      }
                    >
                      + Add Education
                    </Button>
                  </div>
                </div>
              </Card>

              <Card title="Certifications">
                <div className="form-stack">
                  {content.certifications.map((cert, idx) => (
                    <div key={idx} className="rb-entry">
                      <div className="form-grid">
                        <Field label="Name">
                          <input
                            className="input"
                            value={cert.name}
                            onChange={(e) =>
                              updateArrayItem("certifications", idx, "name", e.target.value)
                            }
                          />
                        </Field>
                        <Field label="Issuer">
                          <input
                            className="input"
                            value={cert.issuer || ""}
                            onChange={(e) =>
                              updateArrayItem("certifications", idx, "issuer", e.target.value)
                            }
                          />
                        </Field>
                      </div>
                      <Field label="Date">
                        <input
                          className="input"
                          value={cert.date || ""}
                          onChange={(e) =>
                            updateArrayItem("certifications", idx, "date", e.target.value)
                          }
                        />
                      </Field>
                      <div>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => removeArrayItem("certifications", idx)}
                        >
                          Remove Certification
                        </Button>
                      </div>
                    </div>
                  ))}
                  <div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        addArrayItem("certifications", { name: "", issuer: "", date: "" })
                      }
                    >
                      + Add Certification
                    </Button>
                  </div>
                </div>
              </Card>
            </div>

            {/* RIGHT PANEL: Fixed single-column ATS preview */}
            <aside className="rb-preview-wrap">
              <div className="rb-paper">
                <h1>{content.personal_info.full_name || "Your Name"}</h1>
                <div className="rb-paper-contact">
                  {[
                    content.personal_info.email,
                    content.personal_info.phone,
                    content.personal_info.location,
                    content.personal_info.linkedin,
                    content.personal_info.github,
                    content.personal_info.portfolio,
                  ]
                    .filter((v) => v && v.trim())
                    .join(" | ")}
                </div>

                {content.professional_summary.trim() && (
                  <div className="rb-paper-section">
                    <h2>SUMMARY</h2>
                    <p>{content.professional_summary}</p>
                  </div>
                )}

                {content.skills.length > 0 && (
                  <div className="rb-paper-section">
                    <h2>SKILLS</h2>
                    {content.skills.map((group, idx) => {
                      const items = (group.items || []).map((s) => s.trim()).filter(Boolean);
                      if (items.length === 0) return null;
                      return (
                        <p key={idx}>
                          <strong>{group.category}:</strong> {items.join(", ")}
                        </p>
                      );
                    })}
                  </div>
                )}

                {content.education.length > 0 && (
                  <div className="rb-paper-section">
                    <h2>EDUCATION</h2>
                    {content.education.map((edu, idx) => (
                      <div key={idx} className="rb-paper-item">
                        <div className="rb-paper-item-title">{edu.degree}</div>
                        <div className="rb-paper-item-meta">
                          {[
                            edu.institution,
                            [edu.start_date, edu.end_date].filter(Boolean).join(" - "),
                            edu.grade ? `Grade: ${edu.grade}` : "",
                          ]
                            .filter(Boolean)
                            .join(" | ")}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {content.experience.length > 0 && (
                  <div className="rb-paper-section">
                    <h2>EXPERIENCE</h2>
                    {content.experience.map((exp, idx) => (
                      <div key={idx} className="rb-paper-item">
                        <div className="rb-paper-item-title">
                          {[exp.job_title, exp.company].filter(Boolean).join(" - ")}
                        </div>
                        <div className="rb-paper-item-meta">
                          {[
                            [exp.start_date, exp.end_date].filter(Boolean).join(" - "),
                            exp.location,
                          ]
                            .filter(Boolean)
                            .join(" | ")}
                        </div>
                        <ul>
                          {(exp.bullet_points || [])
                            .filter((b) => b.trim())
                            .map((bullet, bIdx) => (
                              <li key={bIdx}>{bullet}</li>
                            ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}

                {content.projects.length > 0 && (
                  <div className="rb-paper-section">
                    <h2>PROJECTS</h2>
                    {content.projects.map((proj, idx) => {
                      const tech = (proj.technologies || []).map((t) => t.trim()).filter(Boolean);
                      return (
                        <div key={idx} className="rb-paper-item">
                          <div className="rb-paper-item-title">
                            {proj.title}
                            {tech.length > 0 ? ` | ${tech.join(", ")}` : ""}
                          </div>
                          {proj.project_url && (
                            <div className="rb-paper-item-meta">{proj.project_url}</div>
                          )}
                          <ul>
                            {(proj.bullet_points || [])
                              .filter((b) => b.trim())
                              .map((bullet, bIdx) => (
                                <li key={bIdx}>{bullet}</li>
                              ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                )}

                {content.certifications.length > 0 && (
                  <div className="rb-paper-section">
                    <h2>CERTIFICATIONS</h2>
                    <ul>
                      {content.certifications.map((cert, idx) => (
                        <li key={idx}>
                          {[cert.name, cert.issuer, cert.date].filter(Boolean).join(" | ")}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}

export default ResumeBuilder;
