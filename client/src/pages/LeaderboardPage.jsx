import { useEffect, useState } from 'react';
import { api } from '../services/api';

export const LeaderboardPage = () => {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadLeaderboard = async () => {
      try {
        const res = await api.getLeaderboard();
        setLeaders(res.leaderboard || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadLeaderboard();
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Quiz Leaderboard</h1>
          <p>Top performers ranked by best phishing awareness quiz score and speed.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {loading ? (
          <p>Loading leaderboard rankings...</p>
        ) : leaders.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>
            No quiz attempts yet. Complete a quiz to claim the #1 spot!
          </p>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>User</th>
                  <th>Best Score</th>
                  <th>Average Score</th>
                  <th>Attempts</th>
                  <th>Fastest Time</th>
                </tr>
              </thead>
              <tbody>
                {leaders.map((entry, idx) => (
                  <tr key={entry.userId}>
                    <td>
                      <strong>{idx === 0 ? '🥇 #1' : idx === 1 ? '🥈 #2' : idx === 2 ? '🥉 #3' : `#${idx + 1}`}</strong>
                    </td>
                    <td>{entry.name}</td>
                    <td>
                      <strong style={{ color: 'var(--accent-cyan)' }}>{entry.bestScore}%</strong>
                    </td>
                    <td>{entry.averageScore}%</td>
                    <td>{entry.attempts}</td>
                    <td>{entry.bestTime}s</td>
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
