import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, LogOut } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui";
import { useAuth } from "@/features/auth";
import { useLocale } from "@/hooks/useLocale";
import { extractApiError } from "@/utils/apiClient";
import {
  isSupportedCurrency,
  SUPPORTED_CURRENCY_CODES,
  type SupportedCurrencyCode,
} from "@/utils/currencies";
import { getInitials } from "@/utils/formatters";
import { parseMoneyInput } from "@/utils/numericInput";
import {
  useProfileQuery,
  useUpdateProfileMutation,
} from "../hooks/useUserProfile";
import {
  createUpdateProfileSchema,
  type UpdateProfileFormValues,
} from "../types/user.types";

export function ProfileSettingsPage() {
  const { user: authUser, logout } = useAuth();
  const { t } = useLocale();
  const profileQuery = useProfileQuery();
  const updateMutation = useUpdateProfileMutation();

  const [savedBanner, setSavedBanner] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const activeUser = profileQuery.data ?? authUser;
  const updateProfileSchema = useMemo(() => createUpdateProfileSchema(t), [t]);

  const rawCurrency = activeUser?.currency ?? "EGP";
  const resolvedCurrency: SupportedCurrencyCode = isSupportedCurrency(
    rawCurrency,
  )
    ? rawCurrency
    : "EGP";

  const form = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: activeUser?.name ?? "",
      currency: resolvedCurrency,
      monthlyBudget:
        activeUser?.monthlyBudget !== null &&
        activeUser?.monthlyBudget !== undefined
          ? String(activeUser.monthlyBudget)
          : "",
    },
  });

  useEffect(() => {
    if (!activeUser) return;
    form.reset({
      name: activeUser.name,
      currency: isSupportedCurrency(activeUser.currency)
        ? activeUser.currency
        : "EGP",
      monthlyBudget:
        activeUser.monthlyBudget !== null &&
        activeUser.monthlyBudget !== undefined
          ? String(activeUser.monthlyBudget)
          : "",
    });
  }, [activeUser, form]);

  const onSubmit = async (values: UpdateProfileFormValues) => {
    setApiError(null);
    setSavedBanner(false);
    try {
      await updateMutation.mutateAsync({
        name: values.name,
        currency: values.currency,
        monthlyBudget:
          values.monthlyBudget.trim() === ""
            ? null
            : parseMoneyInput(values.monthlyBudget),
      });
      setSavedBanner(true);
    } catch (error) {
      setApiError(extractApiError(error).message);
    }
  };

  const showProfileSkeleton =
    profileQuery.isLoading && !activeUser && !profileQuery.isError;

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg text-on-surface">
          {t("profile.title")}
        </h1>
        <p className="font-body text-body-sm text-on-surface-variant">
          {t("profile.subtitle")}
        </p>
      </header>

      {showProfileSkeleton ? (
        <article
          aria-busy="true"
          aria-label={t("profile.loadingAria")}
          className="bg-surface-container border border-outline-variant rounded-xl overflow-hidden"
        >
          <section className="p-6 flex flex-col gap-5 border-b border-outline-variant">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-surface-container-low animate-pulse shrink-0" />
              <div className="flex flex-col gap-2 flex-1">
                <div className="h-5 w-40 rounded bg-surface-container-low animate-pulse" />
                <div className="h-4 w-56 rounded bg-surface-container-low animate-pulse" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <div className="h-4 w-24 rounded bg-surface-container-low animate-pulse" />
                <div className="h-11 w-full rounded bg-surface-container-low animate-pulse" />
              </div>
              <div className="flex flex-col gap-2">
                <div className="h-4 w-28 rounded bg-surface-container-low animate-pulse" />
                <div className="h-11 w-full rounded bg-surface-container-low animate-pulse" />
              </div>
            </div>
          </section>
          <section className="p-6 flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <div className="h-5 w-48 rounded bg-surface-container-low animate-pulse" />
              <div className="h-4 w-64 rounded bg-surface-container-low animate-pulse" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="h-11 w-full rounded bg-surface-container-low animate-pulse" />
              <div className="h-11 w-full rounded bg-surface-container-low animate-pulse" />
            </div>
          </section>
          <footer className="px-6 py-4 bg-surface border-t border-outline-variant flex justify-between gap-3">
            <div className="h-10 w-28 rounded bg-surface-container-low animate-pulse" />
            <div className="h-10 w-36 rounded bg-primary-container animate-pulse" />
          </footer>
        </article>
      ) : profileQuery.isError && !activeUser ? (
        <div
          role="alert"
          className="bg-error-container border border-error/30 rounded-xl p-5 flex items-center justify-between gap-4 text-on-error-container"
        >
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <p className="font-body text-body-md">{t("profile.loadError")}</p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void profileQuery.refetch()}
          >
            {t("common.retry")}
          </Button>
        </div>
      ) : (
        <article className="bg-surface-container border border-outline-variant rounded-xl overflow-hidden">
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            {/* User Profile Info Section */}
            <section className="p-6 flex flex-col gap-5 border-b border-outline-variant">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <span className="font-title text-title-md">
                    {getInitials(activeUser?.name ?? "U")}
                  </span>
                </div>
                <div>
                  <h2 className="font-title text-title-lg text-on-surface">
                    {t("profile.profileSection")}
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {t("profile.profileDesc")}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">
                    {t("profile.nameLabel")}
                  </span>
                  <input
                    type="text"
                    {...form.register("name")}
                    className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                  />
                  {form.formState.errors.name && (
                    <span className="font-body text-body-sm text-on-error-container">
                      {form.formState.errors.name.message}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">
                    {t("profile.emailLabel")}
                  </span>
                  <input
                    type="email"
                    value={activeUser?.email ?? ""}
                    readOnly
                    disabled
                    dir="ltr"
                    className="w-full px-3.5 py-2.5 rounded bg-surface-container-low border border-outline-variant text-body-md text-on-surface-variant cursor-not-allowed"
                  />
                </label>
              </div>
            </section>

            {/* Financial Preferences Section */}
            <section className="p-6 flex flex-col gap-5">
              <div>
                <h2 className="font-title text-title-lg text-on-surface">
                  {t("profile.prefsSection")}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {t("profile.prefsDesc")}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">
                    {t("profile.currencyLabel")}
                  </span>
                  <select
                    {...form.register("currency")}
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
                    {t("profile.budgetLabel")}
                  </span>
                  <input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="5000.00"
                    {...form.register("monthlyBudget")}
                    className="w-full px-3.5 py-2.5 rounded bg-surface-container border border-outline-variant text-body-md text-on-surface tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                  />
                  {form.formState.errors.monthlyBudget && (
                    <span className="font-body text-body-sm text-on-error-container">
                      {form.formState.errors.monthlyBudget.message}
                    </span>
                  )}
                </label>
              </div>

              {apiError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded bg-error-container text-on-error-container"
                >
                  <AlertCircle className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                  <span className="font-body text-body-sm">{apiError}</span>
                </div>
              )}

              {savedBanner && (
                <div
                  role="status"
                  className="flex items-center gap-2 px-3.5 py-2.5 rounded bg-success-container text-on-success-container"
                >
                  <CheckCircle2 className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                  <span className="font-body text-body-sm">
                    {t("profile.savedToast")}
                  </span>
                </div>
              )}
            </section>

            {/* Card Footer Actions */}
            <footer className="px-6 py-4 bg-surface border-t border-outline-variant flex flex-wrap items-center justify-between gap-3">
              <Button
                type="button"
                variant="danger-outline"
                onClick={() => void logout()}
              >
                <LogOut className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>{t("profile.logoutBtn")}</span>
              </Button>

              <Button
                type="submit"
                variant="primary"
                isLoading={updateMutation.isPending}
              >
                {updateMutation.isPending
                  ? t("profile.savingChanges")
                  : t("profile.saveChanges")}
              </Button>
            </footer>
          </form>
        </article>
      )}
    </div>
  );
}
