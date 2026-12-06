import { Languages, ShieldCheck } from "lucide-react";
import { Badge, BrandMark } from "@/components/ui";
import { useLocale } from "@/hooks/useLocale";
import { formatCurrency } from "@/utils/formatters";
import { AuthFormCard } from "../components/AuthFormCard";

interface AuthPageProps {
  mode: "login" | "register";
}

export function AuthPage({ mode }: AuthPageProps) {
  const { t, toggleLanguage, currentLanguage } = useLocale();

  return (
    <div className="min-h-screen flex flex-col justify-between gap-8 p-4 sm:p-6 lg:p-8 bg-surface">
      {/* Top Bar */}
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between">
        <BrandMark />
        <button
          type="button"
          onClick={() => void toggleLanguage()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container border border-outline-variant text-on-surface hover:bg-surface-container-low transition-colors duration-state-change cursor-pointer"
        >
          <Languages className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
          <span className="font-label text-label-md">{t("common.langToggle")}</span>
        </button>
      </header>

      {/* Split Value Prop + Auth Card */}
      <main className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <section className="lg:col-span-6 flex flex-col gap-6 lg:pe-6">
          <Badge variant="primary" className="self-start px-3 py-1">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>{t("brand.badge")}</span>
          </Badge>

          <div className="flex flex-col gap-3">
            <h1 className="font-headline text-display-md-mobile sm:text-display-md text-on-surface text-balance">
              {t("auth.heroTitle")}
            </h1>
            <p className="font-body text-body-md text-on-surface-variant text-pretty max-w-prose">
              {t("auth.heroSub")}
            </p>
          </div>

          <article className="bg-surface-container border border-outline-variant rounded-lg p-5 flex flex-col gap-4 max-w-md">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface-variant">
                {t("auth.previewLabel")}
              </span>
              <Badge variant="success">EGP</Badge>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {t("auth.monthlyBudget")}
                </p>
                <p className="font-title text-title-lg text-on-surface tabular-nums">
                  {formatCurrency(5000, "EGP", currentLanguage)}
                </p>
              </div>
              <div>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {t("auth.paidSoFar")}
                </p>
                <p className="font-title text-title-lg text-on-success-container tabular-nums">
                  {formatCurrency(3500, "EGP", currentLanguage)}
                </p>
              </div>
            </div>
          </article>
        </section>

        <section className="lg:col-span-6">
          <AuthFormCard mode={mode} />
        </section>
      </main>

      <footer className="w-full max-w-5xl mx-auto text-center font-body text-body-sm text-on-surface-variant">
        {t("brand.tagline")}
      </footer>
    </div>
  );
}
