import { createContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api/auth.api.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while we check an existing token

  // On first load, if a token exists, validate it by fetching the current user.
  useEffect(() => {
    authApi.me()
      .then((res) => setUser(res.data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (c) => { const res = await authApi.login(c); setUser(res.data.user); }, []);
  const register = useCallback(async (p) => { const res = await authApi.register(p); setUser(res.data.user); }, []);
  const logout = useCallback(async () => { try { await authApi.logout(); } finally { setUser(null); } }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
