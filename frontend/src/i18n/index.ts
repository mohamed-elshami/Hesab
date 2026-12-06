import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import ar from "./locales/ar.json";

const savedLang =
  typeof window !== "undefined" ? (localStorage.getItem("lang") ?? "en") : "en";
const defaultLanguage = savedLang === "ar" ? "ar" : "en";

if (typeof document !== "undefined") {
  document.documentElement.lang = defaultLanguage;
  document.documentElement.dir = defaultLanguage === "ar" ? "rtl" : "ltr";
}

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ar: { translation: ar },
  },
  lng: defaultLanguage,
  fallbackLng: "en",
  supportedLngs: ["en", "ar"],
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
