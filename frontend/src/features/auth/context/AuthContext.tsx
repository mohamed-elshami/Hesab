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
  getStoredUser,
  purgeLegacyClientToken,
  registerUnauthorizedHandler,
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
  /** Establishes client auth state after login/register (HttpOnly cookie is set by the API). */
  setSession: (user: User) => void;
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
      // Never keep a JS-readable JWT around from older builds.
      purgeLegacyClientToken();

      // Prefer cached profile for a fast paint; session validity comes from the HttpOnly cookie.
      const cachedUser = getStoredUser();
      if (cachedUser && isMounted) {
        setUser(cachedUser);
      }

      try {
        // Cookie-only auth — do not toast/redirect on anonymous 401 during bootstrap.
        const freshUser = await fetchCurrentUserRequest({
          skipUnauthorizedHandler: true,
        });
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

  const setSession = useCallback((nextUser: User) => {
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
