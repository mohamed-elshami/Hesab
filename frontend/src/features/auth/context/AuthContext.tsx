import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import type { User } from "@/types/api";
import i18n from "@/i18n";
import {
  clearAuthStorage,
  getAuthToken,
  getStoredUser,
  registerUnauthorizedHandler,
  setAuthToken,
  setStoredUser,
} from "@/utils/apiClient";
import {
  fetchCurrentUserRequest,
  logoutRequest,
} from "../services/auth.service";

export interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isHydrating: boolean;
  setSession: (user: User, token: string) => void;
  updateUser: (user: User) => void;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [isHydrating, setIsHydrating] = useState(true);

  useEffect(() => {
    const unregister = registerUnauthorizedHandler(() => {
      setUser(null);
      queryClient.clear();
      toast.error(i18n.t("session.expired"));
      navigate("/login", { replace: true });
    });

    return unregister;
  }, [navigate, queryClient]);

  useEffect(() => {
    let isMounted = true;

    async function hydrateSession() {
      const token = getAuthToken();
      if (!token) {
        clearAuthStorage();
        if (isMounted) {
          setUser(null);
          setIsHydrating(false);
        }
        return;
      }

      const cachedUser = getStoredUser();
      if (cachedUser && isMounted) {
        setUser(cachedUser);
      }

      try {
        const freshUser = await fetchCurrentUserRequest();
        if (isMounted) {
          setUser(freshUser);
          setStoredUser(freshUser);
        }
      } catch {
        clearAuthStorage();
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsHydrating(false);
        }
      }
    }

    void hydrateSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const setSession = useCallback((nextUser: User, token: string) => {
    setAuthToken(token);
    setStoredUser(nextUser);
    setUser(nextUser);
    setIsHydrating(false);
  }, []);

  const updateUser = useCallback((nextUser: User) => {
    setStoredUser(nextUser);
    setUser(nextUser);
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch {
      // Clear local session even if backend session is already expired
    } finally {
      clearAuthStorage();
      setUser(null);
      queryClient.clear();
      navigate("/login", { replace: true });
    }
  }, [navigate, queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isHydrating,
      setSession,
      updateUser,
      logout,
    }),
    [user, isHydrating, setSession, updateUser, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
