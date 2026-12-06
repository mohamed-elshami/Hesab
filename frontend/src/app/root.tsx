import { RootProvider } from "@/app/providers/root-provider";
import i18n from "@/i18n";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";

const initialLang =
  typeof document !== "undefined" && document.documentElement.lang === "ar"
    ? "ar"
    : i18n.language === "ar"
      ? "ar"
      : "en";
const initialDir = initialLang === "ar" ? "rtl" : "ltr";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Afacad+Flux:wght@600;700&family=Instrument+Sans:wght@400;500;600;700&family=Source+Code+Pro:wght@500&display=swap",
  },
];

export function meta() {
  return [
    { title: i18n.t("meta.title") },
    {
      name: "description",
      content: i18n.t("meta.description"),
    },
  ];
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={initialLang} dir={initialDir}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link
          rel="icon"
          type="image/png"
          href="/favicon-32x32.png"
          sizes="32x32"
        />
        <link
          rel="icon"
          type="image/png"
          href="/favicon-16x16.png"
          sizes="16x16"
        />
        <link
          rel="apple-touch-icon"
          href="/apple-touch-icon.png"
          sizes="180x180"
        />
        <Meta />
        <Links />
      </head>
      <body className="bg-surface text-on-surface font-body antialiased">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <RootProvider>
      <Outlet />
    </RootProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = i18n.t("errors.oops");
  let details = i18n.t("errors.unexpected");
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : i18n.t("errors.title");
    details =
      error.status === 404
        ? i18n.t("errors.notFound")
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6">
      <div className="max-w-lg w-full bg-surface-container border border-outline-variant rounded-xl p-6 flex flex-col gap-3">
        <h1 className="font-headline text-headline-lg">{message}</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          {details}
        </p>
        {stack && (
          <pre className="w-full p-3 rounded bg-surface-container-low overflow-x-auto font-mono text-mono-sm">
            <code>{stack}</code>
          </pre>
        )}
      </div>
    </main>
  );
}
