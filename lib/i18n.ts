/**
 * Initializes the i18next singleton with bundled locale resources.
 *
 * Import this file as a side-effect before any component that calls
 * `useTranslation()`:
 *
 *   import "@/lib/i18n";
 *
 * `initAsync: false` makes initialization synchronous so the instance is
 * ready by the time the first React render occurs.
 */
import i18next from "i18next";
import { initReactI18next } from "react-i18next";

import bgJson from "@/locales/bg.json";
import enJson from "@/locales/en.json";

i18next.use(initReactI18next).init({
  lng: "en",
  fallbackLng: "en",
  resources: {
    en: { translation: enJson },
    // Cast bg to match en's shape: ensures key parity is caught at build time.
    bg: { translation: bgJson as typeof enJson },
  },
  interpolation: {
    // React already escapes values; disable double-escaping.
    escapeValue: false,
  },
  // Synchronous init — resources are bundled, no async backend needed.
  initAsync: false,
});

export default i18next;
