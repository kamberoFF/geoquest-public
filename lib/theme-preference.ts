import { createLogger } from "@/utils/logger";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type StoredThemePreference = "system" | "light" | "dark";

const THEME_STORAGE_KEY = "@app_theme_preference";
const logger = createLogger("ThemePreference");

type Listener = (nextPreference: StoredThemePreference) => void;

const listeners = new Set<Listener>();

function notify(nextPreference: StoredThemePreference) {
  for (const listener of listeners) {
    try {
      listener(nextPreference);
    } catch (err) {
      // Listener errors should never break callers.
      logger.warn("listener error:", err);
    }
  }
}

export async function loadStoredThemePreference(): Promise<StoredThemePreference | null> {
  try {
    const savedPreference = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    if (
      savedPreference &&
      ["system", "light", "dark"].includes(savedPreference)
    ) {
      return savedPreference as StoredThemePreference;
    }
    return null;
  } catch (err) {
    logger.warn("Error loading theme preference:", err);
    return null;
  }
}

export async function setStoredThemePreference(
  preference: StoredThemePreference,
): Promise<void> {
  await AsyncStorage.setItem(THEME_STORAGE_KEY, preference);
  notify(preference);
}

export async function clearStoredThemePreference(): Promise<void> {
  await AsyncStorage.removeItem(THEME_STORAGE_KEY);
  notify("system");
}

export function subscribeThemePreference(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
