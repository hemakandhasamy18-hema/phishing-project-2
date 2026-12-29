import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { RiskBadge } from '../components/RiskBadge';

const sampleUrls = [
  'http://paypal.com.verify-account-now.xyz/login',
  'http://198.51.100.24/secure/banking-update',
  'https://www.github.com/features',
];

export const UrlCheckerPage = () => {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadHistory = async () => {
    try {
      const res = await api.getUrlHistory();
      setHistory(res.history || []);
    } catch {
      // Ignore silent history errors
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const res = await api.analyzeUrl(url);
      setResult(res.result);
      loadHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteUrlHistory(id);
      setHistory((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const getScoreColor = (score) =>
    score >= 60 ? 'var(--risk-high)' : score >= 30 ? 'var(--risk-medium)' : 'var(--risk-low)';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Suspicious URL Checker</h1>
          <p>Analyze URLs safely using static pattern inspection. Links are never opened or fetched.</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="alert alert-info">
          🛡️ Safety Guarantee: This tool never visits or executes the submitted URL. It inspects structure, protocol, domain patterns, and phishing indicators locally on the server.
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleAnalyze}>
          <div className="form-group">
            <label className="form-label" htmlFor="url-input">Enter URL to Analyze</label>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <input
                id="url-input"
                type="text"
                className="form-input mono"
                style={{ flex: 1, minWidth: 260 }}
                placeholder="https://example.com or http://suspicious-login.xyz"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Analyzing...' : 'Analyze URL'}
              </button>
            </div>
          </div>
        </form>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 8 }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Try sample:</span>
          {sampleUrls.map((s) => (
            <button
              key={s}
              type="button"
              className="btn btn-secondary btn-sm mono"
              style={{ fontSize: '0.75rem' }}
              onClick={() => setUrl(s)}
            >
              {s.slice(0, 36)}...
            </button>
          ))}
        </div>
      </div>

      {result && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ marginBottom: 4 }}>Analysis Result</h3>
              <div className="mono" style={{ color: 'var(--text-secondary)' }}>{result.url}</div>
            </div>
            <RiskBadge level={result.riskLevel} />
          </div>

          <div style={{ marginTop: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
              <span>Phishing Risk Score</span>
              <span style={{ color: getScoreColor(result.riskScore) }}>{result.riskScore} / 100</span>
            </div>
            <div className="score-bar-track">
              <div
                className="score-bar-fill"
                style={{ width: `${result.riskScore}%`, background: getScoreColor(result.riskScore) }}
              />
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginTop: 8 }}>
              {result.summary}
            </p>
          </div>

          <div style={{ marginTop: 20 }}>
            <h4 style={{ marginBottom: 12 }}>
              Detected Indicators ({result.indicators.length})
            </h4>
            {result.indicators.length === 0 ? (
              <div className="alert alert-success">
                No suspicious structural indicators detected in this URL.
              </div>
            ) : (
              result.indicators.map((ind, idx) => (
                <div key={idx} className={`indicator-item ${ind.severity}`}>
                  <div style={{ fontWeight: 700, marginBottom: 2 }}>{ind.title}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{ind.description}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <div className="card">
        <h3 style={{ marginBottom: 14 }}>Your Detection History</h3>
        {history.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No previous scans saved yet.</p>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>URL</th>
                  <th>Score</th>
                  <th>Risk Level</th>
                  <th>Scanned</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={item._id}>
                    <td className="mono" style={{ maxWidth: 320, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.url}
                    </td>
                    <td>{item.riskScore}/100</td>
                    <td><RiskBadge level={item.riskLevel} /></td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                      {new Date(item.createdAt).toLocaleString()}
                    </td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item._id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
