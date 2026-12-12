import React, { useState, useMemo } from "react";
import { enrichJobWithAnalysis } from "../services/jobMatchingService";
import "../styles/jobcard-enhanced.css";

const JobCard = ({ job, isSaved, onSave, onApply, userSkills = null }) => {
  const [showModal, setShowModal] = useState(false);

  // Enrich job with AI analysis using user's real skills
  // Must be called before any early returns to follow Rules of Hooks
  const enrichedJob = useMemo(() => {
    if (!job) {
      console.warn("JobCard: job prop is missing");
      return {
        analysis: {
          matchPercentage: 0,
          confidenceLevel: "LOW",
          confidenceColor: "#d44f6f",
          interviewProbability: 0,
          skillGap: { matched: [], missing: [] },
        },
      };
    }
    try {
      return enrichJobWithAnalysis(job, userSkills);
    } catch (error) {
      console.error("Error enriching job:", error);
      // Return default analysis if enrichment fails
      return {
        analysis: {
          matchPercentage: 0,
          confidenceLevel: "LOW",
          confidenceColor: "#d44f6f",
          interviewProbability: 0,
          skillGap: { matched: [], missing: [] },
        },
      };
    }
  }, [job, userSkills]);

  // Validate props after hooks are called
  if (!job) {
    console.warn("JobCard: job prop is missing");
    return (
      <article className="job-card">
        <p style={{ color: "#d44f6f", padding: "1rem" }}>
          Error: Job data is missing
        </p>
      </article>
    );
  }

  const { analysis } = enrichedJob;

  const handleApplyClick = () => {
    try {
      if (!job?.applyLink) {
        alert("This job does not have a valid apply link.");
        return;
      }
      onApply(job.applyLink);
    } catch (error) {
      console.error("Error applying to job:", error);
      alert("Error applying to this job. Please try again.");
    }
  };

  // Sanitize and render HTML description from API
  const sanitizeHtml = (html) => {
    try {
      if (!html || typeof html !== "string") {
        return "<p>No description provided.</p>";
      }

      let cleaned = html;

      // Remove script tags and content
      cleaned = cleaned.replace(
        /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
        "",
      );

      // Remove event handlers (onclick, onerror, etc.)
      cleaned = cleaned.replace(/\s+on\w+\s*=\s*["'][^"']*["']/gi, "");
      cleaned = cleaned.replace(/\s+on\w+\s*=\s*[^\s>]*/gi, "");

      // Remove dangerous protocols in links
      cleaned = cleaned.replace(
        /href\s*=\s*["']javascript:[^"']*["']/gi,
        'href="#"',
      );

      return cleaned;
    } catch (error) {
      console.error("Error sanitizing HTML:", error);
      // Fallback: return escaped text
      return `<p>${(html || "").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>`;
    }
  };

  return (
    <article className="job-card">
      {/* Header: Title, Company, Source Badge */}
      <div className="job-card-header">
        <div className="job-card-title-section">
          <h3 className="job-title">{job?.title || "Job Title"}</h3>
          <p className="job-company">{job?.company || "Company"}</p>
        </div>
        <span className="source-badge">{job?.source || "Unknown"}</span>
      </div>

      {/* Location & Posted Time */}
      <div className="job-meta">
        <p className="job-location">
          <span className="location-icon">📍</span> {job?.location || "Remote"}
        </p>
      </div>

      {/* AI Analysis Section - Top Priority Display */}
      <div className="job-analysis-compact" style={{ marginBottom: "1rem" }}>
        {/* Match Percentage Badge */}
        {analysis && (
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <div
              className="match-badge"
              style={{
                backgroundColor: analysis.confidenceColor || "#d44f6f",
                padding: "0.2rem 0.5rem",
                borderRadius: "4px",
                color: "#fff",
                fontWeight: "bold",
              }}
            >
              {analysis.matchPercentage || 0}% Match
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="job-card-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowModal(true)}
        >
          View Details
        </button>
        <button
          type="button"
          className="btn btn-apply"
          onClick={handleApplyClick}
          title="Apply for this job in a new tab"
        >
          Apply Now
        </button>
        <button
          type="button"
          className={`btn btn-save ${isSaved ? "saved" : ""}`}
          onClick={() => job?.id && onSave(job.id)}
          disabled={isSaved}
          title={isSaved ? "Job saved" : "Save this job"}
        >
          {isSaved ? "✓ Saved" : "Save"}
        </button>
      </div>

      {/* Details Modal */}
      {showModal && (
        <div
          className="job-details-modal-overlay"
          onClick={() => setShowModal(false)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            zIndex: 1000,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            className="job-details-modal"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "white",
              width: "90%",
              maxWidth: "800px",
              maxHeight: "90vh",
              borderRadius: "12px",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            <div
              className="modal-header"
              style={{
                padding: "1.5rem",
                borderBottom: "1px solid #eee",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <div>
                <h2>{job?.title}</h2>
                <p style={{ color: "#666", fontSize: "1.1rem" }}>
                  {job?.company} • {job?.location}
                </p>
                <span
                  className="source-badge"
                  style={{ marginTop: "0.5rem", display: "inline-block" }}
                >
                  {job?.source}
                </span>
              </div>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "2rem",
                  cursor: "pointer",
                  color: "#999",
                }}
              >
                &times;
              </button>
            </div>

            <div
              className="modal-body"
              style={{ padding: "1.5rem", overflowY: "auto", flex: 1 }}
            >
              {/* Skill Analysis */}
              {analysis && analysis.skillGap && (
                <div
                  className="modal-skills"
                  style={{
                    marginBottom: "2rem",
                    background: "#f8faff",
                    padding: "1rem",
                    borderRadius: "8px",
                  }}
                >
                  <h3 style={{ marginBottom: "1rem" }}>Skill Match Analysis</h3>

                  {analysis.skillGap.matched &&
                    analysis.skillGap.matched.length > 0 && (
                      <div style={{ marginBottom: "1rem" }}>
                        <strong>Your Matched Skills:</strong>
                        <div
                          className="skills-list"
                          style={{ marginTop: "0.5rem" }}
                        >
                          {analysis.skillGap.matched.map((skill, idx) => (
                            <span key={idx} className="skill-tag matched">
                              ✓ {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                  {analysis.skillGap.missing &&
                    analysis.skillGap.missing.length > 0 && (
                      <div>
                        <strong>Missing Skills:</strong>
                        <div
                          className="skills-list"
                          style={{ marginTop: "0.5rem" }}
                        >
                          {analysis.skillGap.missing.map((skill, idx) => (
                            <span key={idx} className="skill-tag missing">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              )}

              <h3>Job Description</h3>
              <div
                className="full-job-description"
                style={{ marginTop: "1rem", lineHeight: "1.6" }}
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(job?.description),
                }}
              />
            </div>

            <div
              className="modal-footer"
              style={{
                padding: "1.5rem",
                borderTop: "1px solid #eee",
                display: "flex",
                justifyContent: "flex-end",
                gap: "1rem",
                background: "#fafafa",
              }}
            >
              <button
                type="button"
                className={`btn btn-save ${isSaved ? "saved" : ""}`}
                onClick={() => job?.id && onSave(job.id)}
                disabled={isSaved}
              >
                {isSaved ? "✓ Saved" : "Save Job"}
              </button>
              <button
                type="button"
                className="btn btn-apply"
                onClick={handleApplyClick}
              >
                Apply for this Position
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
};

export default JobCard;
