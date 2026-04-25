import { LegendList } from "@legendapp/list";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";

// Context & Hooks
import { useStateColor, useThemeColors } from "@/hooks/use-theme-color";
import { useToast } from "@/hooks/use-toast";
import { useToggleCountry } from "@/mutations/useCountryMutations";
import { useCountriesData } from "@/queries/useCountries";
import { useCountryInfo } from "@/queries/useCountryInfo";

// Components
import { LoadingScreen } from "@/components/loading-screen";
import Search from "@/components/search";
import { ThemedSafeView } from "@/components/themed-safe-view";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";

// Utils & Types
import { ThemedButton } from "@/components/button";
import { Colors, Fonts } from "@/constants/theme";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { PlaceInfo } from "@/types/CountriesInfo";
import { getFriendlyCountryMutationErrorDetails } from "@/utils/country-errors";
import { getFlag4x3 } from "@/utils/getFlag";
import { PLACE_NAME_SANITIZE_OPTIONS } from "@/utils/sanitizer";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

const LOAD_MORE_THRESHOLD = 0.25;

// =============================================================================
// SUB-COMPONENTS
// =============================================================================

/** City row — icon, name, admin, toggle */
const CityRow = React.memo(
  ({
    item,
    isCityVisited,
    onToggle,
  }: {
    item: PlaceInfo;
    isCityVisited: boolean;
    onToggle: (item: PlaceInfo) => Promise<void>;
  }) => {
    const [isProcessing, setIsProcessing] = useState(false);
    const colors = useThemeColors();
    const { t } = useTranslation();

    const handleToggle = async () => {
      if (isProcessing) return;
      setIsProcessing(true);
      try {
        await onToggle(item);
      } catch {
        // handled upstream
      } finally {
        setIsProcessing(false);
      }
    };

    return (
      <View
        style={[styles.cityRow, { borderBottomColor: colors.border.default }]}
      >
        {/* City icon */}
        <MI
          name="location-city"
          size={hp("2.2%")}
          lightColor={colors.text.secondary}
          darkColor={colors.text.secondary}
        />

        {/* City text group */}
        <View style={styles.cityTextGroup}>
          <Text
            style={[styles.cityName, { color: colors.text.primary }]}
            numberOfLines={1}
          >
            {item.city_name}
            {item.admin ? (
              <Text
                style={[styles.cityAdmin, { color: colors.text.secondary }]}
              >
                {", " + item.admin}
              </Text>
            ) : null}
          </Text>
        </View>

        {/* Toggle */}
        <ThemedButton
          variant="unstyled"
          onPress={handleToggle}
          disabled={isProcessing}
          hitSlop={10}
          style={[
            styles.cityToggle,
            {
              backgroundColor: isCityVisited
                ? Colors.info.success
                : "transparent",
              borderColor: isCityVisited
                ? Colors.info.success
                : colors.border.default,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            isCityVisited
              ? t("track.markCityNotVisited")
              : t("track.markCityVisited")
          }
          accessibilityHint={t("track.toggleCityHint")}
          testID={`track-city-toggle-${item.id}`}
        >
          {isCityVisited ? (
            <MI
              name="check"
              size={hp(2)}
              lightColor={Colors.light.text.inverted}
              darkColor={Colors.dark.text.primary}
            />
          ) : (
            <View
              style={[
                styles.cityToggleInner,
                { borderColor: colors.text.secondary },
              ]}
            />
          )}
        </ThemedButton>
      </View>
    );
  },
  (prev, next) =>
    prev.item.id === next.item.id && prev.isCityVisited === next.isCityVisited,
);
CityRow.displayName = "CityRow";

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export default function CountryDetailScreen() {
  const params = useLocalSearchParams<{
    countryName: string;
    countryCode: string;
    iso_a3: string;
    continent: string;
    countryNameEn?: string;
    continentEn?: string;
  }>();

  const { t } = useTranslation();
  const navigation = useNavigation();
  const router = useRouter();
  const colors = useThemeColors();
  const tokens = useUiTokens();
  const accentSubtle = useStateColor("accentSubtle");
  const accentBorder = useStateColor("accentBorder");

  // Toasts
  const { showWarning, showError } = useToast();
  const [error, setError] = useState<Error | null>(null);
  const lastDataErrorToastRef = useRef<string | null>(null);

  // Data
  const toggleCountryMutation = useToggleCountry();
  const { isVisited, isCityVisited } = useCountriesData();
  const {
    citiesForCountry,
    citiesForCountryQuery,
    setCitiesForCountryQuery,
    selectCountry,
    clearSelectedCountry,
    loadMoreCitiesForCountry,
    citiesForCountryHasMore,
    isLoadingCitiesForCountryInitial,
    isFetchingMoreCitiesForCountry,
    citiesForCountryError,
    citiesForCountryErrorMessage,
    dbStatus,
    dbError,
  } = useCountryInfo();

  const countryName = params.countryName || "Unknown";
  const countryCode = params.countryCode || "";
  const iso_a3 = params.iso_a3 || "";
  const continent = params.continent || "";
  const countryNameEn = params.countryNameEn ?? countryName;
  const continentEn = params.continentEn ?? continent;
  const visited = isVisited(countryName, iso_a3, countryCode);

  const dataLoadErrorMessage = useMemo(() => {
    if (dbStatus === "error") {
      return dbError || t("track.unableToLoadDatabase");
    }

    if (citiesForCountryError) {
      return citiesForCountryErrorMessage || t("track.unableToLoadCities");
    }

    return "";
  }, [
    citiesForCountryError,
    citiesForCountryErrorMessage,
    dbError,
    dbStatus,
    t,
  ]);

  const FlagComponent = useMemo(() => getFlag4x3(iso_a3), [iso_a3]);

  // Set header title
  useEffect(() => {
    navigation.setOptions({ title: countryName });
  }, [countryName, navigation]);

  // Select country in context to load cities
  useEffect(() => {
    if (iso_a3 && countryName) {
      selectCountry(iso_a3, countryName);
    }
    return () => clearSelectedCountry();
  }, [iso_a3, countryName, selectCountry, clearSelectedCountry]);

  // ---------------------------------------------------------------------------
  // City list data — inject visited status
  // ---------------------------------------------------------------------------
  const cityListData = useMemo(() => {
    return citiesForCountry.map((c) => ({
      ...c,
      _isCityVisited: isCityVisited(
        c.country_name,
        c.city_name ?? "",
        c.iso_a3,
        c.iso_a2,
        c.id,
      ),
    }));
  }, [citiesForCountry, isCityVisited]);

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------
  const handleToggleCountry = useCallback(async () => {
    try {
      await toggleCountryMutation.mutateAsync({
        type: "country",
        iso_a2: countryCode,
        iso_a3: iso_a3,
        name: countryNameEn,
        continent: continentEn,
        is_manual: true,
      });
    } catch (error) {
      setError(
        error instanceof Error
          ? error
          : new Error(
              "An error occurred when toggling country visited status",
              {
                cause: "unknown",
              },
            ),
      );
    }
  }, [toggleCountryMutation, countryCode, iso_a3, countryNameEn, continentEn]);

  const handleToggleCity = useCallback(
    async (city: PlaceInfo) => {
      try {
        await toggleCountryMutation.mutateAsync({
          type: "city",
          iso_a2: city.iso_a2,
          iso_a3: city.iso_a3,
          name: city.country_name_en ?? city.country_name,
          continent: city.continent_en ?? city.continent,
          city: city.city_name_en ?? city.city_name,
          city_id: city.id,
          lat: city.lat,
          lng: city.lng,
          is_manual: true,
          disputed_territory_id: city.territory_key ?? null,
        });
      } catch (error) {
        setError(
          error instanceof Error
            ? error
            : new Error("An error occurred when toggling city visited status", {
                cause: "unknown",
              }),
        );
      }
    },
    [toggleCountryMutation],
  );

  const handleCitySearch = useCallback(
    (text: string) => {
      setCitiesForCountryQuery(text);
    },
    [setCitiesForCountryQuery],
  );

  const handleEndReached = useCallback(() => {
    if (
      !citiesForCountryHasMore ||
      isLoadingCitiesForCountryInitial ||
      isFetchingMoreCitiesForCountry
    ) {
      return;
    }

    loadMoreCitiesForCountry();
  }, [
    citiesForCountryHasMore,
    isLoadingCitiesForCountryInitial,
    isFetchingMoreCitiesForCountry,
    loadMoreCitiesForCountry,
  ]);

  // Error toasts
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
  const renderCityItem = useCallback(
    ({ item }: { item: PlaceInfo & { _isCityVisited: boolean } }) => (
      <CityRow
        item={item}
        isCityVisited={item._isCityVisited}
        onToggle={handleToggleCity}
      />
    ),
    [handleToggleCity],
  );

  const keyExtractor = useCallback(
    (item: PlaceInfo & { _isCityVisited?: boolean }) => String(item.id),
    [],
  );

  const emptyMessage = useMemo(() => {
    if (dataLoadErrorMessage) {
      return dataLoadErrorMessage;
    }

    if (citiesForCountryQuery && citiesForCountry.length === 0) {
      return t("track.noCitiesMatchSearch");
    }

    if (citiesForCountry.length === 0) {
      return t("track.noCitiesForCountry");
    }

    return "";
  }, [dataLoadErrorMessage, citiesForCountryQuery, citiesForCountry.length, t]);

  const renderEmpty = useCallback(
    () =>
      emptyMessage ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: colors.text.secondary }]}>
            {emptyMessage}
          </Text>
        </View>
      ) : null,
    [emptyMessage, colors.text.secondary],
  );

  const renderFooter = useCallback(
    () =>
      isFetchingMoreCitiesForCountry ? (
        <View style={styles.loadingFooter}>
          <ActivityIndicator size="small" color={colors.tint[500]} />
        </View>
      ) : (
        <View style={styles.listBottomSpacer} />
      ),
    [isFetchingMoreCitiesForCountry, colors.tint],
  );

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <ThemedSafeView style={[styles.container]} edges={["bottom"]}>
      {/* ---- Country header ---- */}
      <View
        style={[
          styles.countryHeader,
          {
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderColor: colors.border.subtle,
          },
        ]}
      >
        <View style={styles.countryHeaderLeft}>
          {/* Flag */}
          <View
            style={[styles.headerFlag, { borderColor: colors.border.default }]}
          >
            {FlagComponent && (
              <FlagComponent
                width="100%"
                height="100%"
                preserveAspectRatio="none"
              />
            )}
          </View>
          {/* Name + continent */}
          <View style={styles.headerTextGroup}>
            <Text
              style={[styles.headerName, { color: colors.text.primary }]}
              numberOfLines={1}
            >
              {countryName}
            </Text>
            <Text style={[styles.headerContinent, { color: colors.tint[500] }]}>
              {continent}
            </Text>
          </View>
        </View>
        {/* Stats icon — navigates to country metrics */}
        <ThemedButton
          variant="ghost"
          hitSlop={8}
          onPress={() =>
            router.navigate({
              pathname: "/(core)/country-metrics",
              params: { countryCode, countryName, continent },
            })
          }
          style={[
            styles.statsButton,
            {
              borderRadius: tokens.radius.round,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel={`${t("track.openMetrics", {
            name: countryName,
          })}`}
          accessibilityHint={t("track.openMetricsHint")}
          testID="track-country-metrics-button"
        >
          <MI name="insert-chart-outlined" size={hp("2.75%")} />
        </ThemedButton>
      </View>

      {/* ---- Toggle visited button ---- */}
      <View style={styles.toggleSection}>
        <ThemedButton
          variant="unstyled"
          onPress={handleToggleCountry}
          style={[
            styles.visitedButton,
            {
              backgroundColor: visited
                ? colors.info.success
                : colors.info.warning,
              borderRadius: tokens.radius.pill,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            visited
              ? t("track.markCountryNotVisited", { name: countryName })
              : t("track.markCountryVisited", { name: countryName })
          }
          accessibilityHint={t("track.toggleCountryHint")}
          testID="track-country-visited-button"
        >
          <MI
            name={visited ? "check" : "outlined-flag"}
            size={hp("2.5%")}
            lightColor={Colors.light.text.inverted}
            darkColor={Colors.dark.text.primary}
          />
          <Text style={styles.visitedButtonText}>
            {visited ? t("track.visited") : t("track.markAsVisited")}
          </Text>
        </ThemedButton>
      </View>

      {/* ---- Cities section header ---- */}
      <View style={styles.citiesSectionHeader}>
        <Text style={[styles.citiesTitle, { color: colors.text.primary }]}>
          {t("track.citiesLabel")}
        </Text>
        {citiesForCountry.length > 0 ? (
          <View
            style={[
              styles.citiesCountBadge,
              {
                backgroundColor: accentSubtle,
                borderColor: accentBorder,
                borderRadius: tokens.radius.pill,
              },
            ]}
          >
            <Text style={[styles.citiesCountText, { color: colors.tint[500] }]}>
              {citiesForCountry.length}
              {citiesForCountryHasMore ? "+" : ""}
            </Text>
          </View>
        ) : null}
      </View>

      {/* ---- City search ---- */}
      <View style={styles.searchSection}>
        <Search
          search={citiesForCountryQuery}
          setSearch={handleCitySearch}
          sanitizationOptions={PLACE_NAME_SANITIZE_OPTIONS}
          placeholder={t("track.searchCitiesPlaceholder")}
        />
      </View>

      {/* ---- City list ---- */}
      <View style={styles.listSection}>
        {isLoadingCitiesForCountryInitial ? (
          <LoadingScreen
            fullScreen={false}
            size="large"
            message={t("track.loadingCities")}
            containerStyle={styles.initialLoadingContainer}
          />
        ) : (
          <LegendList
            data={cityListData}
            keyExtractor={keyExtractor}
            keyboardShouldPersistTaps="handled"
            renderItem={renderCityItem}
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

  // ---- Country header ----
  countryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: wp("3.5%"),
    paddingVertical: hp("1.5%"),
  },
  countryHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: wp("3%"),
  },
  headerFlag: {
    width: wp("12.75%"),
    aspectRatio: 4.5 / 3,
    borderRadius: 5,
    overflow: "hidden",
    flexShrink: 0,
    borderWidth: StyleSheet.hairlineWidth,
  },
  headerTextGroup: {
    flex: 1,
    gap: hp("0.25%"),
  },
  headerName: {
    fontSize: hp("2.5%"),
    fontFamily: Fonts.extraBold,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  headerContinent: {
    fontSize: hp("1%"),
    fontFamily: Fonts.semiBold,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  statsButton: {
    width: hp("5%"),
    height: hp("5%"),
  },

  // ---- Toggle visited button ----
  toggleSection: {
    paddingHorizontal: wp("3.5%"),
    paddingVertical: hp("1.5%"),
  },
  visitedButton: {
    width: "100%",
    height: hp("6%"),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: wp("2%"),
  },
  visitedButtonText: {
    fontSize: hp("2%"),
    fontFamily: Fonts.bold,
    fontWeight: "700",
    color: Colors.dark.text.primary,
  },

  // ---- Cities section header ----
  citiesSectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: wp("3.5%"),
    paddingTop: hp("1%"),
    paddingBottom: hp("1%"),
    gap: wp("2%"),
  },
  citiesTitle: {
    fontSize: hp("2%"),
    fontFamily: Fonts.bold,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  citiesCountBadge: {
    paddingHorizontal: wp("2%"),
    paddingVertical: hp("0.3%"),
    borderWidth: 1,
  },
  citiesCountText: {
    fontSize: hp("1.3%"),
    fontFamily: Fonts.semiBold,
    fontWeight: "600",
  },

  // ---- Search ----
  searchSection: {
    paddingHorizontal: wp("3.5%"),
    paddingBottom: hp("1%"),
  },

  // ---- List ----
  listSection: {
    flex: 1,
  },

  // ---- City row ----
  cityRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: wp("3.5%"),
    paddingVertical: hp("1.25%"),
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: wp("2.5%"),
  },
  cityTextGroup: {
    flex: 1,
  },
  cityName: {
    fontSize: hp("1.75%"),
    fontFamily: Fonts.semiBold,
    fontWeight: "600",
  },
  cityAdmin: {
    fontSize: hp("1.25%"),
    fontFamily: Fonts.regular,
    fontWeight: "400",
  },

  // ---- City toggle ----
  cityToggle: {
    width: hp("3%"),
    height: hp("3%"),
    borderRadius: hp("1.5%"),
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  cityToggleInner: {
    width: hp("1%"),
    height: hp("1%"),
    borderRadius: hp("0.5%"),
    borderWidth: 1,
  },

  // ---- Empty & loading ----
  emptyContainer: {
    paddingVertical: hp("4%"),
    alignItems: "center",
  },
  emptyText: {
    fontSize: hp("1.5%"),
    fontFamily: Fonts.regular,
    letterSpacing: 0.3,
  },
  loadingFooter: {
    paddingVertical: hp("2%"),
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
