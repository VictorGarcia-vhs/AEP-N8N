import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { User } from '@/types';
import * as authService from '@/services/auth/authService';

const SESSION_KEY = 'aep_soar_session';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    restoreSession();
  }, []);

  const restoreSession = async () => {
    try {
      const stored = await SecureStore.getItemAsync(SESSION_KEY);
      if (stored) {
        setUser(JSON.parse(stored) as User);
      }
    } catch {
      // SecureStore indisponível (ex: web) — sessão não restaurada
    } finally {
      setIsLoading(false);
    }
  };

  const login = useCallback(async (email: string, password: string) => {
    const result = await authService.login({ email, password });

    if (result.success && result.user) {
      setUser(result.user);
      try {
        await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(result.user));
      } catch {
        // Persistência opcional em ambientes sem SecureStore
      }
      return { success: true };
    }

    return { success: false, error: result.error ?? 'Falha na autenticação.' };
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    try {
      await SecureStore.deleteItemAsync(SESSION_KEY);
    } catch {
      // noop
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      logout,
    }),
    [user, isLoading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
