import { useEffect, useState } from "react";
import api from "./api";
import { Badge, Button, Card, Field } from "./components";

function SkillGap() {
  const [reports, setReports] = useState([]);
  const [resumeFile, setResumeFile] = useState(null);
  const [uploadJobTitle, setUploadJobTitle] = useState("");
  const [uploadJdText, setUploadJdText] = useState("");
  const [activeReport, setActiveReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadReports() {
    try {
      const res = await api.get("/skill-gap");
      setReports(res.data);
    } catch {
      setError("Failed to load skill gap reports.");
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  async function runFileAnalysis(e) {
    e.preventDefault();
    setError("");

    if (!resumeFile) {
      setError("Please upload a PDF or DOCX resume.");
      return;
    }
    if (!uploadJdText.trim()) {
      setError("Please enter the job description.");
      return;
    }

    const formData = new FormData();
    formData.append("resume_file", resumeFile);
    formData.append("job_title", uploadJobTitle.trim() || "Untitled Job");
    formData.append("job_description", uploadJdText.trim());

    setLoading(true);
    try {
      const res = await api.post("/skill-gap/analyze-file", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setActiveReport(res.data);
      loadReports();
    } catch (err) {
      setError(err.response?.data?.detail || "Resume analysis failed.");
    } finally {
      setLoading(false);
    }
  }

  async function viewReport(analysisId) {
    setError("");
    try {
      const res = await api.get(`/skill-gap/${analysisId}`);
      setActiveReport(res.data);
    } catch {
      setError("Could not load report.");
    }
  }

  function skillLabel(item) {
    if (typeof item === "string") return item;
    return `${item.name} · ${item.is_required ? "Required" : "Preferred"}`;
  }

  function priorityTone(priority) {
    if (priority === "high") return "coral";
    if (priority === "medium") return "amber";
    return "muted";
  }

  return (
    <div>
      <header className="page-header">
        <h1>Resume Analyzer</h1>
      </header>

      {error && <div className="error-msg">{error}</div>}

      <Card
        title="Analyze Uploaded Resume"
        subtitle="Upload a PDF or DOCX file and paste the target job description."
      >
        <form onSubmit={runFileAnalysis} className="form-stack">
          <Field label="Resume file (PDF or DOCX)">
            <input
              type="file"
              accept=".pdf,.docx"
              className="input-file"
              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
            />
          </Field>
          <Field label="Job Title">
            <input
              className="input"
              placeholder="e.g. Python Backend Engineer"
              value={uploadJobTitle}
              onChange={(e) => setUploadJobTitle(e.target.value)}
            />
          </Field>
          <Field label="Job Description">
            <textarea
              className="textarea"
              placeholder="Paste the job description here (Required and Preferred sections are detected automatically)."
              rows={6}
              value={uploadJdText}
              onChange={(e) => setUploadJdText(e.target.value)}
            />
          </Field>
          <div>
            <Button type="submit" disabled={loading}>
              {loading ? "Analyzing resume..." : "Analyze Resume"}
            </Button>
          </div>
        </form>
      </Card>

      {activeReport && (
        <Card title={`ATS Analysis Report: ${activeReport.job_title}`}>
          <div className="score-hero">
            <div className="score-value">{activeReport.match_percentage}</div>
            <div className="score-label">/ 100 — Consistent ATS-Friendly Score</div>
          </div>

          {activeReport.ats_breakdown && activeReport.ats_breakdown.total_ats_score !== undefined ? (
            <div className="stats-row">
              <div className="stat-box">
                <div className="stat-box-label">Skill Match</div>
                <div className="stat-box-value">
                  {activeReport.ats_breakdown.skill_score} / {activeReport.ats_breakdown.skill_max}
                </div>
              </div>
              <div className="stat-box">
                <div className="stat-box-label">Resume Sections</div>
                <div className="stat-box-value">
                  {activeReport.ats_breakdown.section_score} / {activeReport.ats_breakdown.section_max}
                </div>
              </div>
              <div className="stat-box">
                <div className="stat-box-label">Quantified Impact</div>
                <div className="stat-box-value">
                  {activeReport.ats_breakdown.impact_score} / {activeReport.ats_breakdown.impact_max}
                </div>
              </div>
            </div>
          ) : (
            <div className="stats-row">
              <div className="stat-box">
                <div className="stat-box-label">Matched skills</div>
                <div className="stat-box-value">{activeReport.matched_count}</div>
              </div>
              <div className="stat-box">
                <div className="stat-box-label">Missing skills</div>
                <div className="stat-box-value">{activeReport.missing_count}</div>
              </div>
              <div className="stat-box">
                <div className="stat-box-label">Related skills</div>
                <div className="stat-box-value">{activeReport.related_count || 0}</div>
              </div>
            </div>
          )}

          <div className="formula-box">
            <strong>Scoring formula:</strong> {activeReport.formula}
            {activeReport.scoring_breakdown?.semantic_note && (
              <div>{activeReport.scoring_breakdown.semantic_note}</div>
            )}
          </div>

          <div className="report-section">
            <h4>What is Good in Your Resume</h4>
            <ul className="report-list">
              {(activeReport.strengths || []).map((text, idx) => (
                <li key={idx}>{text}</li>
              ))}
            </ul>
            {activeReport.matched_skills.length > 0 && (
              <div className="pill-row">
                {activeReport.matched_skills.map((item, idx) => (
                  <Badge key={idx} tone="lime">
                    {skillLabel(item)}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="report-section">
            <h4>What is in Your Resume</h4>
            {(activeReport.present_sections || []).length > 0 && (
              <div className="pill-row">
                {activeReport.present_sections.map((section, idx) => (
                  <Badge key={idx} tone="muted">
                    {section}
                  </Badge>
                ))}
              </div>
            )}
            {(activeReport.resume_skills || []).length > 0 && (
              <p className="list-row-meta">
                Detected skills: {activeReport.resume_skills.join(", ")}
              </p>
            )}
          </div>

          <div className="report-section">
            <h4>What is Missing</h4>
            {(activeReport.missing_sections || []).length > 0 && (
              <p className="list-row-meta">
                Missing ATS sections: {activeReport.missing_sections.join(", ")}
              </p>
            )}
            {activeReport.missing_skills.length > 0 ? (
              <div className="pill-row">
                {activeReport.missing_skills.map((item, idx) => (
                  <Badge key={idx} tone="coral">
                    {skillLabel(item)}
                  </Badge>
                ))}
              </div>
            ) : (
              <p>No missing skills detected.</p>
            )}
            {(activeReport.related_skills || []).length > 0 && (
              <ul className="report-list">
                {activeReport.related_skills.map((item, idx) => (
                  <li key={idx}>
                    <Badge tone="amber">{skillLabel(item)}</Badge>{" "}
                    {item.evidence ||
                      `Related to ${item.related_to} (similarity: ${item.similarity})`}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <hr className="section-divider" />

          <div className="report-section">
            <h4>Recommended Certifications</h4>
            {(activeReport.recommended_certifications || []).length > 0 ? (
              <ul className="report-list">
                {activeReport.recommended_certifications.map((cert, idx) => (
                  <li key={idx}>
                    <Badge tone="lime">{cert.skill}</Badge>{" "}
                    <strong>{cert.certification_name}</strong>
                    {cert.provider ? ` — ${cert.provider}` : ""}
                    {cert.reason && <div>{cert.reason}</div>}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No certification suggestions for this report.</p>
            )}
          </div>

          <div className="report-section">
            <h4>What You Need to Improve</h4>
            <ul className="report-list">
              {(activeReport.resume_improvements || []).map((tip, idx) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
          </div>

          <div className="report-section">
            <h4>Suggested Projects &amp; Learning Resources</h4>
            {(activeReport.recommendations || []).length > 0 ? (
              <ul className="report-list">
                {activeReport.recommendations.map((rec, idx) => (
                  <li key={idx}>
                    <Badge tone={priorityTone(rec.priority)}>{rec.priority}</Badge>{" "}
                    <strong>{rec.title}</strong>
                    <div>Suggested project: {rec.description}</div>
                    {rec.suggested_resources?.resource && (
                      <div>Resource: {rec.suggested_resources.resource}</div>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No gaps found.</p>
            )}
          </div>
        </Card>
      )}

      <Card title="Saved Reports">
        {reports.length === 0 && <p>No reports yet. Run an analysis above to save your first report.</p>}
        {reports.map((report) => (
          <div key={report.analysis_id} className="list-row">
            <div>
              <strong>{report.job_title || "Untitled Job"}</strong>
              <div className="list-row-meta">
                {report.match_percentage}% match
                {report.matched_count !== null && report.matched_count !== undefined
                  ? ` — ${report.matched_count} matched, ${report.related_count || 0} related, ${report.missing_count} missing`
                  : ""}
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={() => viewReport(report.analysis_id)}>
              View Report
            </Button>
          </div>
        ))}
      </Card>
    </div>
  );
}

export default SkillGap;
