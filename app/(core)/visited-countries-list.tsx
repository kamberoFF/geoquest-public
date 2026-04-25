// ============================================================================
// Visited Countries List — Redesigned
// ============================================================================

import { ThemedButton } from "@/components/button";
import { LoadingScreen } from "@/components/loading-screen";
import { ProgressRing } from "@/components/progress-ring";
import Search from "@/components/search";
import { ThemedSafeView } from "@/components/themed-safe-view";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import { TOTAL_COUNTRIES, TOTAL_COUNTRIES_UK_SPLIT } from "@/constants/map";
import { Colors, Fonts } from "@/constants/theme";
import { useRegionPreferences } from "@/context/RegionPreferencesContext";
import {
  useAccentColor,
  useBackgroundColor,
  useBorderColor,
  useForegroundColor,
  useStateColor,
  useTextColor,
  useTintColor,
} from "@/hooks/use-theme-color";
import { useCountriesData } from "@/queries/useCountries";
import { getFlag4x3 } from "@/utils/getFlag";
import { LegendList } from "@legendapp/list";
import { useRouter } from "expo-router";
import { type TFunction } from "i18next";
import React, { memo, useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";

// ============================================================================
// Theme hook (project convention)
// ============================================================================

const useThemeTokenColors = () => {
  const backgroundPrimary = useBackgroundColor("primary");
  const foregroundPrimary = useForegroundColor("primary");
  const foregroundSecondary = useForegroundColor("secondary");
  const tintPrimary = useAccentColor();
  const tintLight = useTintColor(100);
  const accentSubtle = useStateColor("accentSubtle");
  const textPrimary = useTextColor("primary");
  const textSecondary = useTextColor("secondary");
  const textTertiary = useTextColor("tertiary");
  const borderDefault = useBorderColor("default");
  const borderSubtle = useBorderColor("subtle");

  return {
    backgroundPrimary,
    foregroundPrimary,
    foregroundSecondary,
    tintPrimary,
    tintLight,
    accentSubtle,
    textPrimary,
    textSecondary,
    textTertiary,
    borderDefault,
    borderSubtle,
  };
};

// ============================================================================
// List Header (ring + percent + search — scrolls with the list)
// ============================================================================

const ListHeader = memo(
  ({
    count,
    search,
    setSearch,
    pal,
    t,
    totalCountries,
  }: {
    count: number;
    search: string;
    setSearch: (v: string) => void;
    pal: ReturnType<typeof useThemeTokenColors>;
    t: TFunction;
    totalCountries: number;
  }) => (
    <View
      // entering={FadeInDown.duration(300).springify()}
      style={styles.header}
    >
      <ProgressRing
        count={count}
        trackColor={pal.borderSubtle}
        accentColor={pal.tintPrimary}
        countColor={pal.textPrimary}
        totalColor={pal.textTertiary}
        total={totalCountries}
      />
      <Text style={[styles.percentText, { color: pal.tintPrimary }]}>
        {t("visitedCountries.percentExplored", {
          percent: Math.round((count / totalCountries) * 100),
        })}
      </Text>

      <View style={styles.searchRow}>
        <Search
          search={search}
          setSearch={setSearch}
          placeholder={t("visitedCountries.searchPlaceholder")}
        />
      </View>
    </View>
  ),
);
ListHeader.displayName = "ListHeader";

// ============================================================================
// Country Row
// ============================================================================

function getContinentI18nKey(continent: string): string {
  const map: Record<string, string> = {
    Africa: "continents.africa",
    Antarctica: "continents.antarctica",
    Asia: "continents.asia",
    Europe: "continents.europe",
    "North America": "continents.northAmerica",
    "South America": "continents.southAmerica",
    Oceania: "continents.oceania",
  };
  return map[continent] ?? continent;
}

type CountryItem = {
  iso_a2: string;
  iso_a3: string;
  name: string;
  continent: string | null;
  normalizedCountryKey: string;
};

const CountryRowItem = memo(
  ({
    item,
    onPress,
    pal,
    t,
  }: {
    item: CountryItem;
    onPress: (item: CountryItem) => void;
    pal: ReturnType<typeof useThemeTokenColors>;
    t: TFunction;
  }) => {
    const FlagComponent = getFlag4x3(item.iso_a3);

    return (
      <Pressable
        onPress={() => onPress(item)}
        style={({ pressed }) => [
          styles.countryRow,
          { borderColor: pal.borderSubtle },
          pressed && { backgroundColor: pal.foregroundSecondary },
        ]}
        accessibilityRole="button"
        accessibilityLabel={t("visitedCountries.accessibility.viewMetrics", {
          name: item.name,
        })}
        accessibilityHint={t("visitedCountries.accessibility.viewMetricsHint")}
      >
        {FlagComponent && (
          <View
            style={[
              styles.flagContainer,
              {
                borderColor: pal.borderDefault,
                backgroundColor: pal.foregroundSecondary,
              },
            ]}
          >
            <FlagComponent
              width="100%"
              height="100%"
              preserveAspectRatio="none"
            />
          </View>
        )}
        <Text
          style={[styles.countryName, { color: pal.textPrimary }]}
          numberOfLines={1}
        >
          {item.name}
        </Text>
        {item.continent ? (
          <View
            style={[
              styles.continentPill,
              { backgroundColor: pal.accentSubtle },
            ]}
          >
            <Text
              style={[styles.continentText, { color: pal.tintPrimary }]}
              numberOfLines={1}
            >
              {t(getContinentI18nKey(item.continent) as never)}
            </Text>
          </View>
        ) : null}
        <MI
          name="chevron-right"
          size={hp("2%")}
          lightColor={pal.textTertiary}
          darkColor={pal.textTertiary}
        />
      </Pressable>
    );
  },
);
CountryRowItem.displayName = "CountryRowItem";

// ============================================================================
// Empty / Error States
// ============================================================================

const EmptySearchState = memo(
  ({
    pal,
    t,
  }: {
    pal: ReturnType<typeof useThemeTokenColors>;
    t: TFunction;
  }) => (
    <View style={styles.stateContainer}>
      <MI
        name="search"
        size={hp("5%")}
        lightColor={pal.textTertiary}
        darkColor={pal.textTertiary}
      />
      <Text style={[styles.stateTitle, { color: pal.textSecondary }]}>
        {t("visitedCountries.noMatches")}
      </Text>
      <Text style={[styles.stateSubtitle, { color: pal.textTertiary }]}>
        {t("visitedCountries.noMatchesSubtext")}
      </Text>
    </View>
  ),
);
EmptySearchState.displayName = "EmptySearchState";

const NoCountriesState = memo(
  ({
    pal,
    onExplore,
    t,
  }: {
    pal: ReturnType<typeof useThemeTokenColors>;
    onExplore: () => void;
    t: TFunction;
  }) => (
    <View style={styles.stateContainer}>
      <MI
        name="public"
        size={hp("6%")}
        lightColor={pal.tintPrimary}
        darkColor={pal.tintPrimary}
      />
      <Text style={[styles.stateTitle, { color: pal.textPrimary }]}>
        {t("visitedCountries.startExploring")}
      </Text>
      <Text style={[styles.stateSubtitle, { color: pal.textSecondary }]}>
        {t("visitedCountries.startExploringSubtext")}
      </Text>
      <ThemedButton
        variant="brand"
        onPress={onExplore}
        style={styles.exploreCta}
        accessibilityLabel={t("visitedCountries.accessibility.trackCountry")}
      >
        <MI
          name="add"
          size={hp("2.25%")}
          lightColor={Colors.light.text.inverted}
          darkColor={Colors.dark.text.inverted}
        />
        <Text style={styles.exploreCtaText}>
          {t("visitedCountries.trackCountry")}
        </Text>
      </ThemedButton>
    </View>
  ),
);
NoCountriesState.displayName = "NoCountriesState";

const ErrorState = memo(
  ({
    pal,
    onRetry,
    t,
  }: {
    pal: ReturnType<typeof useThemeTokenColors>;
    onRetry: () => void;
    t: TFunction;
  }) => (
    <View style={styles.stateContainer}>
      <MI
        name="error-outline"
        size={hp("5%")}
        lightColor={pal.textTertiary}
        darkColor={pal.textTertiary}
      />
      <Text style={[styles.stateTitle, { color: pal.textPrimary }]}>
        {t("common.somethingWentWrong")}
      </Text>
      <Text style={[styles.stateSubtitle, { color: pal.textSecondary }]}>
        {t("visitedCountries.couldntLoadCountries")}
      </Text>
      <ThemedButton
        variant="outline"
        onPress={onRetry}
        style={styles.retryBtn}
        accessibilityLabel="Retry loading countries"
      >
        <Text style={[styles.retryBtnText, { color: pal.tintPrimary }]}>
          {t("common.tryAgain")}
        </Text>
      </ThemedButton>
    </View>
  ),
);
ErrorState.displayName = "ErrorState";

// ============================================================================
// Main Component
// ============================================================================

export default function VisitedCountriesList() {
  const pal = useThemeTokenColors();
  const router = useRouter();
  const { t } = useTranslation();
  const { preferences } = useRegionPreferences();
  const totalCountries =
    preferences.ukMode === "split" ? TOTAL_COUNTRIES_UK_SPLIT : TOTAL_COUNTRIES;
  const { uniqueCountries, isLoading, uniquePlacesQuery } = useCountriesData();

  const [countrySearch, setCountrySearch] = useState("");

  const sortedCountries = useMemo(
    () => [...uniqueCountries].sort((a, b) => a.name.localeCompare(b.name)),
    [uniqueCountries],
  );

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return sortedCountries;
    return sortedCountries.filter((c) => c.name.toLowerCase().includes(q));
  }, [sortedCountries, countrySearch]);

  const handleCountryPress = useCallback(
    (item: CountryItem) => {
      router.push({
        pathname: "/(core)/country-metrics",
        params: {
          countryCode: item.iso_a3,
          countryName: item.name,
          continent: item.continent ?? "",
        },
      });
    },
    [router],
  );

  const handleExplore = useCallback(() => {
    router.push("/(core)/track");
  }, [router]);

  // ── Loading ──────────────────────────────────────────────────────────
  if (isLoading) {
    return <LoadingScreen message={t("visitedCountries.loadingCountries")} />;
  }

  // ── Error ────────────────────────────────────────────────────────────
  if (uniquePlacesQuery.isError) {
    return (
      <View style={[styles.screen, { backgroundColor: pal.backgroundPrimary }]}>
        <ErrorState
          pal={pal}
          onRetry={() => uniquePlacesQuery.refetch()}
          t={t}
        />
      </View>
    );
  }

  // ── No countries visited ─────────────────────────────────────────────
  if (uniqueCountries.length === 0) {
    return (
      <View style={[styles.screen, { backgroundColor: pal.backgroundPrimary }]}>
        <NoCountriesState pal={pal} onExplore={handleExplore} t={t} />
      </View>
    );
  }

  // ── Main content ─────────────────────────────────────────────────────
  const isSearchEmpty =
    filteredCountries.length === 0 && countrySearch.trim().length > 0;

  return (
    <ThemedSafeView edges={["bottom"]} style={styles.screen}>
      {/* Fixed header */}
      <ListHeader
        count={uniqueCountries.length}
        search={countrySearch}
        setSearch={setCountrySearch}
        pal={pal}
        t={t}
        totalCountries={totalCountries}
      />

      {/* Scrollable list container */}
      {isSearchEmpty ? (
        <EmptySearchState pal={pal} t={t} />
      ) : (
        <View style={styles.listContainer}>
          <LegendList
            style={styles.list}
            contentContainerStyle={styles.listContent}
            data={filteredCountries}
            keyExtractor={(item) => item.normalizedCountryKey}
            renderItem={({ item }) => (
              <CountryRowItem
                item={item}
                onPress={handleCountryPress}
                pal={pal}
                t={t}
              />
            )}
          />
        </View>
      )}
    </ThemedSafeView>
  );
}

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },

  // Header (fixed at top)
  header: {
    alignItems: "center",
    paddingTop: hp("1.5%"),
    paddingHorizontal: wp("4%"),
    paddingBottom: hp("1%"),
  },
  percentText: {
    fontSize: hp("1.4%"),
    fontFamily: Fonts.bold,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginTop: hp("0.4%"),
    marginBottom: hp("1.5%"),
  },
  searchRow: {
    width: "100%",
  },
  // List
  listContainer: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: wp("4%"),
    paddingBottom: hp("4%"),
  },

  // Country row
  countryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("4%"),
    paddingVertical: hp("1.4%"),
    paddingHorizontal: wp("1%"),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderRadius: hp("0.5%"),
  },
  flagContainer: {
    width: wp("11%"),
    aspectRatio: 4.5 / 3,
    borderRadius: 4,
    overflow: "hidden",
    flexShrink: 0,
    borderWidth: 1,
  },
  countryName: {
    fontSize: hp("1.8%"),
    fontFamily: Fonts.semiBold,
    fontWeight: "600",
    flex: 1,
  },
  continentPill: {
    paddingHorizontal: wp("2.5%"),
    paddingVertical: hp("0.3%"),
    borderRadius: hp("1%"),
  },
  continentText: {
    fontSize: hp("1.2%"),
    fontFamily: Fonts.semiBold,
    fontWeight: "600",
  },

  // State screens
  stateContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: wp("10%"),
    gap: hp("1%"),
  },
  stateTitle: {
    fontSize: hp("2.2%"),
    fontFamily: Fonts.bold,
    fontWeight: "700",
    textAlign: "center",
    marginTop: hp("1%"),
  },
  stateSubtitle: {
    fontSize: hp("1.6%"),
    fontFamily: Fonts.regular,
    textAlign: "center",
    lineHeight: hp("2.2%"),
  },

  // CTA / Retry buttons
  exploreCta: {
    marginTop: hp("1.5%"),
    width: wp("50%"),
  },
  exploreCtaText: {
    fontSize: hp("1.7%"),
    fontFamily: Fonts.bold,
    fontWeight: "700",
    color: Colors.light.text.inverted,
  },
  retryBtn: {
    marginTop: hp("1.5%"),
    width: wp("40%"),
  },
  retryBtnText: {
    fontSize: hp("1.7%"),
    fontFamily: Fonts.semiBold,
    fontWeight: "600",
  },
});
