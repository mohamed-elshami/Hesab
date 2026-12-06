import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Lock, Mail, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui";
import { useLocale } from "@/hooks/useLocale";
import { extractApiError } from "@/utils/apiClient";
import { SUPPORTED_CURRENCY_CODES } from "@/utils/currencies";
import { parseMoneyInput } from "@/utils/numericInput";
import { useLoginMutation, useRegisterMutation } from "../hooks/useAuth";
import {
  createLoginSchema,
  createRegisterSchema,
  type LoginFormValues,
  type RegisterFormValues,
} from "../types/auth.types";

interface AuthFormCardProps {
  mode: "login" | "register";
}

export function AuthFormCard({ mode }: AuthFormCardProps) {
  const navigate = useNavigate();
  const { t } = useLocale();
  const [apiError, setApiError] = useState<string | null>(null);

  const loginMutation = useLoginMutation();
  const registerMutation = useRegisterMutation();

  const loginSchema = useMemo(() => createLoginSchema(t), [t]);
  const registerSchema = useMemo(() => createRegisterSchema(t), [t]);

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      currency: "EGP",
      monthlyBudget: "",
    },
  });

  useEffect(() => {
    setApiError(null);
  }, [mode]);

  const handleModeSwitch = (nextMode: "login" | "register") => {
    setApiError(null);
    navigate(nextMode === "login" ? "/login" : "/register");
  };

  const onLoginSubmit = async (values: LoginFormValues) => {
    setApiError(null);
    try {
      await loginMutation.mutateAsync(values);
    } catch (error) {
      const parsed = extractApiError(error);
      setApiError(parsed.message);
    }
  };

  const onRegisterSubmit = async (values: RegisterFormValues) => {
    setApiError(null);
    try {
      await registerMutation.mutateAsync({
        name: values.name,
        email: values.email,
        password: values.password,
        currency: values.currency || "EGP",
        monthlyBudget:
          values.monthlyBudget.trim() === ""
            ? null
            : parseMoneyInput(values.monthlyBudget),
      });
    } catch (error) {
      const parsed = extractApiError(error);
      setApiError(parsed.message);
    }
  };

  return (
    <article className="bg-surface-container border border-outline-variant rounded-xl p-6 sm:p-8 flex flex-col gap-6">
      {/* Mode Switcher Tabs */}
      <div
        className="grid grid-cols-2 gap-1 p-1 rounded bg-surface-container-low border border-outline-variant"
        role="tablist"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          onClick={() => handleModeSwitch("login")}
          className={`py-2 px-3 rounded-sm font-label text-label-lg transition-colors duration-state-change cursor-pointer ${
            mode === "login"
              ? "bg-surface-container text-on-surface"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          {t("auth.signInTab")}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "register"}
          onClick={() => handleModeSwitch("register")}
          className={`py-2 px-3 rounded-sm font-label text-label-lg transition-colors duration-state-change cursor-pointer ${
            mode === "register"
              ? "bg-surface-container text-on-surface"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          {t("auth.registerTab")}
        </button>
      </div>

      {/* Dismissible API Error Banner */}
      {apiError && (
        <div
          role="alert"
          className="flex items-start gap-3 p-3.5 rounded bg-error-container border border-error/30 text-on-error-container"
        >
          <AlertCircle className="w-[18px] h-[18px] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex-1 flex flex-col gap-0.5">
            <p className="font-label text-label-md">{apiError}</p>
          </div>
          <button
            type="button"
            onClick={() => setApiError(null)}
            aria-label={t("common.close")}
            className="text-on-error-container hover:opacity-75 cursor-pointer"
          >
            <X className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>
      )}

      {mode === "login" ? (
        <form
          onSubmit={loginForm.handleSubmit(onLoginSubmit)}
          className="flex flex-col gap-5"
          noValidate
        >
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-on-surface">
              {t("auth.loginHeading")}
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              {t("auth.loginSub")}
            </p>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              {t("auth.emailLabel")}
            </span>
            <div className="relative flex items-center">
              <Mail
                className="w-[18px] h-[18px] text-outline absolute start-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                dir="ltr"
                placeholder={t("auth.emailPlaceholder")}
                {...loginForm.register("email")}
                className="w-full ps-10 pe-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </div>
            {loginForm.formState.errors.email && (
              <span className="font-body text-body-sm text-on-error-container">
                {loginForm.formState.errors.email.message}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              {t("auth.passwordLabel")}
            </span>
            <div className="relative flex items-center">
              <Lock
                className="w-[18px] h-[18px] text-outline absolute start-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="password"
                autoComplete="current-password"
                placeholder="••••••••••••"
                {...loginForm.register("password")}
                className="w-full ps-10 pe-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </div>
            {loginForm.formState.errors.password && (
              <span className="font-body text-body-sm text-on-error-container">
                {loginForm.formState.errors.password.message}
              </span>
            )}
          </label>

          <Button
            type="submit"
            variant="primary"
            isLoading={loginMutation.isPending}
            className="w-full"
          >
            {loginMutation.isPending
              ? t("auth.signingIn")
              : t("auth.signInBtn")}
          </Button>

          <p className="text-center font-body text-body-sm text-on-surface-variant">
            <span>{t("auth.noAccount")}</span>{" "}
            <button
              type="button"
              onClick={() => handleModeSwitch("register")}
              className="font-label text-label-md text-primary hover:underline cursor-pointer"
            >
              {t("auth.switchToRegister")}
            </button>
          </p>
        </form>
      ) : (
        <form
          onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-on-surface">
              {t("auth.registerHeading")}
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              {t("auth.registerSub")}
            </p>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              {t("auth.fullNameLabel")}
            </span>
            <input
              type="text"
              autoComplete="name"
              placeholder={t("auth.fullNamePlaceholder")}
              {...registerForm.register("name")}
              className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
            {registerForm.formState.errors.name && (
              <span className="font-body text-body-sm text-on-error-container">
                {registerForm.formState.errors.name.message}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              {t("auth.emailLabel")}
            </span>
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              dir="ltr"
              placeholder={t("auth.emailPlaceholder")}
              {...registerForm.register("email")}
              className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
            {registerForm.formState.errors.email && (
              <span className="font-body text-body-sm text-on-error-container">
                {registerForm.formState.errors.email.message}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              {t("auth.passwordLabel")}
            </span>
            <input
              type="password"
              autoComplete="new-password"
              placeholder={t("auth.passwordPlaceholder")}
              {...registerForm.register("password")}
              className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
            {registerForm.formState.errors.password && (
              <span className="font-body text-body-sm text-on-error-container">
                {registerForm.formState.errors.password.message}
              </span>
            )}
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                {t("auth.currencyLabel")}
              </span>
              <select
                {...registerForm.register("currency")}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              >
                {SUPPORTED_CURRENCY_CODES.map((code) => (
                  <option key={code} value={code}>
                    {t(`currencies.${code}`)}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">
                {t("auth.budgetOptional")}
              </span>
              <input
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="5000.00"
                {...registerForm.register("monthlyBudget")}
                className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-body-md text-on-surface tabular-nums placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
              {registerForm.formState.errors.monthlyBudget && (
                <span className="font-body text-body-sm text-on-error-container">
                  {registerForm.formState.errors.monthlyBudget.message}
                </span>
              )}
            </label>
          </div>

          <Button
            type="submit"
            variant="primary"
            isLoading={registerMutation.isPending}
            className="w-full"
          >
            {registerMutation.isPending
              ? t("auth.creatingAccount")
              : t("auth.createAccountBtn")}
          </Button>

          <p className="text-center font-body text-body-sm text-on-surface-variant">
            <span>{t("auth.haveAccount")}</span>{" "}
            <button
              type="button"
              onClick={() => handleModeSwitch("login")}
              className="font-label text-label-md text-primary hover:underline cursor-pointer"
            >
              {t("auth.switchToLogin")}
            </button>
          </p>
        </form>
      )}
    </article>
  );
}
