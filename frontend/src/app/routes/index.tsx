import { Navigate } from "react-router";
import { PageLoader } from "@/components/ui";
import { useAuth } from "@/features/auth";
import { LandingPage } from "@/features/landing";

export default function IndexRoute() {
  const { isAuthenticated, isHydrating } = useAuth();

  if (isHydrating) {
    return <PageLoader />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <LandingPage />;
}
