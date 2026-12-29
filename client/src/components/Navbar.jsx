import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export const Navbar = ({ onMenuClick, title = 'Phishing Awareness & Detection' }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button className="menu-btn" onClick={onMenuClick} aria-label="Toggle Menu">
          ☰
        </button>
        <div className="navbar-title">{title}</div>
      </div>

      <div className="navbar-right">
        <button className="btn btn-secondary btn-sm" onClick={toggleTheme} title="Toggle Theme">
          {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
        </button>

        {user && (
          <>
            <div className="user-pill">
              <span>{user.name}</span>
              {user.role === 'admin' && <span className="role-tag">Admin</span>}
            </div>
            <button className="btn btn-danger btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </header>
  );
};
