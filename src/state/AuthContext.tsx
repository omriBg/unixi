import {
  createContext,
  PropsWithChildren,
  useContext,
  useMemo,
  useState,
} from 'react';
import type { User } from '../types/user';

type AuthState = {
  user: User | null;
  isAuthenticated: boolean;
  authError: string | null;
  apiBaseUrl: string | null;
  appId: string | null;
};

type AuthContextValue = AuthState & {
  setResolvedUser: (user: User, config?: { apiBaseUrl?: string | null; appId?: string | null }) => void;
  setAuthenticated: (isAuthenticated: boolean) => void;
  setAuthError: (error: string | null) => void;
  resetSession: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthErrorState] = useState<string | null>(null);
  const [apiBaseUrl, setApiBaseUrl] = useState<string | null>(null);
  const [appId, setAppId] = useState<string | null>(null);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated,
      authError,
      apiBaseUrl,
      appId,
      setResolvedUser: (nextUser, config) => {
        setUser(nextUser);
        setApiBaseUrl(config?.apiBaseUrl ?? null);
        setAppId(config?.appId ?? null);
        setIsAuthenticated(false);
        setAuthErrorState(null);
      },
      setAuthenticated: (nextValue) => {
        setIsAuthenticated(nextValue);
      },
      setAuthError: (nextError) => {
        setAuthErrorState(nextError);
      },
      resetSession: () => {
        setUser(null);
        setApiBaseUrl(null);
        setAppId(null);
        setIsAuthenticated(false);
        setAuthErrorState(null);
      },
    }),
    [apiBaseUrl, appId, authError, isAuthenticated, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}
