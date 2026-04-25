import Search from "@/components/search";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import { Fonts } from "@/constants/theme";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { useCountriesData } from "@/queries/useCountries";
import { useCountryInfo } from "@/queries/useCountryInfo";
import { PlaceInfo } from "@/types/CountriesInfo";
import { getFlag4x3 } from "@/utils/getFlag";
import BottomSheet, {
    BottomSheetFlatList,
    BottomSheetView,
} from "@gorhom/bottom-sheet";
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

import { useStateColor, useThemeColors } from "@/hooks/use-theme-color";
import { useTranslation } from "react-i18next";
import { ThemedButton } from "../button";
import type { MapViewMode } from "./view-selector-sheet";

// ============================================================================
// Types
// ============================================================================

type BottomSheetCountry = {
  iso_a2: string;
  iso_a3: string;
  name: string;
};

type Props = {
  visible: boolean;
  country: BottomSheetCountry | null;
  isVisited: boolean;
  mapViewMode: MapViewMode;
  onClose: () => void;
  onToggleVisited: () => void;
  onCountryMetricsPress?: () => void;
  onToggleCityVisited?: (city: PlaceInfo) => void;
};

// ============================================================================
// City Row (mirrors track screen exactly)
// ============================================================================

const CityRow = React.memo(
  ({
    city,
    isVisited,
    onToggle,
  }: {
    city: PlaceInfo;
    isVisited: boolean;
    onToggle: () => void;
  }) => {
    const colors = useThemeColors();
    const tokens = useUiTokens();
    const { t } = useTranslation();

    return (
      <View style={[s.cityRow, { borderBottomColor: colors.border.default }]}>
        <MI
          name="location-city"
          size={hp("2.2%")}
          lightColor={colors.text.secondary}
          darkColor={colors.text.secondary}
        />
        <View style={s.cityTextGroup}>
          <Text
            style={[s.cityName, { color: colors.text.primary }]}
            numberOfLines={1}
          >
            {city.city_name}
            {city.admin ? (
              <Text
                style={{
                  color: colors.text.secondary,
                  fontFamily: Fonts.regular,
                  fontSize: hp("1.35%"),
                }}
              >
                {", " + city.admin}
              </Text>
            ) : null}
          </Text>
        </View>
        <ThemedButton
          variant="unstyled"
          onPress={onToggle}
          hitSlop={10}
          style={[
            s.cityToggle,
            {
              backgroundColor: isVisited ? colors.info.success : "transparent",
              borderColor: isVisited
                ? colors.info.success
                : colors.border.default,
              borderRadius: tokens.radius.round,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            isVisited
              ? t("track.markCityNotVisited")
              : t("track.markCityVisited")
          }
          accessibilityHint="Toggles whether this city is marked as visited"
          testID={`map-country-city-toggle-${city.id}`}
        >
          {isVisited && (
            <MI
              name="checkmark"
              size={hp("2.25%")}
              lightColor={colors.effect.overlayText}
              darkColor={colors.effect.overlayText}
            />
          )}
        </ThemedButton>
      </View>
    );
  },
  (prev, next) =>
    prev.city.id === next.city.id && prev.isVisited === next.isVisited,
);
CityRow.displayName = "CityRow";

// ============================================================================
// Main Component
// ============================================================================

export function CountryBottomSheet({
  visible,
  country,
  isVisited,
  mapViewMode,
  onClose,
  onToggleVisited,
  onCountryMetricsPress,
  onToggleCityVisited,
}: Props) {
  const colors = useThemeColors();
  const tokens = useUiTokens();
  const { t } = useTranslation();
  const accentSubtle = useStateColor("accentSubtle");
  const accentBorder = useStateColor("accentBorder");
  const sheetRef = useRef<BottomSheet>(null);
  const { isCityVisited } = useCountriesData();

  const {
    citiesForCountry,
    setCitiesForCountryQuery,
    selectCountry: selectCountryInfo,
    clearSelectedCountry,
    loadMoreCitiesForCountry,
    citiesForCountryHasMore,
    isLoadingCitiesForCountry,
    citiesForCountryError,
  } = useCountryInfo();

  const [citySearch, setCitySearch] = useState("");
  const isCitiesMode = mapViewMode === "cities";
  const onColorText = useMemo(
    () => ({
      light: colors.effect.overlayText,
      dark: colors.effect.overlayText,
    }),
    [colors.effect.overlayText],
  );
  const visitedButtonColor = isVisited
    ? colors.info.success
    : colors.info.warning;
  const snapPoints = useMemo(
    () => (isCitiesMode ? [hp(28), hp(48.5), hp(85.25)] : [hp(20)]),
    [isCitiesMode],
  );

  useEffect(() => {
    if (visible && country && isCitiesMode) {
      selectCountryInfo(country.iso_a3, country.name);
    }
    return () => {
      if (!visible) {
        clearSelectedCountry();
        setCitySearch("");
        setCitiesForCountryQuery("");
      }
    };
  }, [
    country,
    visible,
    isCitiesMode,
    selectCountryInfo,
    clearSelectedCountry,
    setCitiesForCountryQuery,
  ]);

  useEffect(() => {
    setCitiesForCountryQuery(citySearch);
  }, [citySearch, setCitiesForCountryQuery]);

  const handleSheetChange = useCallback(
    (index: number) => {
      if (index === -1) onClose();
    },
    [onClose],
  );

  const handleCityToggle = useCallback(
    (city: PlaceInfo) => {
      onToggleCityVisited?.(city);
    },
    [onToggleCityVisited],
  );

  const FlagComponent = country?.iso_a3 ? getFlag4x3(country.iso_a3) : null;

  const citiesWithVisited = useMemo(() => {
    return citiesForCountry.map((city) => ({
      ...city,
      _isVisited: isCityVisited(
        city.country_name ?? country?.name ?? "",
        city.city_name ?? "",
        city.iso_a3 ?? country?.iso_a3 ?? null,
        city.iso_a2 ?? country?.iso_a2 ?? null,
        city.id,
      ),
    }));
  }, [
    citiesForCountry,
    country?.iso_a2,
    country?.iso_a3,
    country?.name,
    isCityVisited,
  ]);

  const renderCityItem = useCallback(
    ({ item }: { item: PlaceInfo & { _isVisited: boolean } }) => (
      <CityRow
        city={item}
        isVisited={item._isVisited}
        onToggle={() => handleCityToggle(item)}
      />
    ),
    [handleCityToggle],
  );

  const keyExtractor = useCallback((item: PlaceInfo) => String(item.id), []);

  if (!visible) return null;

  /** Shared "Metrics" button used in both modes */
  const MetricsButton = onCountryMetricsPress ? (
    <ThemedButton
      variant="ghost"
      style={[s.metricsBtn, { borderRadius: tokens.radius.round }]}
      onPress={onCountryMetricsPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={
        country
          ? t("map.bottomSheet.metricsLabel", { name: country.name })
          : t("map.bottomSheet.metricsLabelFallback")
      }
      accessibilityHint="Navigates to detailed statistics for this country"
      testID="map-country-metrics-button"
    >
      <MI
        name="insert-chart-outlined"
        size={hp("2.5%")}
        lightColor={colors.text.primary}
        darkColor={colors.text.primary}
      />
    </ThemedButton>
  ) : null;

  const VisitedButton = (
    <ThemedButton
      variant="unstyled"
      onPress={onToggleVisited}
      style={[
        s.visitedBtn,
        {
          padding: tokens.spacing.sm,
          gap: tokens.spacing.controlGap,
          backgroundColor: visitedButtonColor,
          borderRadius: tokens.radius.pill,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={
        isVisited
          ? t("track.markCountryNotVisited", { name: country?.name ?? "" })
          : t("track.markCountryVisited", { name: country?.name ?? "" })
      }
      accessibilityHint="Toggles whether this country is marked as visited"
      testID="map-country-visited-button"
    >
      <MI
        name={isVisited ? "check" : "outlined-flag"}
        size={hp("2.5%")}
        lightColor={onColorText.light}
        darkColor={onColorText.dark}
      />
      <Text style={[s.visitedText, { color: onColorText.light }]}>
        {isVisited
          ? t("map.bottomSheet.visited")
          : t("map.bottomSheet.markAsVisited")}
      </Text>
    </ThemedButton>
  );

  return (
    <BottomSheet
      ref={sheetRef}
      index={0}
      snapPoints={snapPoints}
      onChange={handleSheetChange}
      enablePanDownToClose
      enableDynamicSizing={false}
      backgroundStyle={[
        s.sheetBg,
        { backgroundColor: colors.background.primary },
      ]}
      handleIndicatorStyle={[
        s.handle,
        {
          backgroundColor: colors.border.strong,
        },
      ]}
      style={[s.sheetShadow, { shadowColor: colors.effect.shadow }]}
    >
      {isCitiesMode ? (
        /* Cities mode: fixed header + independently scrollable list */
        <View style={s.sheetContent}>
          {/* ── Pinned header ── */}
          <View style={s.headerWrap}>
            {country && (
              <View style={s.countryRow}>
                <View
                  style={[s.flagWrap, { borderColor: colors.border.default }]}
                >
                  {FlagComponent && (
                    <FlagComponent
                      preserveAspectRatio="none"
                      height="100%"
                      width="100%"
                    />
                  )}
                </View>
                <Text
                  style={[s.countryName, { color: colors.text.primary }]}
                  numberOfLines={1}
                >
                  {country.name}
                </Text>
                {MetricsButton}
              </View>
            )}

            {VisitedButton}

            <View
              style={[s.divider, { backgroundColor: colors.border.strong }]}
            />

            <View style={s.citiesHeaderRow}>
              <Text style={[s.citiesLabel, { color: colors.text.primary }]}>
                {t("map.bottomSheet.citiesLabel")}
              </Text>
              {citiesForCountry.length > 0 ? (
                <View
                  style={[
                    s.citiesCountBadge,
                    {
                      backgroundColor: accentSubtle,
                      borderColor: accentBorder,
                      borderRadius: tokens.radius.pill,
                    },
                  ]}
                >
                  <Text
                    style={[s.citiesCountText, { color: colors.tint[500] }]}
                  >
                    {citiesForCountry.length}
                    {citiesForCountryHasMore ? "+" : ""}
                  </Text>
                </View>
              ) : null}
            </View>

            <Search
              search={citySearch}
              setSearch={setCitySearch}
              placeholder={t("map.bottomSheet.searchPlaceholder")}
              containerStyle={s.searchBar}
              inputStyle={s.searchInput}
              debounceTime={250}
            />
          </View>

          {/* ── Scrollable city list ── */}
          <BottomSheetFlatList
            data={citiesWithVisited}
            keyExtractor={keyExtractor}
            renderItem={renderCityItem}
            style={s.cityList}
            contentContainerStyle={s.listContent}
            onEndReached={
              citiesForCountryHasMore ? loadMoreCitiesForCountry : undefined
            }
            onEndReachedThreshold={0.3}
            ListFooterComponent={
              citiesForCountryError ? (
                <View style={s.loadingFooter}>
                  <Text style={[s.emptyText, { color: colors.text.secondary }]}>
                    {t("map.bottomSheet.paginationError")}
                  </Text>
                  <Pressable
                    onPress={loadMoreCitiesForCountry}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={t("map.bottomSheet.paginationRetry")}
                  >
                    <Text style={[s.retryText, { color: colors.tint[500] }]}>
                      {t("map.bottomSheet.paginationRetry")}
                    </Text>
                  </Pressable>
                </View>
              ) : citiesForCountryHasMore &&
                citiesForCountry.length > 0 &&
                isLoadingCitiesForCountry ? (
                <View style={s.loadingFooter}>
                  <ActivityIndicator size="small" color={colors.tint[500]} />
                </View>
              ) : null
            }
            ListEmptyComponent={
              <View style={s.emptyWrap}>
                {isLoadingCitiesForCountry ? (
                  <ActivityIndicator size="small" color={colors.tint[500]} />
                ) : (
                  <Text style={[s.emptyText, { color: colors.text.secondary }]}>
                    {citySearch.length > 0 && citySearch.length < 3
                      ? t("map.bottomSheet.typeMinChars")
                      : t("map.bottomSheet.noCitiesFound")}
                  </Text>
                )}
              </View>
            }
          />
        </View>
      ) : (
        /* World mode: just the header, no list */
        <BottomSheetView style={[s.headerWrap, { height: hp(18) }]}>
          {country && (
            <View style={s.countryRow}>
              <View
                style={[s.flagWrap, { borderColor: colors.border.default }]}
              >
                {FlagComponent && (
                  <FlagComponent
                    preserveAspectRatio="none"
                    height="100%"
                    width="100%"
                  />
                )}
              </View>
              <Text
                style={[s.countryName, { color: colors.text.primary }]}
                numberOfLines={1}
              >
                {country.name}
              </Text>
              {MetricsButton}
            </View>
          )}

          <View style={{ marginTop: "auto", marginBottom: hp(1.5) }}>
            {VisitedButton}
          </View>
        </BottomSheetView>
      )}
    </BottomSheet>
  );
}

// ============================================================================
// Styles
// ============================================================================

const s = StyleSheet.create({
  // -- Sheet chrome --
  sheetBg: {
    borderTopLeftRadius: hp("2%"),
    borderTopRightRadius: hp("2%"),
  },
  sheetShadow: {
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
    zIndex: 100,
  },
  handle: {
    width: wp("10%"),
    height: 4,
    borderRadius: 2,
    marginTop: hp("0.5%"),
  },

  // -- Full-height flex container for cities mode --
  sheetContent: {
    flex: 1,
  },

  // -- Header wrapper (pinned, non-scrollable) --
  headerWrap: {
    paddingHorizontal: wp("4%"),
    paddingTop: hp("0.5%"),
    paddingBottom: hp("1%"),
  },

  // -- Metrics button (right side of country row) --
  metricsBtn: {
    width: hp(5),
    height: hp(5),
  },

  // -- Country row --
  countryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("3%"),
    marginBottom: hp("1.5%"),
  },
  flagWrap: {
    width: hp("5.9%"),
    aspectRatio: 4.5 / 3,
    borderRadius: hp(0.5),
    overflow: "hidden",
    flexShrink: 0,
    borderWidth: StyleSheet.hairlineWidth,
  },
  countryName: {
    fontSize: hp("2.2%"),
    fontFamily: Fonts.bold,
    fontWeight: "700",
    flex: 1,
    textAlign: "left",
  },

  // -- Visited button --
  visitedBtn: {
    width: "100%",
    height: hp(6),
    gap: wp("2%"),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  visitedText: {
    fontSize: hp("2%"),
    fontFamily: Fonts.bold,
    fontWeight: "700",
  },

  // -- Divider --
  divider: {
    height: StyleSheet.hairlineWidth,
    marginTop: hp("1.5%"),
    marginBottom: hp("1%"),
  },

  // -- Cities section --
  citiesHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: hp("3.5%"),
    gap: wp("2%"),
    marginBottom: hp("1%"),
  },
  citiesLabel: {
    fontSize: hp("1.8%"),
    fontFamily: Fonts.bold,
    fontWeight: "700",
  },
  citiesCount: {
    fontSize: hp("1.3%"),
    fontFamily: Fonts.regular,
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
  searchBar: {
    marginBottom: hp("0.5%"),
  },
  searchInput: {
    fontSize: hp("1.8%"),
  },

  // -- List --
  cityList: {
    flex: 1,
  },
  listContent: {
    paddingBottom: hp("4%"),
  },

  // -- City row --
  cityRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: wp("4%"),
    paddingVertical: hp("1.2%"),
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: wp("2.5%"),
  },
  cityTextGroup: {
    flex: 1,
  },
  cityName: {
    fontSize: hp("1.7%"),
    fontFamily: Fonts.semiBold,
    fontWeight: "600",
    textAlign: "left",
  },
  cityToggle: {
    width: hp("3%"),
    height: hp("3%"),
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },

  // -- Empty --
  emptyWrap: {
    paddingVertical: hp("4%"),
    alignItems: "center",
  },
  emptyText: {
    fontSize: hp("1.4%"),
    fontFamily: Fonts.regular,
  },
  loadingFooter: {
    paddingVertical: hp("2%"),
    alignItems: "center",
    gap: hp("0.8%"),
  },
  retryText: {
    fontSize: hp("1.6%"),
    fontFamily: Fonts.semiBold,
    fontWeight: "600",
  },
});
