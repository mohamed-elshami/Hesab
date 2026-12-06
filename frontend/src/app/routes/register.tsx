import { Navigate } from "react-router";
import { PageLoader } from "@/components/ui";
import { AuthPage, useAuth } from "@/features/auth";

export default function RegisterRoute() {
  const { isAuthenticated, isHydrating } = useAuth();

  if (isHydrating) {
    return <PageLoader />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <AuthPage mode="register" />;
}
