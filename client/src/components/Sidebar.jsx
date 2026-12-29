import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/url-checker', label: 'URL Checker', icon: '🔗' },
  { to: '/emails', label: 'Email Examples', icon: '📧' },
  { to: '/quiz', label: 'Awareness Quiz', icon: '🧠' },
  { to: '/leaderboard', label: 'Leaderboard', icon: '🏆' },
  { to: '/tips', label: 'Safety Tips', icon: '🛡️' },
];

export const Sidebar = ({ isOpen, onClose }) => {
  const { isAdmin } = useAuth();

  return (
    <>
      <div className={`sidebar-backdrop ${isOpen ? 'open' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">P</div>
          <span>PhishGuard</span>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Platform</div>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}

          {isAdmin && (
            <>
              <div className="nav-section-label">Administration</div>
              <NavLink
                to="/admin"
                onClick={onClose}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <span>⚙️</span>
                <span>Admin Panel</span>
              </NavLink>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div>Educational Security Suite</div>
          <div style={{ marginTop: 4, color: 'var(--accent-cyan)' }}>Safe Static Analysis Only</div>
        </div>
      </aside>
    </>
  );
};
