import { useLocale } from "@/hooks/useLocale";
import { BillsWorkspace } from "../components/BillsWorkspace";

export function DashboardPage() {
  const { t } = useLocale();

  return (
    <BillsWorkspace
      title={t("dashboard.title")}
      subtitle={t("dashboard.subtitle")}
      showSummary
    />
  );
}
