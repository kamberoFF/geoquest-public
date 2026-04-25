import {
    clearStoredThemePreference,
    loadStoredThemePreference,
    setStoredThemePreference,
    StoredThemePreference,
    subscribeThemePreference,
} from "@/lib/theme-preference";
import { createLogger } from "@/utils/logger";
import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";
import { useColorScheme as useSystemColorScheme } from "react-native";

const logger = createLogger("Theme");

// ============================================================================
// Types
// ============================================================================

export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

interface ThemeContextType {
  themePreference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setThemePreference: (preference: ThemePreference) => Promise<void>;
  clearThemePreference: () => Promise<void>;
}

// ============================================================================
// Constants
// ============================================================================

// Note: storage + cross-context syncing is implemented in `lib/theme-preference`.

// ============================================================================
// Context
// ============================================================================

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// ============================================================================
// Provider
// ============================================================================

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemColorScheme = useSystemColorScheme();
  const [themePreference, setThemePreferenceState] =
    useState<ThemePreference>("system");
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved theme preference on mount
  useEffect(() => {
    const loadThemePreference = async () => {
      try {
        const savedPreference = await loadStoredThemePreference();
        if (savedPreference) {
          setThemePreferenceState(savedPreference as ThemePreference);
        }
      } catch (error) {
        logger.error("Error loading theme preference:", error);
      } finally {
        setIsLoaded(true);
      }
    };

    loadThemePreference();
  }, []);

  // Calculate resolved theme based on preference and system setting
  const resolvedTheme: ResolvedTheme =
    themePreference === "system"
      ? systemColorScheme ?? "light"
      : themePreference;

  useEffect(() => {
    const unsubscribe = subscribeThemePreference(
      (nextPreference: StoredThemePreference) => {
        setThemePreferenceState(nextPreference as ThemePreference);
      },
    );
    return unsubscribe;
  }, []);

  const setThemePreference = useCallback(
    async (preference: ThemePreference) => {
      try {
        await setStoredThemePreference(preference as StoredThemePreference);
      } catch (error) {
        logger.error("Error saving theme preference:", error);
        throw error;
      }
    },
    [],
  );

  const clearThemePreference = useCallback(async () => {
    try {
      await clearStoredThemePreference();
    } catch (error) {
      logger.error("Error clearing theme preference:", error);
      throw error;
    }
  }, []);

  // Don't render until we've loaded the saved preference to avoid flash
  if (!isLoaded) {
    return null;
  }

  return (
    <ThemeContext.Provider
      value={{
        themePreference,
        resolvedTheme,
        setThemePreference,
        clearThemePreference,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

// ============================================================================
// Hook
// ============================================================================

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
