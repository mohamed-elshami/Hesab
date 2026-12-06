import { useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { I18nextProvider } from "react-i18next";
import { Toaster } from "sonner";
import { AuthProvider } from "@/features/auth";
import { useLocale } from "@/hooks/useLocale";
import i18n from "@/i18n";

function RtlAwareToaster() {
  const { isRtl } = useLocale();

  return (
    <Toaster
      position={isRtl ? "top-left" : "top-right"}
      dir={isRtl ? "rtl" : "ltr"}
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast: "font-body text-body-md",
        },
      }}
    />
  );
}

export function RootProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <AuthProvider>
          {children}
          <RtlAwareToaster />
        </AuthProvider>
      </I18nextProvider>
    </QueryClientProvider>
  );
}
