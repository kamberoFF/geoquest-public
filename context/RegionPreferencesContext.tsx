import {
    DEFAULT_REGION_PREFERENCES,
    type RegionPreferences,
} from "@/constants/regions";
import {
    loadStoredRegionPreferences,
    setStoredRegionPreferences,
    subscribeRegionPreferences,
} from "@/lib/region-preferences";
import { createLogger } from "@/utils/logger";
import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";

const logger = createLogger("RegionPreferences");

// ============================================================================
// Types
// ============================================================================

interface RegionPreferencesContextType {
  preferences: RegionPreferences;
  setPreferences: (prefs: RegionPreferences) => Promise<void>;
  isLoaded: boolean;
}

// ============================================================================
// Context
// ============================================================================

const RegionPreferencesContext = createContext<
  RegionPreferencesContextType | undefined
>(undefined);

// ============================================================================
// Provider
// ============================================================================

export function RegionPreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [preferences, setPreferencesState] = useState<RegionPreferences>(
    DEFAULT_REGION_PREFERENCES,
  );
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved preferences on mount
  useEffect(() => {
    const load = async () => {
      try {
        const saved = await loadStoredRegionPreferences();
        if (saved) {
          setPreferencesState(saved);
        }
      } catch (error) {
        logger.error("Error loading region preferences:", error);
      } finally {
        setIsLoaded(true);
      }
    };

    load();
  }, []);

  // Subscribe to external changes (e.g. another context or direct storage write)
  useEffect(() => {
    const unsubscribe = subscribeRegionPreferences(
      (nextPreferences: RegionPreferences) => {
        setPreferencesState(nextPreferences);
      },
    );
    return unsubscribe;
  }, []);

  const setPreferences = useCallback(async (prefs: RegionPreferences) => {
    try {
      await setStoredRegionPreferences(prefs);
    } catch (error) {
      logger.error("Error saving region preferences:", error);
      throw error;
    }
  }, []);

  // Block render until loaded to prevent flash of default values
  if (!isLoaded) {
    return null;
  }

  return (
    <RegionPreferencesContext.Provider
      value={{ preferences, setPreferences, isLoaded }}
    >
      {children}
    </RegionPreferencesContext.Provider>
  );
}

// ============================================================================
// Hook
// ============================================================================

export function useRegionPreferences() {
  const context = useContext(RegionPreferencesContext);
  if (context === undefined) {
    throw new Error(
      "useRegionPreferences must be used within a RegionPreferencesProvider",
    );
  }
  return context;
}
