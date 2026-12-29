import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { RiskBadge } from '../components/RiskBadge';

export const EmailExamplesPage = () => {
  const [examples, setExamples] = useState([]);
  const [filter, setFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('examples'); // examples | simulator | checker
  const [revealedIds, setRevealedIds] = useState({});
  const [simGuesses, setSimGuesses] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Pattern checker state
  const [sender, setSender] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    const fetchEmails = async () => {
      setLoading(true);
      try {
        const query = filter === 'all' ? '' : `?type=${filter}`;
        const res = await api.getEmails(query);
        setExamples(res.examples || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchEmails();
  }, [filter]);

  const toggleReveal = (id) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSimGuess = (id, guessIsPhishing) => {
    setSimGuesses((prev) => ({ ...prev, [id]: guessIsPhishing }));
  };

  const handleAnalyzeEmail = async (e) => {
    e.preventDefault();
    setError('');
    setAnalysis(null);
    setAnalyzing(true);
    try {
      const res = await api.analyzeEmail({ sender, subject, body });
      setAnalysis(res.analysis);
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Phishing Email Lab</h1>
          <p>Study real-world patterns, practice with simulations, or inspect an email for warning signs.</p>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab-btn ${activeTab === 'examples' ? 'active' : ''}`} onClick={() => setActiveTab('examples')}>
          Email Examples
        </button>
        <button className={`tab-btn ${activeTab === 'simulator' ? 'active' : ''}`} onClick={() => setActiveTab('simulator')}>
          Interactive Simulation
        </button>
        <button className={`tab-btn ${activeTab === 'checker' ? 'active' : ''}`} onClick={() => setActiveTab('checker')}>
          Email Pattern Checker
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {activeTab === 'checker' ? (
        <div className="grid-2">
          <div className="card">
            <h3 style={{ marginBottom: 14 }}>Check Email Patterns</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 16 }}>
              Paste a suspicious email below to detect urgency language, spoofed domains, risky attachments, and credential requests.
            </p>
            <form onSubmit={handleAnalyzeEmail}>
              <div className="form-group">
                <label className="form-label">Sender Address</label>
                <input
                  type="text"
                  className="form-input mono"
                  placeholder="support-alert@bank-verify.xyz"
                  value={sender}
                  onChange={(e) => setSender(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Subject Line</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="URGENT: Verify your account within 24 hours"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email Body</label>
                <textarea
                  className="form-textarea"
                  placeholder="Dear Customer, click http://example.xyz to confirm your password..."
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={analyzing}>
                {analyzing ? 'Analyzing...' : 'Analyze Email Pattern'}
              </button>
            </form>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: 14 }}>Pattern Analysis Report</h3>
            {!analysis ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Submit an email on the left to inspect its phishing risk score and red flags.
              </p>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <strong>Risk Score: {analysis.riskScore}/100</strong>
                  <RiskBadge level={analysis.riskLevel} />
                </div>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 16, fontSize: '0.92rem' }}>
                  {analysis.summary}
                </p>
                {analysis.indicators.length === 0 ? (
                  <div className="alert alert-success">No major phishing patterns detected.</div>
                ) : (
                  analysis.indicators.map((ind, idx) => (
                    <div key={idx} className={`indicator-item ${ind.severity}`}>
                      <div style={{ fontWeight: 700 }}>{ind.title}</div>
                      <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{ind.description}</div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          {activeTab === 'examples' && (
            <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
              {['all', 'phishing', 'legitimate'].map((type) => (
                <button
                  key={type}
                  className={`btn btn-sm ${filter === type ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setFilter(type)}
                  style={{ textTransform: 'capitalize' }}
                >
                  {type}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="card">Loading email examples...</div>
          ) : examples.length === 0 ? (
            <div className="card">No email examples found. Seed the database using <code>npm run seed</code> in <code>server/</code>.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {examples.map((email) => {
                const userGuess = simGuesses[email._id];
                const isGuessed = userGuess !== undefined;
                const isCorrect = isGuessed && userGuess === email.isPhishing;
                const showDetails = activeTab === 'examples' ? revealedIds[email._id] : isGuessed;

                return (
                  <div key={email._id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <div>
                        <span className="role-tag" style={{ marginRight: 8 }}>{email.category}</span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Difficulty: {email.difficulty}</span>
                      </div>
                      {activeTab === 'examples' && (
                        <span className={`risk-badge ${email.isPhishing ? 'risk-high' : 'risk-low'}`}>
                          {email.isPhishing ? 'Phishing' : 'Legitimate'}
                        </span>
                      )}
                    </div>

                    <div className="email-preview-box">
                      <div className="email-meta">
                        <div><strong>From:</strong> {email.senderName} &lt;<span className="mono">{email.senderEmail}</span>&gt;</div>
                        <div><strong>Subject:</strong> {email.subject}</div>
                      </div>
                      <div className="email-body-text">{email.body}</div>
                    </div>

                    {activeTab === 'simulator' && !isGuessed && (
                      <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
                        <button className="btn btn-danger btn-sm" onClick={() => handleSimGuess(email._id, true)}>
                          🚨 Flag as Phishing
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={() => handleSimGuess(email._id, false)}>
                          ✅ Mark as Legitimate
                        </button>
                      </div>
                    )}

                    {activeTab === 'simulator' && isGuessed && (
                      <div className={`alert ${isCorrect ? 'alert-success' : 'alert-error'}`} style={{ marginTop: 14 }}>
                        {isCorrect ? 'Correct! ' : 'Not quite. '}
                        This email is <strong>{email.isPhishing ? 'Phishing' : 'Legitimate'}</strong>.
                      </div>
                    )}

                    {activeTab === 'examples' && (
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ marginTop: 14 }}
                        onClick={() => toggleReveal(email._id)}
                      >
                        {showDetails ? 'Hide Analysis' : 'Inspect Indicators & Explanation'}
                      </button>
                    )}

                    {showDetails && (
                      <div style={{ marginTop: 16 }}>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 12 }}>
                          <strong>Explanation:</strong> {email.explanation}
                        </p>
                        {email.indicators && email.indicators.length > 0 && (
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 8 }}>
                              Highlighted Phishing Indicators:
                            </div>
                            {email.indicators.map((ind, idx) => (
                              <div key={idx} className="indicator-item high">
                                <strong>{ind.label}:</strong> <span className="mono">{ind.text}</span>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                                  {ind.reason}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
