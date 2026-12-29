import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const features = [
  {
    icon: '🔗',
    title: 'Suspicious URL Checker',
    desc: 'Statically inspect URL structure, HTTPS usage, IP hosts, lookalike brand domains, and risky TLDs without ever opening the link.',
  },
  {
    icon: '📧',
    title: 'Phishing Email Lab',
    desc: 'Compare legitimate and phishing emails side-by-side, explore interactive simulations, and analyze pasted email patterns.',
  },
  {
    icon: '🧠',
    title: 'Timed Awareness Quiz',
    desc: 'Test your instincts with real-world cybersecurity scenarios, countdown timer, instant scoring, and detailed explanations.',
  },
  {
    icon: '📊',
    title: 'Progress & Leaderboard',
    desc: 'Track your URL scan history, quiz accuracy trends, and climb the awareness leaderboard with persistent MongoDB records.',
  },
];

export const LandingPage = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <header className="navbar">
        <div className="navbar-left">
          <div className="brand-icon">P</div>
          <span className="navbar-title">PhishGuard Platform</span>
        </div>
        <div className="navbar-right">
          <button className="btn btn-secondary btn-sm" onClick={toggleTheme}>
            {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
          </button>
          <Link to="/login" className="btn btn-secondary btn-sm">
            Sign In
          </Link>
          <Link to="/register" className="btn btn-primary btn-sm">
            Get Started
          </Link>
        </div>
      </header>

      <section className="landing-hero">
        <div className="hero-badge">🛡️ Cybersecurity Awareness & Detection</div>
        <h1>
          Outsmart Phishing Before It <span className="gradient-text">Reaches You</span>
        </h1>
        <p>
          A full-stack training and detection platform to identify suspicious URLs, recognize
          deceptive emails, test your security instincts, and track your awareness progress.
        </p>
        <div className="hero-actions">
          <Link to="/register" className="btn btn-primary">
            Create Free Account
          </Link>
          <Link to="/login" className="btn btn-secondary">
            Open Security Dashboard
          </Link>
        </div>
      </section>

      <section className="features-grid">
        {features.map((f) => (
          <div className="card" key={f.title}>
            <div style={{ fontSize: '1.8rem', marginBottom: 12 }}>{f.icon}</div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>{f.title}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>{f.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
};
