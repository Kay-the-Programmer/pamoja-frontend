import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api, tokenStore } from './api';
import { User } from './types';

interface AuthState {
  user: User | null;
  loading: boolean;
  setSession: (access: string, refresh: string, user: User) => void;
  refreshUser: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Restore the cached user synchronously so a returning user lands straight in
  // the app — no login flash — while we revalidate in the background.
  const cached = tokenStore.getUser<User>();
  const hasSession = !!(tokenStore.access || tokenStore.refresh);
  const [user, setUser] = useState<User | null>(hasSession ? cached : null);
  // Only block the UI with a spinner when we have a session but nothing cached
  // to show yet.
  const [loading, setLoading] = useState(hasSession && !cached);

  const refreshUser = async () => {
    if (!tokenStore.access && !tokenStore.refresh) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      // The axios interceptor transparently refreshes an expired access token
      // using the long-lived refresh token, so this succeeds for any valid
      // session and the user stays logged in.
      const { data } = await api.get<User>('/users/me');
      setUser(data);
      tokenStore.setUser(data);
    } catch {
      // Only give up once the refresh token is truly invalid/expired.
      tokenStore.clear();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setSession = (access: string, refresh: string, u: User) => {
    tokenStore.set(access, refresh);
    tokenStore.setUser(u);
    setUser(u);
    setLoading(false);
  };

  const logout = () => {
    api.post('/auth/logout').catch(() => undefined);
    tokenStore.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, setSession, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
