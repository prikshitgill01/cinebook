import { useState, useEffect, useCallback, useMemo } from 'react';
import AuthContext from './AuthContext';

const AUTH_STORAGE_KEY = 'cinebook_auth';

/**
 * AuthProvider — Frontend Demonstration Authentication Context.
 * Note: Persists a simulated user session in localStorage for UI/booking workflow
 * demonstration; production apps must use server-issued tokens/sessions.
 */
export function AuthProvider({ children, initialUser = undefined }) {
  const [user, setUser] = useState(() => {
    if (initialUser !== undefined) return initialUser;
    try {
      const savedUser = localStorage.getItem(AUTH_STORAGE_KEY);
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch (e) {
      console.error('Failed to sync auth in localStorage', e);
    }
  }, [user]);

  const login = useCallback((userData) => {
    setUser({
      ...userData,
      isDemoSession: true,
      signedInAt: new Date().toISOString(),
    });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isDemoAuth: true,
      login,
      logout,
    }),
    [user, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
