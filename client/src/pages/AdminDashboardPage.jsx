import { useEffect, useState } from 'react';
import { api } from '../services/api';

export const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [emails, setEmails] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // New Question Form
  const [qForm, setQForm] = useState({
    question: '',
    opt0: '',
    opt1: '',
    opt2: '',
    opt3: '',
    correctAnswer: 0,
    explanation: '',
    category: 'Email Phishing',
    difficulty: 'Medium',
  });

  const loadAll = async () => {
    try {
      const [sRes, qRes, eRes] = await Promise.all([
        api.getAdminStats(),
        api.getQuestions(true),
        api.getEmails(),
      ]);
      setStats(sRes.adminStats);
      setQuestions(qRes.questions || []);
      setEmails(eRes.examples || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await api.createQuestion({
        question: qForm.question,
        options: [qForm.opt0, qForm.opt1, qForm.opt2, qForm.opt3].filter(Boolean),
        correctAnswer: Number(qForm.correctAnswer),
        explanation: qForm.explanation,
        category: qForm.category,
        difficulty: qForm.difficulty,
      });
      setMessage('Quiz question added successfully.');
      setQForm({
        question: '', opt0: '', opt1: '', opt2: '', opt3: '',
        correctAnswer: 0, explanation: '', category: 'Email Phishing', difficulty: 'Medium',
      });
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteQuestion = async (id) => {
    try {
      await api.deleteQuestion(id);
      setMessage('Quiz question deleted.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteEmail = async (id) => {
    try {
      await api.deleteEmail(id);
      setMessage('Email example deleted.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Manage quiz questions, email examples, and monitor platform activity.</p>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Registered Users</div>
            <div className="stat-value">{stats.users}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Quiz Questions</div>
            <div className="stat-value">{stats.questions}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Email Examples</div>
            <div className="stat-value">{stats.examples}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total URL Scans</div>
            <div className="stat-value">{stats.scans}</div>
          </div>
        </div>
      )}

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <h3 style={{ marginBottom: 14 }}>Add Quiz Question</h3>
          <form onSubmit={handleAddQuestion}>
            <div className="form-group">
              <label className="form-label">Question Text</label>
              <input className="form-input" value={qForm.question} onChange={(e) => setQForm({ ...qForm, question: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Option A</label>
              <input className="form-input" value={qForm.opt0} onChange={(e) => setQForm({ ...qForm, opt0: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Option B</label>
              <input className="form-input" value={qForm.opt1} onChange={(e) => setQForm({ ...qForm, opt1: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Option C</label>
              <input className="form-input" value={qForm.opt2} onChange={(e) => setQForm({ ...qForm, opt2: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Option D</label>
              <input className="form-input" value={qForm.opt3} onChange={(e) => setQForm({ ...qForm, opt3: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Correct Answer Index (0=A, 1=B, 2=C, 3=D)</label>
              <select className="form-select" value={qForm.correctAnswer} onChange={(e) => setQForm({ ...qForm, correctAnswer: e.target.value })}>
                <option value={0}>A (0)</option>
                <option value={1}>B (1)</option>
                <option value={2}>C (2)</option>
                <option value={3}>D (3)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Explanation</label>
              <textarea className="form-textarea" value={qForm.explanation} onChange={(e) => setQForm({ ...qForm, explanation: e.target.value })} required />
            </div>
            <button type="submit" className="btn btn-primary">Add Question</button>
          </form>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 14 }}>Manage Questions ({questions.length})</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 540, overflowY: 'auto' }}>
            {questions.map((q) => (
              <div key={q._id} style={{ padding: 12, border: '1px solid var(--border-color)', borderRadius: 8 }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: 6 }}>{q.question}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="role-tag">{q.category}</span>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDeleteQuestion(q._id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 14 }}>Manage Email Examples ({emails.length})</h3>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Sender</th>
                <th>Type</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {emails.map((em) => (
                <tr key={em._id}>
                  <td>{em.subject}</td>
                  <td className="mono">{em.senderEmail}</td>
                  <td>
                    <span className={`risk-badge ${em.isPhishing ? 'risk-high' : 'risk-low'}`}>
                      {em.isPhishing ? 'Phishing' : 'Legitimate'}
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteEmail(em._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
