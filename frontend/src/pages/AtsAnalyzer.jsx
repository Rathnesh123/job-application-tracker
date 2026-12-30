import { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  fetchApplications,
  updateApplication,
  extractApiError,
} from '../services/api';
import {
  analyzeAtsMatch,
  SAMPLE_JD,
  SAMPLE_RESUME,
} from '../utils/atsAnalyzer';
import {
  SparklesIcon,
  UploadIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  RefreshIcon,
} from '../components/Icons';

const AtsAnalyzer = ({ showToast }) => {
  const [searchParams] = useSearchParams();
  const fileInputRef = useRef(null);

  const [applications, setApplications] = useState([]);
  const [selectedAppId, setSelectedAppId] = useState(
    searchParams.get('applicationId') || ''
  );
  const [jobDescription, setJobDescription] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [result, setResult] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Load saved applications so user can pick any JD directly from MongoDB
  useEffect(() => {
    let active = true;
    const loadApps = async () => {
      try {
        const res = await fetchApplications({ sortBy: 'date_desc' });
        if (!active) return;
        const list = res.data || [];
        setApplications(list);

        const paramId = searchParams.get('applicationId');
        if (paramId) {
          const found = list.find((a) => a._id === paramId);
          if (found) {
            setSelectedAppId(found._id);
            setJobDescription(found.jobDescription || '');
          }
        }
      } catch {
        // Analyzer still works standalone by pasting any JD
      }
    };
    loadApps();
    return () => {
      active = false;
    };
  }, [searchParams]);

  const handleSelectApplication = (event) => {
    const id = event.target.value;
    setSelectedAppId(id);
    setResult(null);

    if (!id) return;
    const app = applications.find((a) => a._id === id);
    if (app) {
      if (app.jobDescription) {
        setJobDescription(app.jobDescription);
        showToast(`Loaded job description for ${app.companyName}.`, 'info');
      } else {
        setJobDescription('');
        showToast(
          `${app.companyName} has no saved job description yet — paste it below.`,
          'info'
        );
      }
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!/\.(txt|md)$/i.test(file.name)) {
      showToast('Please upload a .txt or .md resume file (or paste text directly).', 'error');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setResumeText(String(e.target?.result || ''));
      setResult(null);
      showToast(`Loaded "${file.name}".`, 'success');
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleAnalyze = () => {
    if (!jobDescription.trim() || !resumeText.trim()) {
      showToast('Please enter both a Job Description and your Resume text.', 'error');
      return;
    }
    const analysis = analyzeAtsMatch(jobDescription, resumeText);
    setResult(analysis);
    if (analysis) {
      showToast(`ATS Score calculated: ${analysis.score}/100 (${analysis.verdict}).`, 'success');
    }
  };

  const handleTrySample = () => {
    setJobDescription(SAMPLE_JD);
    setResumeText(SAMPLE_RESUME);
    const sampleResult = analyzeAtsMatch(SAMPLE_JD, SAMPLE_RESUME);
    setResult(sampleResult);
    showToast('Loaded sample MERN job description & resume.', 'info');
  };

  const handleReset = () => {
    setSelectedAppId('');
    setJobDescription('');
    setResumeText('');
    setResult(null);
  };

  const handleSaveScore = async () => {
    if (!selectedAppId || !result) return;
    setIsSaving(true);
    try {
      await updateApplication(selectedAppId, { atsScore: result.score });
      setApplications((prev) =>
        prev.map((app) =>
          app._id === selectedAppId ? { ...app, atsScore: result.score } : app
        )
      );
      const selectedApp = applications.find((a) => a._id === selectedAppId);
      showToast(
        `Saved ATS score (${result.score}/100) to ${selectedApp?.companyName || 'application'}!`,
        'success'
      );
    } catch (err) {
      showToast(extractApiError(err).message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const selectedApp = applications.find((a) => a._id === selectedAppId);

  // Score ring SVG math
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const scoreOffset = result
    ? circumference - (result.score / 100) * circumference
    : circumference;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            ATS Score Analyzer
          </h1>
          <p className="page-subtitle">
            Compare your resume against any job description to find missing skills and boost interview shortlists.
          </p>
        </div>
        <div className="page-header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleTrySample}
          >
            <SparklesIcon size={15} />
            Try Sample
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleReset}
          >
            <RefreshIcon size={15} />
            Reset
          </button>
        </div>
      </div>

      {/* Saved Application Selector */}
      <div className="card" style={{ marginBottom: 20, padding: 16 }}>
        <div className="ats-selector-row">
          <div style={{ flex: 1, minWidth: 240 }}>
            <label htmlFor="ats-app-select" className="form-label" style={{ display: 'block', marginBottom: 6 }}>
              Load Job Description from Saved Application (Optional)
            </label>
            <select
              id="ats-app-select"
              className="form-control"
              value={selectedAppId}
              onChange={handleSelectApplication}
            >
              <option value="">— Paste a custom job description —</option>
              {applications.map((app) => (
                <option key={app._id} value={app._id}>
                  {app.companyName} — {app.jobRole}
                  {app.atsScore !== null && app.atsScore !== undefined
                    ? ` (Saved ATS: ${app.atsScore}%)`
                    : ''}
                </option>
              ))}
            </select>
          </div>

          {selectedApp && (
            <Link
              to={`/applications/${selectedApp._id}`}
              className="btn btn-secondary"
              style={{ alignSelf: 'flex-end' }}
            >
              View {selectedApp.companyName}
            </Link>
          )}
        </div>
      </div>

      {/* Dual Textarea Inputs */}
      <div className="ats-inputs-grid">
        <div className="card">
          <div className="card-header" style={{ marginBottom: 12 }}>
            <div>
              <h2 className="card-title">1. Job Description</h2>
              <p className="card-subtitle">Paste requirements, tech stack & responsibilities</p>
            </div>
            <span className="text-muted" style={{ fontSize: '0.8rem' }}>
              {jobDescription.trim() ? jobDescription.trim().split(/\s+/).length : 0} words
            </span>
          </div>
          <textarea
            className="form-control ats-textarea"
            placeholder="Paste the target job description here..."
            value={jobDescription}
            onChange={(e) => {
              setJobDescription(e.target.value);
              setResult(null);
            }}
          />
        </div>

        <div className="card">
          <div className="card-header" style={{ marginBottom: 12 }}>
            <div>
              <h2 className="card-title">2. Your Resume Text</h2>
              <p className="card-subtitle">Paste plain text or upload a `.txt` / `.md` file</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                onClick={() => fileInputRef.current?.click()}
              >
                <UploadIcon size={14} />
                Upload .txt
              </button>
            </div>
          </div>
          <textarea
            className="form-control ats-textarea"
            placeholder="Paste your resume content (summary, projects, skills, experience)..."
            value={resumeText}
            onChange={(e) => {
              setResumeText(e.target.value);
              setResult(null);
            }}
          />
        </div>
      </div>

      {/* Analyze Action Bar */}
      <div className="ats-action-bar">
        <button
          type="button"
          className="btn btn-primary"
          style={{ padding: '12px 24px', fontSize: '0.95rem' }}
          onClick={handleAnalyze}
        >
          <SparklesIcon size={17} />
          Analyze ATS Match
        </button>

        {result && selectedAppId && (
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '12px 20px' }}
            onClick={handleSaveScore}
            disabled={isSaving}
          >
            {isSaving
              ? 'Saving...'
              : `Save ${result.score}/100 to ${selectedApp?.companyName || 'Application'}`}
          </button>
        )}
      </div>

      {/* Analysis Results */}
      {result && (
        <div className="ats-results">
          {/* Score Overview Row */}
          <div className="ats-summary-grid">
            <div className="card ats-score-card">
              <div className="ats-ring-wrap">
                <svg viewBox="0 0 160 160" width="168" height="168" role="img" aria-label={`ATS score ${result.score} out of 100`}>
                  <circle
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="none"
                    stroke="#eef2f7"
                    strokeWidth="14"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="none"
                    stroke={result.verdictColor}
                    strokeWidth="14"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={scoreOffset}
                    transform="rotate(-90 80 80)"
                    style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />
                </svg>
                <div className="donut-center">
                  <span className="ats-score-number">{result.score}</span>
                  <span className="donut-center-label">out of 100</span>
                </div>
              </div>
              <span
                className="badge"
                style={{
                  backgroundColor: result.verdictBg,
                  color: result.verdictColor,
                  borderColor: `${result.verdictColor}44`,
                  marginTop: 8,
                  padding: '6px 14px',
                  fontSize: '0.85rem',
                }}
              >
                {result.verdict}
              </span>
            </div>

            <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <h2 className="card-title" style={{ marginBottom: 16 }}>
                Score Breakdown
              </h2>
              <div className="bar-list">
                <div className="bar-row">
                  <div className="bar-row-header">
                    <span>Required Technical Skills (35% weight)</span>
                    <span>{result.breakdown.skillScore}%</span>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${result.breakdown.skillScore}%`, backgroundColor: '#0f766e' }}
                    />
                  </div>
                </div>

                <div className="bar-row">
                  <div className="bar-row-header">
                    <span>Overall Keyword Match (50% weight)</span>
                    <span>{result.breakdown.keywordScore}%</span>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${result.breakdown.keywordScore}%`, backgroundColor: '#0ea5e9' }}
                    />
                  </div>
                </div>

                <div className="bar-row">
                  <div className="bar-row-header">
                    <span>Resume Impact & Hygiene (15% weight)</span>
                    <span>{result.breakdown.hygieneScore}%</span>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${result.breakdown.hygieneScore}%`, backgroundColor: '#10b981' }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Keywords Matching Row */}
          <div className="charts-grid" style={{ marginBottom: 20 }}>
            <section className="card">
              <div className="card-header" style={{ marginBottom: 12 }}>
                <div>
                  <h2 className="card-title">Matched Skills & Keywords</h2>
                  <p className="card-subtitle">
                    {result.matchedSkills.length + result.matchedKeywords.length} terms aligned with the JD
                  </p>
                </div>
              </div>
              {result.matchedSkills.length + result.matchedKeywords.length === 0 ? (
                <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                  No strong keyword matches found yet.
                </p>
              ) : (
                <div className="keyword-cloud">
                  {result.matchedSkills.map((skill) => (
                    <span key={`ms-${skill}`} className="keyword-chip matched">
                      {skill}
                    </span>
                  ))}
                  {result.matchedKeywords.map((kw) => (
                    <span key={`mk-${kw}`} className="keyword-chip matched-subtle">
                      {kw}
                    </span>
                  ))}
                </div>
              )}
            </section>

            <section className="card">
              <div className="card-header" style={{ marginBottom: 12 }}>
                <div>
                  <h2 className="card-title">Missing Skills & Keywords</h2>
                  <p className="card-subtitle">
                    {result.missingSkills.length + result.missingKeywords.length} gaps spotted in the JD
                  </p>
                </div>
              </div>
              {result.missingSkills.length + result.missingKeywords.length === 0 ? (
                <p style={{ color: '#059669', fontSize: '0.9rem', fontWeight: 600 }}>
                  Awesome — every detected JD keyword is present in your resume!
                </p>
              ) : (
                <div className="keyword-cloud">
                  {result.missingSkills.map((skill) => (
                    <span key={`xs-${skill}`} className="keyword-chip missing">
                      {skill}
                    </span>
                  ))}
                  {result.missingKeywords.map((kw) => (
                    <span key={`xk-${kw}`} className="keyword-chip missing-subtle">
                      {kw}
                    </span>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Hygiene Checklist & Suggestions */}
          <div className="charts-grid" style={{ marginBottom: 0 }}>
            <section className="card">
              <h2 className="card-title" style={{ marginBottom: 14 }}>
                Resume Hygiene Checks
              </h2>
              <div className="checklist">
                {result.hygieneChecks.map((check) => (
                  <div key={check.label} className="checklist-item">
                    <span
                      style={{
                        color: check.passed ? '#059669' : '#dc2626',
                        display: 'flex',
                        flexShrink: 0,
                      }}
                    >
                      {check.passed ? (
                        <CheckCircleIcon size={18} />
                      ) : (
                        <AlertCircleIcon size={18} />
                      )}
                    </span>
                    <span style={{ fontSize: '0.9rem', color: check.passed ? '#0f172a' : '#475569' }}>
                      {check.label}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="card">
              <h2 className="card-title" style={{ marginBottom: 14 }}>
                Actionable Suggestions
              </h2>
              <ul className="suggestions-list">
                {result.suggestions.map((tip, index) => (
                  <li key={index}>{tip}</li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}
    </div>
  );
};

export default AtsAnalyzer;
