import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { getErrorMessage } from '../api/jobApi';

// ─── Context ──────────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
}

// ─── Provider ─────────────────────────────────────────────────────────────────
export function AuthProvider({ children }) {
  const [token,   setToken]   = useState(() => localStorage.getItem('token'));
  const [user,    setUser]    = useState(readStoredUser);
  const [loading, setLoading] = useState(Boolean(token)); // true while revalidating on mount

  // ── On mount: revalidate a stored token via GET /api/auth/me ─────────────
  useEffect(() => {
    if (!localStorage.getItem('token')) return;

    (async () => {
      try {
        const res = await api.get('/auth/me');
        setUser(res.data.data.user);
      } catch (err) {
        // Only sign out when the server rejects the token. If the server is
        // down or waking up, keep the session; pages show their own retry.
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setToken(null);
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ── Persist token to localStorage whenever it changes ─────────────────────
  const saveSession = useCallback((newToken, newUser) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }, []);

  // ── register(name, email, password) → { success, error? } ────────────────
  const register = useCallback(async (name, email, password) => {
    try {
      const res = await api.post('/auth/register', { name, email, password });
      const { token: newToken, user: newUser } = res.data.data;
      saveSession(newToken, newUser);
      return { success: true };
    } catch (err) {
      return { success: false, error: getErrorMessage(err, 'Registration failed.') };
    }
  }, [saveSession]);

  // ── login(email, password) → { success, error? } ─────────────────────────
  const login = useCallback(async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token: newToken, user: newUser } = res.data.data;
      saveSession(newToken, newUser);
      return { success: true };
    } catch (err) {
      return { success: false, error: getErrorMessage(err, 'Login failed.') };
    }
  }, [saveSession]);

  // ── requestPasswordReset(email) → { success, data?, error? } ─────────────
  const requestPasswordReset = useCallback(async (email) => {
    try {
      const res = await api.post('/auth/forgot-password', { email });
      return { success: true, data: res.data?.data };
    } catch (err) {
      return { success: false, error: getErrorMessage(err, 'Unable to process request.') };
    }
  }, []);

  // ── resetPassword(token, password) → { success, message?, error? } ───────
  const resetPassword = useCallback(async (resetToken, password) => {
    try {
      const res = await api.post(`/auth/reset-password/${encodeURIComponent(resetToken)}`, {
        password,
      });
      return { success: true, message: res.data?.data?.message };
    } catch (err) {
      return { success: false, error: getErrorMessage(err, 'Unable to reset password.') };
    }
  }, []);

  // ── logout() — clears session; route guards handle the redirect ───────────────────────
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        register,
        requestPasswordReset,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ─── Convenience hook ─────────────────────────────────────────────────────────
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

export default AuthContext;
