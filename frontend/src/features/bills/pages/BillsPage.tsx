import { useLocale } from "@/hooks/useLocale";
import { BillsWorkspace } from "../components/BillsWorkspace";

export function BillsPage() {
  const { t } = useLocale();

  return (
    <BillsWorkspace
      title={t("dashboard.billsTitle")}
      subtitle={t("dashboard.billsSubtitle")}
      showSummary={false}
    />
  );
}
