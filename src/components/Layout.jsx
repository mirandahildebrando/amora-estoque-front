import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import './Layout.css';

const AmoraLogo = () => (
  <svg width="34" height="34" viewBox="0 0 44 44" fill="none">
    <circle cx="22" cy="28" r="13" fill="#7B2D8B"/>
    <circle cx="16" cy="20" r="8" fill="#B06EC4"/>
    <circle cx="28" cy="20" r="8" fill="#B06EC4"/>
    <circle cx="22" cy="15" r="6" fill="#7B2D8B"/>
    <rect x="20" y="28" width="4" height="10" rx="2" fill="#4A1060"/>
    <circle cx="22" cy="27" r="2" fill="#fff" opacity="0.4"/>
  </svg>
);

export function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  async function handleLogout() {
    try { await authService.logout(); } catch {}
    logout();
    navigate('/login');
  }

  const links = [
    { to: '/dashboard', icon: '▦', label: 'Dashboard' },
    { to: '/produtos', icon: '◫', label: 'Produtos' },
    { to: '/vendas', icon: '◈', label: 'Vendas' },
    ...(user?.isAdmin ? [{ to: '/empresas', icon: '◉', label: 'Empresas' }] : []),
  ];

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <AmoraLogo />
          <span className="sidebar-brand">AmoraEstoque</span>
        </div>
        <nav className="sidebar-nav">
          {links.map(l => (
            <Link key={l.to} to={l.to}
              className={`nav-link ${location.pathname === l.to ? 'active' : ''}`}>
              <span className="nav-icon">{l.icon}</span>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-badge">
            <div className="user-avatar">{user?.username?.[0]?.toUpperCase()}</div>
            <div>
              <div className="user-name">{user?.username}</div>
              <div className="user-role">{user?.isAdmin ? 'Administrador' : 'Empresa'}</div>
            </div>
          </div>
          <button className="btn-logout" onClick={handleLogout}>Sair</button>
        </div>
      </aside>
      <main className="layout-main">{children}</main>
    </div>
  );
}