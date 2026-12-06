import { Navigate, Outlet } from "react-router";
import { AppShell } from "@/components/layout/AppShell";
import { PageLoader } from "@/components/ui";
import { useAuth } from "@/features/auth";

export default function ProtectedLayoutRoute() {
  const { isAuthenticated, isHydrating } = useAuth();

  if (isHydrating) {
    return <PageLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
