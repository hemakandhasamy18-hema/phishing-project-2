const API_BASE = import.meta.env.VITE_API_URL || '/api';

const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('phishguard_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
};

export const api = {
  // Auth
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/auth/me'),

  // URL Checker
  analyzeUrl: (url) => request('/urls/analyze', { method: 'POST', body: JSON.stringify({ url }) }),
  getUrlHistory: () => request('/urls/history'),
  deleteUrlHistory: (id) => request(`/urls/history/${id}`, { method: 'DELETE' }),

  // Email Examples & Pattern Checker
  getEmails: (params = '') => request(`/emails${params}`),
  analyzeEmail: (payload) => request('/emails/analyze', { method: 'POST', body: JSON.stringify(payload) }),
  createEmail: (payload) => request('/emails', { method: 'POST', body: JSON.stringify(payload) }),
  deleteEmail: (id) => request(`/emails/${id}`, { method: 'DELETE' }),

  // Quiz
  getQuestions: (admin = false) => request(`/quiz/questions${admin ? '?admin=true' : ''}`),
  submitQuiz: (payload) => request('/quiz/submit', { method: 'POST', body: JSON.stringify(payload) }),
  getQuizResults: () => request('/quiz/results'),
  getLeaderboard: () => request('/quiz/leaderboard'),
  createQuestion: (payload) => request('/quiz/questions', { method: 'POST', body: JSON.stringify(payload) }),
  deleteQuestion: (id) => request(`/quiz/questions/${id}`, { method: 'DELETE' }),

  // Dashboard
  getDashboard: () => request('/dashboard'),
  getAdminStats: () => request('/dashboard/admin'),
};
