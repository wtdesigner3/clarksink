'use client';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          setUser(data.user);
          return;
        }
      }
    } catch {
      // network error
    }
    setUser(null);
  }, []);

  useEffect(() => {
    loadUser().finally(() => setLoading(false));
  }, [loadUser]);

  function login(userData) {
    setUser(userData);
  }

  async function logout(redirectTo = '/admin/login') {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // ignore
    }
    setUser(null);
    window.location.href = redirectTo;
  }

  function hasPermission(module, action) {
    if (!user) return false;
    if (user.role === 'super_admin') return true;
    const allowed = user.permissions?.[module] || [];
    return allowed.includes(action);
  }

  function isSuperAdmin() {
    return user?.role === 'super_admin';
  }

  function hasModuleAccess(module) {
    if (!user) return false;
    if (user.role === 'super_admin') return true;
    const allowed = user.permissions?.[module] || [];
    return allowed.length > 0;
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout, loadUser, hasPermission, hasModuleAccess, isSuperAdmin }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
