import {
  getLocalePreference,
  hasLocalePreference,
  type Locale,
  resetLocalePreference,
  setLocalePreference,
  subscribeToLocalePreference,
} from "@/lib/locale-preference";
import { createLogger } from "@/utils/logger";
import i18next from "i18next";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const logger = createLogger("Localization");

// ============================================================================
// Types
// ============================================================================

interface LocalizationContextType {
  locale: Locale;
  setLocale: (locale: Locale) => Promise<void>;
  resetLocale: () => Promise<void>;
  isAutoLocale: boolean;
  isLoaded: boolean;
}

// ============================================================================
// Context
// ============================================================================

const LocalizationContext = createContext<LocalizationContextType | undefined>(
  undefined,
);

// ============================================================================
// Provider
// ============================================================================

export function LocalizationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [isAutoLocale, setIsAutoLocale] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load persisted locale on mount; keep i18next in sync before first render.
  useEffect(() => {
    const load = async () => {
      try {
        const [resolved, hasStored] = await Promise.all([
          getLocalePreference(),
          hasLocalePreference(),
        ]);
        await i18next.changeLanguage(resolved);
        setLocaleState(resolved);
        setIsAutoLocale(!hasStored);
      } catch (error) {
        logger.warn("Error loading locale preference:", error);
      } finally {
        setIsLoaded(true);
      }
    };

    load();
  }, []);

  // Subscribe to external locale changes for cross-context sync.
  useEffect(() => {
    const unsubscribe = subscribeToLocalePreference(
      (nextLocale: Locale, isAuto: boolean) => {
        i18next.changeLanguage(nextLocale).catch((err: unknown) => {
          logger.warn("i18next changeLanguage error:", err);
        });
        setLocaleState(nextLocale);
        setIsAutoLocale(isAuto);
      },
    );
    return unsubscribe;
  }, []);

  const setLocale = useCallback(async (newLocale: Locale) => {
    try {
      // setLocalePreference persists and notifies subscribers, which handle
      // the i18next sync and React state update via the subscription above.
      await setLocalePreference(newLocale);
      setIsAutoLocale(false);
    } catch (error) {
      logger.error("Error saving locale preference:", error);
      throw error;
    }
  }, []);

  const resetLocale = useCallback(async () => {
    try {
      // resetLocalePreference removes the stored key and notifies subscribers
      // with the device-inferred locale, triggering the subscription above.
      await resetLocalePreference();
      setIsAutoLocale(true);
    } catch (error) {
      logger.error("Error resetting locale preference:", error);
      throw error;
    }
  }, []);

  if (!isLoaded) return null;

  return (
    <LocalizationContext.Provider
      value={{ locale, setLocale, resetLocale, isAutoLocale, isLoaded }}
    >
      {children}
    </LocalizationContext.Provider>
  );
}

// ============================================================================
// Consumer hook
// ============================================================================

export function useLocalization(): LocalizationContextType {
  const context = useContext(LocalizationContext);
  if (!context) {
    throw new Error(
      "useLocalization must be used within a LocalizationProvider",
    );
  }
  return context;
}
