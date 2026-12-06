import { useCallback, useEffect } from "react";
import { useTranslation } from "react-i18next";
import i18n from "@/i18n";
import type { Lang } from "@/i18n/i18next";

function applyDocumentDirection(lang: Lang) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
}

export function useLocale() {
  const { t, i18n: i18nInstance } = useTranslation();

  const currentLanguage = (
    i18nInstance.resolvedLanguage === "ar" ? "ar" : "en"
  ) as Lang;

  useEffect(() => {
    applyDocumentDirection(currentLanguage);

    const onLanguageChanged = (lng: string) => {
      applyDocumentDirection(lng === "ar" ? "ar" : "en");
    };

    i18nInstance.on("languageChanged", onLanguageChanged);
    return () => {
      i18nInstance.off("languageChanged", onLanguageChanged);
    };
  }, [currentLanguage, i18nInstance]);

  const changeLanguage = useCallback(async (lang: Lang) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("lang", lang);
    }
    applyDocumentDirection(lang);
    await i18n.changeLanguage(lang);
  }, []);

  const toggleLanguage = useCallback(async () => {
    await changeLanguage(currentLanguage === "en" ? "ar" : "en");
  }, [changeLanguage, currentLanguage]);

  return {
    t,
    changeLanguage,
    toggleLanguage,
    currentLanguage,
    isRtl: currentLanguage === "ar",
  };
}
