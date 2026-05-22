import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('amora_user');
    return saved ? JSON.parse(saved) : null;
  });

  function login(username, companyId) {
    const u = { username, companyId, isAdmin: companyId === 0 };
    setUser(u);
    localStorage.setItem('amora_user', JSON.stringify(u));
  }

  function logout() {
    setUser(null);
    localStorage.removeItem('amora_user');
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}