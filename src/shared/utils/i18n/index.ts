import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import vi from "./locales/vi.json";

i18n.use(initReactI18next).init({
  lng: "en",
  resources: {
    en: {
      translation: en,
    },
    vi: {
      translation: vi,
    },
  },
  supportedLngs: ["en", "vi"],
  fallbackLng: ["en", "vi"],
});

export default i18n;
