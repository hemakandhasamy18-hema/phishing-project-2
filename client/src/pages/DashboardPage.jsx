import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { RiskBadge } from '../components/RiskBadge';

export const DashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.getDashboard();
        setData(res);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <div className="card">Loading your dashboard statistics...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;

  const { stats, recentQuizzes, recentScans } = data;
  const totalRiskCount =
    (stats.riskBreakdown.Low || 0) + (stats.riskBreakdown.Medium || 0) + (stats.riskBreakdown.High || 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Results Dashboard</h1>
          <p>Track your phishing detection history, quiz scores, and awareness progress.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/url-checker" className="btn btn-primary btn-sm">Scan a URL</Link>
          <Link to="/quiz" className="btn btn-secondary btn-sm">Take Quiz</Link>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Quizzes Taken</div>
          <div className="stat-value">{stats.totalQuizzes}</div>
          <div className="stat-sub">Best score: {stats.bestScore}%</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Average Score</div>
          <div className="stat-value">{stats.averageScore}%</div>
          <div className="stat-sub">Awareness accuracy</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">URLs Analyzed</div>
          <div className="stat-value">{stats.totalScans}</div>
          <div className="stat-sub">Safe static checks</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">High-Risk URLs</div>
          <div className="stat-value" style={{ color: 'var(--risk-high)' }}>{stats.highRiskFound}</div>
          <div className="stat-sub">Threats flagged</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ marginBottom: 14 }}>URL Risk Distribution</h3>
        {['Low', 'Medium', 'High'].map((level) => {
          const count = stats.riskBreakdown[level] || 0;
          const pct = totalRiskCount > 0 ? Math.round((count / totalRiskCount) * 100) : 0;
          const color =
            level === 'High' ? 'var(--risk-high)' : level === 'Medium' ? 'var(--risk-medium)' : 'var(--risk-low)';
          return (
            <div key={level} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                <span>{level} Risk</span>
                <span style={{ color: 'var(--text-secondary)' }}>{count} ({pct}%)</span>
              </div>
              <div className="score-bar-track">
                <div className="score-bar-fill" style={{ width: `${pct}%`, background: color }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: 14 }}>Recent Quiz History</h3>
          {recentQuizzes.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              No quizzes completed yet. <Link to="/quiz" style={{ color: 'var(--accent-cyan)' }}>Take your first quiz</Link>.
            </p>
          ) : (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Score</th>
                    <th>Percentage</th>
                    <th>Time</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentQuizzes.map((q) => (
                    <tr key={q._id}>
                      <td>{q.score} / {q.totalQuestions}</td>
                      <td>
                        <strong style={{ color: q.percentage >= 70 ? 'var(--risk-low)' : 'var(--risk-medium)' }}>
                          {q.percentage}%
                        </strong>
                      </td>
                      <td>{q.timeTaken}s</td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                        {new Date(q.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 14 }}>Recent URL Detections</h3>
          {recentScans.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              No URLs scanned yet. <Link to="/url-checker" style={{ color: 'var(--accent-cyan)' }}>Check a suspicious link</Link>.
            </p>
          ) : (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>URL</th>
                    <th>Score</th>
                    <th>Risk</th>
                  </tr>
                </thead>
                <tbody>
                  {recentScans.map((s) => (
                    <tr key={s._id}>
                      <td className="mono" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {s.url}
                      </td>
                      <td>{s.riskScore}/100</td>
                      <td><RiskBadge level={s.riskLevel} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
