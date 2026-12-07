import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { User, UserRole } from '@/features/users/types/user.types';
import {
  getMeRequest,
  loginRequest,
  logoutRequest,
  refreshSessionRequest,
  registerRequest,
} from '../api/auth.api';
import {
  clearAccessToken,
  registerSessionExpiredHandler,
  setAccessToken,
} from '../lib/tokenStore';
import { LoginPayload, RegisterPayload } from '../types/auth.types';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateCurrentUser: (user: User) => void;
  hasRole: (...roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    registerSessionExpiredHandler(() => {
      setUser(null);
      queryClient.clear();
      toast.error('Your session has expired. Please sign in again.');
    });

    return () => {
      registerSessionExpiredHandler(null);
    };
  }, [queryClient]);

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        const session = await refreshSessionRequest();
        if (!active) return;
        setAccessToken(session.accessToken);
        setUser(session.user);
      } catch {
        if (!active) return;
        clearAccessToken();
        setUser(null);
      } finally {
        if (active) {
          setIsInitializing(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (payload: LoginPayload): Promise<User> => {
      const session = await loginRequest(payload);
      setAccessToken(session.accessToken);
      setUser(session.user);
      queryClient.clear();
      return session.user;
    },
    [queryClient],
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<User> => {
      const session = await registerRequest(payload);
      setAccessToken(session.accessToken);
      setUser(session.user);
      queryClient.clear();
      return session.user;
    },
    [queryClient],
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await logoutRequest();
    } catch {
      // Clear local session even if logout network call fails
    } finally {
      clearAccessToken();
      setUser(null);
      queryClient.clear();
    }
  }, [queryClient]);

  const refreshUser = useCallback(async (): Promise<void> => {
    const me = await getMeRequest();
    setUser(me);
  }, []);

  const updateCurrentUser = useCallback((nextUser: User) => {
    setUser(nextUser);
  }, []);

  const hasRole = useCallback(
    (...roles: UserRole[]): boolean => {
      if (!user) return false;
      return roles.includes(user.role);
    },
    [user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      login,
      register,
      logout,
      refreshUser,
      updateCurrentUser,
      hasRole,
    }),
    [
      user,
      isInitializing,
      login,
      register,
      logout,
      refreshUser,
      updateCurrentUser,
      hasRole,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
