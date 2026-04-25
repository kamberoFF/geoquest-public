import { createLogger } from "@/utils/logger";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLocales } from "expo-localization";
import { Platform } from "react-native";

export type Locale = "en" | "bg";

const LOCALE_STORAGE_KEY = "@geoquest_locale_preference";
const VALID_LOCALES: readonly Locale[] = ["en", "bg"];
const logger = createLogger("LocalePreference");

type Listener = (nextLocale: Locale, isAuto: boolean) => void;

const listeners = new Set<Listener>();

function notify(nextLocale: Locale, isAuto: boolean): void {
  for (const listener of listeners) {
    try {
      listener(nextLocale, isAuto);
    } catch (err) {
      // Listener errors must never break the caller.
      logger.warn("listener error:", err);
    }
  }
}

function resolveDeviceLocale(): Locale {
  try {
    if (Platform.OS === "web") {
      // On web, use navigator.languages — the browser's ordered preference list.
      const langs = Array.from(
        (navigator.languages?.length
          ? navigator.languages
          : [navigator.language]
        ).filter(Boolean),
      );
      for (const lang of langs) {
        const code = lang.split("-")[0].toLowerCase();
        if ((VALID_LOCALES as readonly string[]).includes(code)) {
          return code as Locale;
        }
      }
      return "en";
    }
    // On native, iterate expo-localization's ordered locale list.
    const deviceLocales = getLocales();
    for (const locale of deviceLocales) {
      const code = locale.languageCode?.toLowerCase();
      if (code && (VALID_LOCALES as readonly string[]).includes(code)) {
        return code as Locale;
      }
    }
  } catch {
    // Silently ignore errors reading device locale.
  }
  return "en";
}

/**
 * Returns the persisted locale preference, or falls back to the device locale
 * (mapped to a supported locale) if nothing has been saved yet.
 */
export async function getLocalePreference(): Promise<Locale> {
  try {
    const stored = await AsyncStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored && (VALID_LOCALES as readonly string[]).includes(stored)) {
      return stored as Locale;
    }
  } catch (err) {
    logger.warn("Error reading locale preference:", err);
  }
  return resolveDeviceLocale();
}

/**
 * Persists the locale preference and notifies all subscribers.
 */
export async function setLocalePreference(locale: Locale): Promise<void> {
  if (!(VALID_LOCALES as readonly string[]).includes(locale)) {
    logger.warn("Attempted to set invalid locale:", locale);
    return;
  }
  await AsyncStorage.setItem(LOCALE_STORAGE_KEY, locale);
  notify(locale, false);
}

/**
 * Returns true if the user has an explicit locale preference saved.
 */
export async function hasLocalePreference(): Promise<boolean> {
  try {
    const stored = await AsyncStorage.getItem(LOCALE_STORAGE_KEY);
    return (
      stored !== null && (VALID_LOCALES as readonly string[]).includes(stored)
    );
  } catch {
    return false;
  }
}

/**
 * Clears the persisted locale preference and falls back to the device locale.
 * Notifies all subscribers with the resolved device locale.
 */
export async function resetLocalePreference(): Promise<void> {
  await AsyncStorage.removeItem(LOCALE_STORAGE_KEY);
  notify(resolveDeviceLocale(), true);
}

/**
 * Clears the persisted locale preference and falls back to the device locale.
 * Notifies all subscribers with the resolved device locale.
 * Alias of resetLocalePreference for naming consistency with other preference modules.
 */
export async function clearStoredLocalePreference(): Promise<void> {
  return resetLocalePreference();
}

/**
 * Subscribes to locale preference changes. Returns an unsubscribe function.
 */
export function subscribeToLocalePreference(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
