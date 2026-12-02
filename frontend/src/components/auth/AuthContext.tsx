'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AuthUserDTO } from '@/types/auth';

interface AuthContextValue {
  user: AuthUserDTO | null;
  loading: boolean;
  refreshUser: () => Promise<AuthUserDTO | null>;
  logout: () => Promise<void>;
  ownsStation: (stationId: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUserDTO | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async (): Promise<AuthUserDTO | null> => {
    try {
      const res = await fetch('/api/auth/me', {
        credentials: 'include',
        cache: 'no-store',
      });
      if (!res.ok) {
        setUser(null);
        return null;
      }
      const json = await res.json();
      const nextUser = (json.data as AuthUserDTO | null) ?? null;
      setUser(nextUser);
      return nextUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
    setUser(null);
  }, []);

  const ownsStation = useCallback(
    (stationId: string) => Boolean(user?.ownedStations.some((s) => s.id === stationId)),
    [user]
  );

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, logout, ownsStation }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
