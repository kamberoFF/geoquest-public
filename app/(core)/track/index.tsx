import { LegendList } from "@legendapp/list";
import React, {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import {
    heightPercentageToDP as hp,
    widthPercentageToDP as wp,
} from "react-native-responsive-screen";

// Context & Hooks
import { useRegionPreferences } from "@/context/RegionPreferencesContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import {
    useAccentColor,
    useBackgroundColor,
    useBorderColor,
    useForegroundColor,
    useTextColor,
} from "@/hooks/use-theme-color";
import { useToast } from "@/hooks/use-toast";
import { useToggleCountry } from "@/mutations/useCountryMutations";
import { useCountriesData } from "@/queries/useCountries";
import { useCountryInfo } from "@/queries/useCountryInfo";

// Components
import { LoadingScreen } from "@/components/loading-screen";
import Search from "@/components/search";

// Utils & Types
import { ThemedButton } from "@/components/button";
import { ProgressRing } from "@/components/progress-ring";
import { ThemedSafeView } from "@/components/themed-safe-view";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import { TOTAL_COUNTRIES, TOTAL_COUNTRIES_UK_SPLIT } from "@/constants/map";
import { Colors, Fonts } from "@/constants/theme";
import { PlaceInfo } from "@/types/CountriesInfo";
import { getFriendlyCountryMutationErrorDetails } from "@/utils/country-errors";
import { getFlag4x3 } from "@/utils/getFlag";
import { createLogger } from "@/utils/logger";
import { PLACE_NAME_SANITIZE_OPTIONS } from "@/utils/sanitizer";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

const logger = createLogger("TrackIndex");

const useThemeTokenColors = (_isDark?: boolean) => {
  const backgroundPrimary = useBackgroundColor("primary");
  const foregroundPrimary = useForegroundColor("primary");
  const tintPrimary = useAccentColor();
  const textPrimary = useTextColor("primary");
  const textSecondary = useTextColor("secondary");
  const textTertiary = useTextColor("tertiary");
  const borderDefault = useBorderColor("default");
  const borderSubtle = useBorderColor("subtle");
  const backgroundTertiary = useBackgroundColor("tertiary");

  return {
    backgroundPrimary,
    foregroundPrimary,
    tintPrimary,
    textPrimary,
    textSecondary,
    textTertiary,
    borderDefault,
    borderSubtle,
    backgroundTertiary,
  };
};

const LOAD_MORE_THRESHOLD = 0.25;

// =============================================================================
// SUB-COMPONENTS
// =============================================================================

