import type { ReactNode } from "react";
import {
  Languages,
  LayoutDashboard,
  LogOut,
  ReceiptText,
  Settings,
} from "lucide-react";
import { NavLink, useNavigation } from "react-router";
import { Badge, BrandLoader, BrandMark } from "@/components/ui";
import { useAuth } from "@/features/auth";
import { useLocale } from "@/hooks/useLocale";
import { getInitials } from "@/utils/formatters";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { user, logout } = useAuth();
  const { t, toggleLanguage } = useLocale();
  const navigation = useNavigation();
  const isNavigating = navigation.state === "loading";

  const navItems = [
    {
      to: "/dashboard",
      label: t("nav.dashboard"),
      icon: LayoutDashboard,
    },
    {
      to: "/bills",
      label: t("nav.bills"),
      icon: ReceiptText,
    },
    {
      to: "/profile",
      label: t("nav.profile"),
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-surface">
      {isNavigating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface/70 backdrop-blur-[2px]">
          <BrandLoader size="xl" label={t("common.loading")} />
        </div>
      )}

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:flex md:w-60 md:shrink-0 bg-surface-container border-e border-outline-variant flex-col justify-between p-5 min-h-screen sticky top-0 h-screen">
        <div className="flex flex-col gap-8">
          <BrandMark />

          <nav aria-label={t("aria.mainNavigation")} className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded font-label text-label-lg transition-colors duration-state-change ${
                      isActive
                        ? "bg-primary-container text-on-primary-container"
                        : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                    }`
                  }
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="flex flex-col gap-3 pt-4 border-t border-outline-variant">
          <button
            type="button"
            onClick={() => void toggleLanguage()}
            className="w-full inline-flex items-center justify-between px-3 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-container-low transition-colors duration-state-change cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Languages
                className="w-4 h-4 text-on-surface-variant"
                aria-hidden="true"
              />
              <span className="font-label text-label-md">
                {t("common.langToggle")}
              </span>
            </span>
            <span className="font-label text-label-sm text-on-surface-variant">
              {t("common.dirLabel")}
            </span>
          </button>

          {user && (
            <div className="flex items-center gap-3 px-1 py-1">
              <div className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                <span className="font-label text-label-md">
                  {getInitials(user.name)}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="font-label text-label-lg text-on-surface truncate">
                    {user.name}
                  </p>
                  <Badge variant="neutral" className="px-1.5 py-0 text-label-sm">
                    {user.currency}
                  </Badge>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant truncate">
                  {user.email}
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => void logout()}
            className="w-full inline-flex items-center gap-2.5 px-3 py-2 rounded text-on-error-container hover:bg-error-container font-label text-label-md transition-colors duration-state-change cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t("common.logout")}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden bg-surface-container border-b border-outline-variant px-4 py-3 flex items-center justify-between sticky top-0 z-20">
        <BrandMark compact />
        <div className="flex items-center gap-2">
          {user && <Badge variant="primary">{user.currency}</Badge>}
          <button
            type="button"
            onClick={() => void toggleLanguage()}
            className="px-2.5 py-1.5 rounded-full bg-surface border border-outline-variant text-on-surface font-label text-label-md cursor-pointer"
          >
            {t("common.langToggle")}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24 md:pb-8">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label={t("aria.mobileNavigation")}
        className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-surface-container border-t border-outline-variant grid grid-cols-3"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 py-2.5 transition-colors ${
                  isActive ? "text-primary" : "text-on-surface-variant"
                }`
              }
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="font-label text-label-sm">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
