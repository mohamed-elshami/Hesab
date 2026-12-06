import { useContext } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useLocale } from "@/hooks/useLocale";
import { AuthContext } from "../context/AuthContext";
import { loginRequest, registerRequest } from "../services/auth.service";
import type { LoginPayload, RegisterPayload } from "../types/auth.types";

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}

export function useLoginMutation() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const { t } = useLocale();

  return useMutation({
    mutationFn: (payload: LoginPayload) => loginRequest(payload),
    onSuccess: ({ user }) => {
      // HttpOnly `hesab_token` is set by the API Set-Cookie; client never stores the JWT.
      setSession(user);
      toast.success(t("auth.loginSuccess"));
      navigate("/dashboard", { replace: true });
    },
  });
}

export function useRegisterMutation() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const { t } = useLocale();

  return useMutation({
    mutationFn: (payload: RegisterPayload) => registerRequest(payload),
    onSuccess: ({ user }) => {
      setSession(user);
      toast.success(t("auth.registerSuccess"));
      navigate("/dashboard", { replace: true });
    },
  });
}
