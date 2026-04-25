import Search from "@/components/search";
import { ThemedSafeView } from "@/components/themed-safe-view";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import { Colors } from "@/constants/theme";
import { useAccentColor, useTextColor } from "@/hooks/use-theme-color";
import { useCountryInfo } from "@/queries/useCountryInfo";
import { PlaceInfo } from "@/types/CountriesInfo";
import { getFlag4x3 } from "@/utils/getFlag";
import { LegendList } from "@legendapp/list";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import {
    heightPercentageToDP as hp,
    widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { normalizeParam, TripDetailsScreenParams } from "./trip-details";

const LOAD_MORE_THRESHOLD = 0.25;

export default function SelectCountryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<TripDetailsScreenParams>();
  const { t } = useTranslation();
  const placeholderColor = useTextColor("secondary");
  const tintColor = useAccentColor();
  // Tinted accent for pressed row left border — uses tint with alpha
  const pressedTint = tintColor + "22";

  const {
    filteredCountries,
    filteredCities,
    countriesQuery,
    setCountriesQuery,
    setCitiesQuery,
    loadMoreCountries,
    loadMoreCities,
    countriesHasMore,
    citiesHasMore,
    isLoadingCountriesInitial,
    isLoadingCitiesInitial,
    isLoadingCountries,
    isLoadingCities,
    dbStatus,
    dbError,
    countriesError,
    citiesError,
    refetchCountries,
    refetchCities,
  } = useCountryInfo();

  // Reset search on mount
  useEffect(() => {
    setCountriesQuery("");
    setCitiesQuery("");
  }, [setCountriesQuery, setCitiesQuery]);

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------
  const handleSearchChange = useCallback(
    (query: string) => {
      setCountriesQuery(query);
      setCitiesQuery(query);
    },
    [setCountriesQuery, setCitiesQuery],
  );

  const handleSelectPlace = useCallback(
    (newPlace: {
      countryCode: string;
      iso_a3: string;
      countryName: string;
      countryNameEn: string;
      continent: string;
      continentEn: string;
      cityName: string | null;
      cityNameEn: string | null;
      city_id: string | null;
      territoryKey: string | null;
      lat: number | null;
      lng: number | null;
    }) => {
      // Check if selection differs from the incoming params to set your flag
      const hasChanged =
        newPlace.countryCode !== params.countryCode ||
        newPlace.countryName !== params.countryName ||
        newPlace.continent !== params.countryContinent ||
        normalizeParam(newPlace.cityName) !== normalizeParam(params.cityName);

      router.replace({
        pathname: "/trip-details",
        params: {
          ...params, // Persists old params that are not changed here
          countryCode: newPlace.countryCode,
          iso_a3: newPlace.iso_a3,
          countryName: newPlace.countryName,
          countryNameEn: newPlace.countryNameEn,
          countryContinent: newPlace.continent,
          continentEn: newPlace.continentEn,
          cityName: newPlace.cityName, // Ensure it's at least an empty string
          cityNameEn: newPlace.cityNameEn,
          cityId: newPlace.city_id ?? undefined,
          territoryKey: newPlace.territoryKey,
          lat: newPlace.lat,
          lng: newPlace.lng,
          locationChanged: hasChanged ? "true" : "false",
        },
      });
    },
    [params, router],
  ); // These dependencies are now stable

  // ---------------------------------------------------------------------------
  // Render helpers
  // ---------------------------------------------------------------------------
  const renderPlaceItem = useCallback(
    ({ item }: { item: PlaceInfo }) => {
      const flagIso3 = item.iso_a3;
      const FlagComponent = getFlag4x3(flagIso3);
      const isCountry = item.place_type === "country";
      const primaryLabel = isCountry
        ? item.country_name
        : item.city_name || item.country_name;
      const secondaryLabel = isCountry
        ? item.continent
        : [item.admin, item.country_name].filter(Boolean).join(" · ");

      return (
        <Pressable
          style={({ pressed }) => [
            styles.row,
            pressed && { backgroundColor: pressedTint },
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            isCountry
              ? t("selectCountry.accessibility.selectCountry", {
                  name: item.country_name,
                })
              : t("selectCountry.accessibility.selectCity", {
                  city: primaryLabel,
                  country: item.country_name,
                })
          }
          accessibilityHint={t("selectCountry.accessibility.selectHint")}
          testID={`select-place-${item.place_type}-${item.id}`}
          onPress={() =>
            handleSelectPlace({
              countryCode: item.iso_a2,
              iso_a3: item.iso_a3,
              countryName: item.country_name,
              countryNameEn: item.country_name_en,
              continent: item.continent,
              continentEn: item.continent_en,
              cityName: isCountry ? null : item.city_name,
              cityNameEn: isCountry ? null : item.city_name_en,
              city_id: isCountry ? null : item.id,
              territoryKey: isCountry ? null : item.territory_key ?? null,
              lat: isCountry ? null : item.lat,
              lng: isCountry ? null : item.lng,
            })
          }
        >
          {/* Flag */}
          <View style={styles.flagWrap}>
            {FlagComponent ? (
              <FlagComponent
                width={wp("11%")}
                height={wp("8%")}
                preserveAspectRatio="none"
              />
            ) : (
              <View style={styles.flagPlaceholder} />
            )}
          </View>

          {/* Text */}
          <View style={styles.textWrap}>
            <ThemedText
              type="defaultSemiBold"
              style={styles.primaryLabel}
              numberOfLines={1}
            >
              {primaryLabel}
            </ThemedText>
            {!!secondaryLabel && (
              <ThemedText
                variant="secondary"
                type="littleText"
                style={styles.secondaryLabel}
                numberOfLines={1}
              >
                {secondaryLabel}
              </ThemedText>
            )}
          </View>

          <MI
            name="chevron-right"
            size={hp(3)}
            lightColor={Colors.light.text.secondary}
            darkColor={Colors.dark.text.secondary}
          />
        </Pressable>
      );
    },
    [handleSelectPlace, pressedTint],
  );

  const getPlaceKey = useCallback((item: PlaceInfo): string => {
    if (item.place_type === "country") {
      return `country-${item.id}`;
    }
    return `city-${item.id}`;
  }, []);

  // ---------------------------------------------------------------------------
  // Computed values
  // ---------------------------------------------------------------------------
  // Initial load: either countries first load or cities initial search load
  const isInitiallyLoading =
    isLoadingCountriesInitial || isLoadingCitiesInitial;
  // Pagination: either list fetching next page
  const isPlacesLoading = isLoadingCountries || isLoadingCities;

  const combinedPlaces: PlaceInfo[] = useMemo(() => {
    return [...filteredCountries, ...filteredCities];
  }, [filteredCountries, filteredCities]);

  const renderPlaceEmpty = useCallback(() => {
    // 1. DB error — non-retryable
    if (dbStatus === "error") {
      return (
        <ThemedView style={styles.emptyPlaces}>
          <MI
            name="error-outline"
            size={hp(3)}
            lightColor={Colors.light.text.secondary}
            darkColor={Colors.dark.text.secondary}
          />
          <ThemedText
            style={[styles.emptyMessage, { color: placeholderColor }]}
          >
            {dbError ?? t("selectCountry.dbError")}
          </ThemedText>
        </ThemedView>
      );
    }

    // 2. Initial loading
    if (isInitiallyLoading) {
      return (
        <ThemedView style={styles.emptyPlaces}>
          <ActivityIndicator size="small" color={tintColor} />
        </ThemedView>
      );
    }

    // 3. Query error with retry
    if (countriesError || citiesError) {
      return (
        <ThemedView style={styles.emptyPlaces}>
          <MI
            name="error-outline"
            size={hp(3)}
            lightColor={Colors.light.text.secondary}
            darkColor={Colors.dark.text.secondary}
          />
          <ThemedText
            style={[styles.emptyMessage, { color: placeholderColor }]}
          >
            {t("selectCountry.queryError")}
          </ThemedText>
          <Pressable
            onPress={() => {
              if (countriesError) void refetchCountries();
              if (citiesError) void refetchCities();
            }}
            style={styles.retryBtn}
            accessibilityRole="button"
            accessibilityLabel={t("common.tryAgain")}
          >
            <ThemedText style={{ color: tintColor }}>
              {t("common.tryAgain")}
            </ThemedText>
          </Pressable>
        </ThemedView>
      );
    }

    // 4. No search entered — prompt state
    if (!countriesQuery) {
      return (
        <ThemedView style={styles.emptyPlaces}>
          <ThemedText style={{ color: placeholderColor }}>
            {t("selectCountry.searchPrompt")}
          </ThemedText>
        </ThemedView>
      );
    }

    // 5. Empty search results
    return (
      <ThemedView style={styles.emptyPlaces}>
        <ThemedText style={{ color: placeholderColor }}>
          {t("selectCountry.noPlacesFound")}
        </ThemedText>
      </ThemedView>
    );
  }, [
    isInitiallyLoading,
    tintColor,
    countriesQuery,
    placeholderColor,
    dbStatus,
    dbError,
    countriesError,
    citiesError,
    refetchCountries,
    refetchCities,
    t,
  ]);

  const resultCount = useMemo(() => {
    const total = filteredCountries.length + filteredCities.length;
    if (!countriesQuery) return null;
    if (total === 0) return null;
    return t("selectCountry.resultCount", { count: total });
  }, [countriesQuery, filteredCountries.length, filteredCities.length, t]);

  const renderItemSeparator = useCallback(
    () => <View style={styles.separator} />,
    [],
  );

  // ---------------------------------------------------------------------------
  // Infinite scroll handler
  // ---------------------------------------------------------------------------
  const handleEndReached = useCallback(() => {
    const hasMore = countriesHasMore || citiesHasMore;
    const isLoading = isLoadingCountries || isLoadingCities;

    if (!hasMore || isLoading) return;

    if (countriesHasMore) {
      loadMoreCountries();
    }
    if (citiesHasMore) {
      loadMoreCities();
    }
  }, [
    countriesHasMore,
    citiesHasMore,
    isLoadingCountries,
    isLoadingCities,
    loadMoreCountries,
    loadMoreCities,
  ]);

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <ThemedSafeView edges={["bottom"]} style={styles.pickerSafe}>
      {/* Search header — flat, no card */}
      <View style={styles.searchHeader}>
        <Search
          search={countriesQuery}
          setSearch={handleSearchChange}
          placeholder={t("selectCountry.searchPlaceholder")}
        />
        {!!resultCount && (
          <ThemedText
            type="littleText"
            variant="tertiary"
            style={styles.resultCountLabel}
          >
            <ThemedText
              type="littleText"
              style={[
                styles.resultCountNumber,
                { color: tintColor, textAlign: "left" },
              ]}
            >
              {resultCount.split(" ")[0]}
            </ThemedText>{" "}
            {resultCount.split(" ").slice(1).join(" ")}
          </ThemedText>
        )}
      </View>

      <LegendList
        data={combinedPlaces}
        keyExtractor={getPlaceKey}
        keyboardShouldPersistTaps="handled"
        renderItem={renderPlaceItem}
        ItemSeparatorComponent={renderItemSeparator}
        ListEmptyComponent={renderPlaceEmpty}
        onEndReached={handleEndReached}
        onEndReachedThreshold={LOAD_MORE_THRESHOLD}
        drawDistance={hp("100%")}
        getItemType={(item) => item.place_type}
        recycleItems
        maintainVisibleContentPosition
        ListFooterComponent={
          isPlacesLoading ? (
            <View style={styles.loadingFooter}>
              <ActivityIndicator size="small" />
            </View>
          ) : null
        }
      />
    </ThemedSafeView>
  );
}

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  pickerSafe: {
    width: "100%",
    flex: 1,
  },
  // ── Header ─────────────────────────────────────────────────────────────────
  searchHeader: {
    paddingHorizontal: wp("4%"),
    paddingTop: hp("0.5%"),
    paddingBottom: hp("0.75%"),
    gap: hp("0.6%"),
  },
  resultCountLabel: {
    marginLeft: wp("1%"),
  },
  resultCountNumber: {
    fontFamily: "Nunito_700Bold",
  },
  // ── List row ───────────────────────────────────────────────────────────────
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: wp("4.5%"),
    paddingVertical: hp("1.1%"),
    gap: wp("3.5%"),
  },
  flagWrap: {
    width: wp("11%"),
    height: wp("8%"),
    borderRadius: 5,
    overflow: "hidden",
  },
  flagPlaceholder: {
    width: wp("11%"),
    height: wp("8%"),
    borderRadius: 5,
    backgroundColor: "transparent",
  },
  textWrap: {
    flex: 1,
    minWidth: 0,
    gap: hp("0.15%"),
  },
  primaryLabel: {
    textAlign: "left",
    lineHeight: hp("2.6%"),
  },
  secondaryLabel: {
    textAlign: "left",
    lineHeight: hp("1.9%"),
  },
  // Small coloured dot — country vs city
  typeDot: {
    width: 7,
    height: 7,
    borderRadius: 99,
    flexShrink: 0,
  },
  // ── Separator ──────────────────────────────────────────────────────────────
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: wp("4.5%") + wp("11%") + wp("3.5%"), // inset after flag
    opacity: 0.25,
    backgroundColor: "#888",
  },
  // ── Empty / Footer ─────────────────────────────────────────────────────────
  loadingFooter: {
    paddingVertical: hp("2%"),
    alignItems: "center",
  },
  emptyPlaces: {
    paddingTop: hp("4%"),
    alignItems: "center",
    gap: hp("1%"),
    backgroundColor: "transparent",
  },
  emptyMessage: {
    textAlign: "center",
    paddingHorizontal: wp("6%"),
  },
  retryBtn: {
    marginTop: hp("0.5%"),
    paddingVertical: hp("0.8%"),
    paddingHorizontal: wp("5%"),
  },
});
