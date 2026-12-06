import type { ReactNode } from "react";
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  Languages,
  Repeat,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router";
import { BrandMark, Button } from "@/components/ui";
import { useLocale } from "@/hooks/useLocale";
import { formatCurrency } from "@/utils/formatters";

export default function LandingPage() {
  const { t, toggleLanguage, currentLanguage } = useLocale();

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <header className="bg-surface-container border-b border-outline-variant sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <a href="#top" className="shrink-0">
            <BrandMark />
          </a>

          <nav
            aria-label={t("aria.primaryNavigation")}
            className="hidden md:flex items-center gap-6"
          >
            <a
              href="#features"
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors"
            >
              {t("landing.navFeatures")}
            </a>
            <a
              href="#workflow"
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors"
            >
              {t("landing.navWorkflow")}
            </a>
            <a
              href="#bilingual"
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors"
            >
              {t("landing.navBilingual")}
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => void toggleLanguage()}
              className="rounded-full"
            >
              <Languages
                className="w-4 h-4 text-on-surface-variant"
                aria-hidden="true"
              />
              <span>{t("common.langToggle")}</span>
            </Button>

            <Link
              to="/login"
              className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 rounded bg-surface-container border border-outline-variant text-on-surface hover:bg-surface-container-low font-label text-label-lg whitespace-nowrap transition-colors"
            >
              {t("landing.signIn")}
            </Link>

            <Link
              to="/register"
              className="inline-flex items-center justify-center px-4 py-2 rounded bg-primary text-on-primary font-label text-label-lg whitespace-nowrap hover:opacity-95 transition-colors"
            >
              {t("landing.getStarted")}
            </Link>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-primary-container text-on-primary-container">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-label-md">
                {t("landing.heroBadge")}
              </span>
            </div>

            <div className="flex flex-col gap-4">
              <h1 className="font-headline text-[28px] leading-9 tracking-[-0.25px] sm:text-[36px] sm:leading-11 sm:tracking-[-0.5px] font-bold text-on-surface text-balance">
                {t("landing.heroTitle")}
              </h1>
              <p className="font-body text-body-md text-on-surface-variant text-pretty max-w-prose">
                {t("landing.heroBody")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-primary text-on-primary font-label text-label-lg whitespace-nowrap hover:opacity-95 transition-colors"
              >
                <span>{t("landing.heroPrimaryCta")}</span>
                <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
              </Link>

              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-surface-container border border-outline-variant text-on-surface font-label text-label-lg whitespace-nowrap hover:bg-surface-container-low transition-colors"
              >
                {t("landing.heroSecondaryCta")}
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2 text-on-surface-variant">
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className="w-[18px] h-[18px] text-on-success-container"
                  aria-hidden="true"
                />
                <span className="font-body text-body-sm">
                  {t("landing.trust1")}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className="w-[18px] h-[18px] text-on-success-container"
                  aria-hidden="true"
                />
                <span className="font-body text-body-sm">
                  {t("landing.trust2")}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <article className="bg-surface-container border border-outline-variant rounded-xl p-6 flex flex-col gap-5">
              <header className="flex items-center justify-between gap-3 pb-4 border-b border-outline-variant">
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-on-surface">
                    {t("landing.previewTitle")}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    {t("landing.previewSub")}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-error-container text-on-error-container whitespace-nowrap">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-error"
                    aria-hidden="true"
                  />
                  <span className="font-label text-label-md tabular-nums">
                    {t("landing.previewOver")}
                  </span>
                </span>
              </header>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-surface border border-outline-variant flex flex-col gap-1">
                  <span className="font-label text-label-md text-on-surface-variant">
                    {t("landing.previewPaid")}
                  </span>
                  <span className="font-headline text-headline-md text-on-success-container tabular-nums">
                    {formatCurrency(3500, "EGP", currentLanguage)}
                  </span>
                </div>
                <div className="p-4 rounded-lg bg-surface border border-outline-variant flex flex-col gap-1">
                  <span className="font-label text-label-md text-on-surface-variant">
                    {t("landing.previewRemaining")}
                  </span>
                  <span className="font-headline text-headline-md text-on-warning-container tabular-nums">
                    {formatCurrency(2500, "EGP", currentLanguage)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col divide-y divide-outline-variant border border-outline-variant rounded-lg overflow-hidden">
                <PreviewRow
                  title={t("landing.sampleElectricity")}
                  meta={t("landing.sampleElectricityMeta")}
                  amount={formatCurrency(850, "EGP", currentLanguage)}
                  badge={t("dashboard.dueSoon")}
                  tone="warning"
                />
                <PreviewRow
                  title={t("landing.sampleInternet")}
                  meta={t("landing.sampleInternetMeta")}
                  amount={formatCurrency(450, "EGP", currentLanguage)}
                  badge={t("dashboard.overdue")}
                  tone="error"
                />
                <PreviewRow
                  title={t("landing.sampleRent")}
                  meta={t("landing.sampleRentMeta")}
                  amount={formatCurrency(3000, "EGP", currentLanguage)}
                  badge={t("dashboard.paid")}
                  tone="success"
                />
              </div>
            </article>
          </div>
        </section>

        <section
          id="features"
          className="border-t border-outline-variant bg-surface-container py-14 lg:py-16"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-10">
            <div className="flex flex-col gap-2 max-w-2xl">
              <h2 className="font-headline text-headline-lg text-on-surface">
                {t("landing.featuresHeading")}
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                {t("landing.featuresSub")}
              </p>
            </div>

            <div
              id="workflow"
              className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
            >
              <FeatureCard
                icon={<BellRing className="w-5 h-5" aria-hidden="true" />}
                iconClassName="bg-warning-container text-on-warning-container"
                title={t("landing.feat1Title")}
                body={t("landing.feat1Body")}
              />
              <FeatureCard
                icon={<Repeat className="w-5 h-5" aria-hidden="true" />}
                iconClassName="bg-primary-container text-on-primary-container"
                title={t("landing.feat2Title")}
                body={t("landing.feat2Body")}
              />
              <FeatureCard
                id="bilingual"
                icon={<Languages className="w-5 h-5" aria-hidden="true" />}
                iconClassName="bg-success-container text-on-success-container"
                title={t("landing.feat3Title")}
                body={t("landing.feat3Body")}
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-surface border-t border-outline-variant py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-body text-body-sm text-on-surface-variant">
            {t("brand.tagline")}
          </span>
          <div className="flex items-center gap-5">
            <Link
              to="/login"
              className="font-label text-label-md text-on-surface-variant hover:text-on-surface"
            >
              {t("landing.signIn")}
            </Link>
            <Link
              to="/register"
              className="font-label text-label-md text-on-surface-variant hover:text-on-surface"
            >
              {t("landing.getStarted")}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  id,
  icon,
  iconClassName,
  title,
  body,
}: {
  id?: string;
  icon: ReactNode;
  iconClassName: string;
  title: string;
  body: string;
}) {
  return (
    <article
      id={id}
      className="h-full bg-surface border border-outline-variant rounded-xl p-6 flex flex-col gap-3"
    >
      <div
        className={`w-10 h-10 rounded flex items-center justify-center ${iconClassName}`}
      >
        {icon}
      </div>
      <h3 className="font-title text-title-lg text-on-surface">{title}</h3>
      <p className="font-body text-body-md text-on-surface-variant">{body}</p>
    </article>
  );
}

function PreviewRow({
  title,
  meta,
  amount,
  badge,
  tone,
}: {
  title: string;
  meta: string;
  amount: string;
  badge: string;
  tone: "warning" | "error" | "success";
}) {
  const toneClasses =
    tone === "warning"
      ? "bg-warning-container text-on-warning-container"
      : tone === "error"
        ? "bg-error-container text-on-error-container"
        : "bg-success-container text-on-success-container";
  const dotClasses =
    tone === "warning"
      ? "bg-warning"
      : tone === "error"
        ? "bg-error"
        : "bg-success";

  return (
    <div className="px-4 py-3 flex items-center justify-between gap-3 bg-surface-container">
      <div className="flex flex-col min-w-0">
        <span className="font-title text-title-md text-on-surface truncate">
          {title}
        </span>
        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
          {meta}
        </span>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <span className="font-title text-title-md text-on-surface tabular-nums whitespace-nowrap">
          {amount}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full whitespace-nowrap ${toneClasses}`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${dotClasses}`}
            aria-hidden="true"
          />
          <span className="font-label text-label-md">{badge}</span>
        </span>
      </div>
    </div>
  );
}
