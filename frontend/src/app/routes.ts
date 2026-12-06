import {
  type RouteConfig,
  index,
  layout,
  route,
} from "@react-router/dev/routes";

export default [
  index("routes/index.tsx"),
  route("login", "routes/login.tsx"),
  route("register", "routes/register.tsx"),
  layout("routes/protected-layout.tsx", [
    route("dashboard", "routes/dashboard.tsx"),
    route("bills", "routes/bills.tsx"),
    route("profile", "routes/profile.tsx"),
    route("settings", "routes/settings-redirect.tsx"),
  ]),
] satisfies RouteConfig;
