import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import './Login.css';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const companyId = await authService.login({ username, password });
      login(username, companyId);
      navigate('/dashboard');
    } catch {
      setError('Usuário ou senha incorretos.');
    } finally { setLoading(false); }
  }

  return (
    <div className="login-bg">
      <div className="login-card">
        <div className="login-logo">
          <svg width="48" height="48" viewBox="0 0 44 44" fill="none">
            <circle cx="22" cy="28" r="13" fill="#7B2D8B"/>
            <circle cx="16" cy="20" r="8" fill="#B06EC4"/>
            <circle cx="28" cy="20" r="8" fill="#B06EC4"/>
            <circle cx="22" cy="15" r="6" fill="#7B2D8B"/>
            <rect x="20" y="28" width="4" height="10" rx="2" fill="#4A1060"/>
            <circle cx="22" cy="27" r="2" fill="#fff" opacity="0.4"/>
          </svg>
          <div>
            <div className="login-brand">AmoraEstoque</div>
            <div className="login-tagline">Gestão de estoque simples e moderna</div>
          </div>
        </div>
        <h1 className="login-title">Entrar na sua conta</h1>
        {error && <div className="login-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Usuário</label>
            <input value={username} onChange={e => setUsername(e.target.value)} placeholder="seu usuário" required autoFocus />
          </div>
          <div className="field">
            <label>Senha</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••" required />
          </div>
          <button type="submit" className="btn btn-primary" style={{width:'100%',padding:'13px',fontSize:'15px'}} disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
        <p className="login-footer">AmoraEstoque © {new Date().getFullYear()}</p>
      </div>
    </div>
  );
}