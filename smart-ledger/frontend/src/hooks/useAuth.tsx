'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

type AuthUser = { id: string; email: string; name: string };

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  register: (email: string, password: string, name: string) => Promise<{ email: string }>;
  login: (email: string, password: string) => Promise<void>;
  completeAuth: (accessToken: string, user: AuthUser) => void;
  logout: () => void;
  updateUserName: (name: string) => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = 'smart-ledger-auth';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const raw = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setUser(parsed.user);
        setToken(parsed.accessToken);
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    setLoading(false);
  }, []);

  const persist = (accessToken: string, u: AuthUser) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ accessToken, user: u }));
    setToken(accessToken);
    setUser(u);
  };

  const register = async (email: string, password: string, name: string) => {
    const res = await api.register(email, password, name);
    return { email: res.email };
  };

  const login = async (email: string, password: string) => {
    const res = await api.login(email, password);
    persist(res.accessToken, res.user);
    router.push('/dashboard');
  };

  const completeAuth = (accessToken: string, u: AuthUser) => {
    persist(accessToken, u);
    router.push('/dashboard');
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
    setToken(null);
    router.push('/login');
  };

  const updateUserName = (name: string) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, name };
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...parsed, user: updated }));
        } catch {
          /* ignore */
        }
      }
      return updated;
    });
  };

  return (
    <AuthContext.Provider
      value={{ user, token, loading, register, login, completeAuth, logout, updateUserName }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}