/** Single country row — flag, name, continent, toggle, chevron */
const CountryRow = React.memo(
  ({
    item,
    isVisited,
    isDark,
    onToggle,
    onPress,
  }: {
    item: PlaceInfo;
    isVisited: boolean;
    isDark: boolean;
    onToggle: (item: PlaceInfo) => Promise<void>;
    onPress: (item: PlaceInfo) => void;
  }) => {
    const [isProcessing, setIsProcessing] = useState(false);
    const pal = useThemeTokenColors(isDark);
    const { t } = useTranslation();
    const FlagComponent = getFlag4x3(item.iso_a3);

    const handleToggle = async () => {
      if (isProcessing) return;
      setIsProcessing(true);
      try {
        await onToggle(item);
      } catch {
        // error handled upstream
      } finally {
        setIsProcessing(false);
      }
    };

    const handleRowPress = () => {
      onPress(item);
    };

    return (
      <Pressable
        onPress={handleRowPress}
        style={({ pressed }) => [
          styles.countryRow,
          {
            backgroundColor: pressed ? pal.backgroundTertiary : "transparent",
            borderBottomColor: pal.borderDefault,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel={`${item.country_name}, ${
          isVisited ? "visited" : "not visited"
        }`}
        accessibilityHint="Opens this country to manage visited cities and metrics"
        testID={`track-country-row-${item.iso_a2}`}
      >
        {/* Flag */}
        <View
          style={[styles.flagContainer, { borderColor: pal.borderDefault }]}
        >
          {FlagComponent && (
            <FlagComponent
              width="100%"
              height="100%"
              preserveAspectRatio="none"
            />
          )}
        </View>

        {/* Text group */}
        <View style={styles.rowTextGroup}>
          <Text
            style={[styles.countryName, { color: pal.textPrimary }]}
            numberOfLines={1}
          >
            {item.country_name}
          </Text>
          <Text
            style={[styles.continentLabel, { color: pal.textSecondary }]}
            numberOfLines={1}
          >
            {item.continent}
          </Text>
        </View>

        {/* Toggle button */}
        <ThemedButton
          variant="unstyled"
          onPress={handleToggle}
          disabled={isProcessing}
          hitSlop={10}
          style={[
            styles.toggleButton,
            {
              backgroundColor: isVisited ? Colors.info.success : "transparent",
              borderColor: isVisited ? Colors.info.success : pal.borderDefault,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            isVisited ? t("track.markNotVisited") : t("track.markVisited")
          }
          accessibilityHint={t("track.toggleCountryHint")}
          testID={`track-country-toggle-${item.iso_a2}`}
        >
          {isVisited ? (
            <MI
              name="check"
              size={hp(2.25)}
              lightColor={Colors.light.text.inverted}
              darkColor={Colors.dark.text.primary}
            />
          ) : (
            <View
              style={[
                styles.toggleCircleInner,
                { borderColor: pal.textSecondary },
              ]}
            />
          )}
        </ThemedButton>

        {/* Chevron */}
        <MI
          name="chevron-right"
          style={[styles.chevron, { color: pal.borderDefault }]}
          size={hp("3.5%")}
        />
      </Pressable>
    );
  },
  (prev, next) =>
    prev.item.id === next.item.id &&
    prev.isVisited === next.isVisited &&
    prev.isDark === next.isDark,
);
CountryRow.displayName = "CountryRow";

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export default function TrackScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const pal = useThemeTokenColors(isDark);
  const { t } = useTranslation();
  const { preferences } = useRegionPreferences();
  const totalCountries =
    preferences.ukMode === "split" ? TOTAL_COUNTRIES_UK_SPLIT : TOTAL_COUNTRIES;

  // Toasts
  const { showWarning, showError } = useToast();
  const [error, setError] = useState<Error | null>(null);
  const lastDataErrorToastRef = useRef<string | null>(null);

  // Data
  const toggleCountryMutation = useToggleCountry();
  const { isVisited, uniqueCountries, uniquePlacesDataUpdatedAt } =
    useCountriesData();
  const {
    filteredCountries,
    countriesQuery,
    setCountriesQuery,
    loadMoreCountries,
    countriesHasMore,
    isLoadingCountriesInitial,
    isFetchingMoreCountries,
    countriesError,
    countriesErrorMessage,
    dbStatus,
    dbError,
  } = useCountryInfo();

  const dataLoadErrorMessage = useMemo(() => {
    if (dbStatus === "error") {
      return dbError || t("track.unableToLoadDatabase");
    }

    if (countriesError) {
      return countriesErrorMessage || t("track.unableToLoadCountries");
    }

    return "";
  }, [countriesError, countriesErrorMessage, dbError, dbStatus, t]);

  // ---------------------------------------------------------------------------
  // List data — injects visited status, triggers re-render on version bump
  // ---------------------------------------------------------------------------
  const listData = useMemo(() => {
    return filteredCountries.map((c) => ({
      ...c,
      _isVisited: isVisited(c.country_name, c.iso_a3, c.iso_a2),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredCountries, uniquePlacesDataUpdatedAt, isVisited]);

  const visitedCount = uniqueCountries.length;

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------
  const handleToggleVisited = useCallback(
    async (country: PlaceInfo) => {
      try {
        await toggleCountryMutation.mutateAsync({
          type: "country",
          iso_a2: country.iso_a2,
          iso_a3: country.iso_a3,
          name: country.country_name_en ?? country.country_name,
          continent: country.continent_en ?? country.continent,
          is_manual: true,
        });
      } catch (err) {
        logger.error("Error toggling visited status", err);
        setError(err instanceof Error ? err : new Error("Unknown error"));
      }
    },
    [toggleCountryMutation],
  );

  const handleCountryPress = useCallback(
    (country: PlaceInfo) => {
      router.push({
        pathname: "/(core)/track/[countryName]",
        params: {
          countryName: country.country_name,
          countryCode: country.iso_a2,
          iso_a3: country.iso_a3,
          continent: country.continent,
          countryNameEn: country.country_name_en,
          continentEn: country.continent_en,
        },
      });
    },
    [router],
  );

  const handleSearchChange = useCallback(
    (text: string) => {
      setCountriesQuery(text);
    },
    [setCountriesQuery],
  );

  const handleEndReached = useCallback(() => {
    if (
      !countriesHasMore ||
      isLoadingCountriesInitial ||
      isFetchingMoreCountries
    ) {
      return;
    }

    loadMoreCountries();
  }, [
    countriesHasMore,
    isLoadingCountriesInitial,
    isFetchingMoreCountries,
    loadMoreCountries,
  ]);

  // ---------------------------------------------------------------------------
  // Error handling via toasts
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (error) {
      const details = getFriendlyCountryMutationErrorDetails(
        error,
        t("errors.country.defaultFallback"),
        t,
      );

      if (details.severity === "warning") {
        showWarning(details.message);
      } else {
        showError(details.message);
      }

      setError(null);
    }
  }, [error, showError, showWarning]);

  useEffect(() => {
    if (!dataLoadErrorMessage) {
      lastDataErrorToastRef.current = null;
      return;
    }

    if (lastDataErrorToastRef.current === dataLoadErrorMessage) {
      return;
    }

    showError(dataLoadErrorMessage);
    lastDataErrorToastRef.current = dataLoadErrorMessage;
  }, [dataLoadErrorMessage, showError]);

  // ---------------------------------------------------------------------------
  // Render helpers
  // ---------------------------------------------------------------------------
  const renderItem = useCallback(
    ({ item }: { item: PlaceInfo & { _isVisited: boolean } }) => (
      <CountryRow
        item={item}
        isVisited={item._isVisited}
        isDark={isDark}
        onToggle={handleToggleVisited}
        onPress={handleCountryPress}
      />
    ),
    [isDark, handleToggleVisited, handleCountryPress],
  );

  const keyExtractor = useCallback(
    (item: PlaceInfo & { _isVisited?: boolean }) =>
      `country-${item.iso_a2}-${item.id}-${
        item._isVisited ? "visited" : "unvisited"
      }`,
    [],
  );

  const emptyMessage = useMemo(() => {
    if (
      !dataLoadErrorMessage &&
      countriesQuery &&
      filteredCountries.length === 0
    ) {
      return t("track.noCountriesMatchSearch");
    }
    return "";
  }, [countriesQuery, dataLoadErrorMessage, filteredCountries.length, t]);

  const renderEmpty = useCallback(() => {
    if (dataLoadErrorMessage) {
      return (
        <View style={styles.emptyContainer}>
          <MI
            name="error-outline"
            size={hp("4%")}
            style={[styles.emptyIcon, { color: pal.textSecondary }]}
          />
          <Text style={[styles.emptyErrorText, { color: pal.textSecondary }]}>
            {dataLoadErrorMessage}
          </Text>
        </View>
      );
    }
    if (emptyMessage) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: pal.textSecondary }]}>
            {emptyMessage}
          </Text>
        </View>
      );
    }
    return null;
  }, [dataLoadErrorMessage, emptyMessage, pal.textSecondary]);

  const renderFooter = useCallback(
    () =>
      isFetchingMoreCountries ? (
        <View style={styles.loadingFooter}>
          <ActivityIndicator size="small" color={pal.tintPrimary} />
        </View>
      ) : (
        <View style={styles.listBottomSpacer} />
      ),
    [isFetchingMoreCountries, pal.tintPrimary],
  );

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <ThemedSafeView style={[styles.container]} edges={["bottom"]}>
      {/* Progress ring */}
      <View style={styles.headerSection}>
        <ProgressRing
          count={visitedCount}
          trackColor={pal.borderSubtle}
          accentColor={pal.tintPrimary}
          countColor={pal.textPrimary}
          totalColor={pal.textTertiary}
          total={totalCountries}
        />
        <Text style={[styles.percentText, { color: pal.tintPrimary }]}>
          {t("track.percentExplored", {
            percent: Math.round((visitedCount / totalCountries) * 100),
          })}
        </Text>
      </View>

      {/* Search */}
      <View style={styles.searchSection}>
        <Search
          search={countriesQuery}
          setSearch={handleSearchChange}
          sanitizationOptions={PLACE_NAME_SANITIZE_OPTIONS}
          placeholder={t("track.searchCountriesPlaceholder")}
        />
      </View>

      {/* Country list */}
      <View style={styles.listSection}>
        {isLoadingCountriesInitial ? (
          <LoadingScreen
            fullScreen={false}
            size="large"
            message={t("track.loadingCountries")}
            containerStyle={styles.initialLoadingContainer}
          />
        ) : (
          <LegendList
            data={listData}
            keyExtractor={keyExtractor}
            keyboardShouldPersistTaps="handled"
            renderItem={renderItem}
            onEndReached={handleEndReached}
            onEndReachedThreshold={LOAD_MORE_THRESHOLD}
            ListEmptyComponent={renderEmpty}
            ListFooterComponent={renderFooter}
            maintainVisibleContentPosition
            drawDistance={hp("100%")}
            recycleItems
          />
        )}
      </View>
    </ThemedSafeView>
  );
}

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // ---- Progress ring header ----
  headerSection: {
    alignItems: "center",
    paddingTop: hp("1.5%"),
    paddingBottom: hp("0.5%"),
  },
  percentText: {
    fontSize: hp("1.5%"),
    fontFamily: Fonts.semiBold,
    fontWeight: "600",
    marginTop: hp("0.5%"),
  },

  // ---- Search ----
  searchSection: {
    paddingHorizontal: wp("4%"),
    paddingVertical: hp("1%"),
  },

  // ---- List ----
  listSection: {
    flex: 1,
  },

  // ---- Country row ----
  countryRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: wp("4%"),
    paddingVertical: hp("1.3%"),
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: wp("3%"),
  },
  flagContainer: {
    width: wp("11.5%"),
    aspectRatio: 4.5 / 3,
    borderRadius: 4,
    overflow: "hidden",
    flexShrink: 0,
    borderWidth: StyleSheet.hairlineWidth,
  },
  rowTextGroup: {
    flex: 1,
    gap: hp("0.15%"),
  },
  countryName: {
    fontSize: hp("1.85%"),
    fontFamily: Fonts.semiBold,
    fontWeight: "600",
    letterSpacing: -0.15,
  },
  continentLabel: {
    fontSize: hp("1.15%"),
    fontFamily: Fonts.regular,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },

  // ---- Toggle button ----
  toggleButton: {
    width: hp("3.25%"),
    height: hp("3.25%"),
    borderRadius: hp("1.625%"),
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleCircleInner: {
    width: hp("1.25%"),
    height: hp("1.25%"),
    borderRadius: hp("0.625%"),
    borderWidth: 1,
  },

  // ---- Chevron ----
  chevron: {
    fontWeight: "300",
  },

  // ---- Empty & loading ----
  emptyContainer: {
    paddingVertical: hp("6%"),
    paddingHorizontal: wp("8%"),
    alignItems: "center",
    gap: hp("1.5%"),
  },
  emptyIcon: {
    opacity: 0.5,
  },
  emptyErrorText: {
    fontSize: hp("1.75%"),
    fontFamily: Fonts.regular,
    textAlign: "center",
    lineHeight: hp("2.5%"),
    opacity: 0.75,
  },
  emptyText: {
    fontSize: hp("1.5%"),
    fontFamily: Fonts.regular,
    letterSpacing: 0.3,
    textAlign: "center",
  },
  loadingFooter: {
    paddingVertical: hp("2.5%"),
    alignItems: "center",
  },
  initialLoadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  listBottomSpacer: {
    height: hp("4%"),
  },
});
