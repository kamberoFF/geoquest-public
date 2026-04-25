// ============================================================================
// COUNTRY METRICS SCREEN
// ============================================================================
//
// PURPOSE:
// Displays per-country exploration stats: flag/name header, cities progress
// card with trips/days summary, and a list of visited cities.
//
// NAVIGATION:
// - From track/[countryName] stats icon button
// - From map bottom sheet "Metrics" button
//
// PARAMS (via useLocalSearchParams):
//   countryCode  - ISO2 country code (e.g. "FR")
//   countryName  - Full country name (e.g. "France")
//   continent    - Continent name (e.g. "Europe")
//
// ============================================================================

import { ThemedButton } from "@/components/button";
import { LoadingScreen } from "@/components/loading-screen";
import { ThemedSurface } from "@/components/themed-surface";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import { Colors, Fonts } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useCountryStats, type VisitedCity } from "@/hooks/use-country-stats";
import {
    useAccentColor,
    useBackgroundColor,
    useBorderColor,
    useForegroundColor,
    useInfoColor,
    useTextColor,
    useTintColor,
} from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { getFlag4x3 } from "@/utils/getFlag";
import { isUkConstituentIso3 } from "@/utils/uk-normalization";
import { LegendList } from "@legendapp/list";
import { useLocalSearchParams } from "expo-router";
import { type TFunction } from "i18next";
import React, { memo, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import {
    heightPercentageToDP as hp,
    widthPercentageToDP as wp,
} from "react-native-responsive-screen";

// ============================================================================
// Theme tokens (follows project convention)
// ============================================================================

const useThemeTokenColors = () => {
  const backgroundPrimary = useBackgroundColor("primary");
  const backgroundSecondary = useBackgroundColor("secondary");
  const foregroundPrimary = useForegroundColor("primary");
  const foregroundSecondary = useForegroundColor("secondary");
  const tintPrimary = useAccentColor();
  const tintLight = useTintColor(100);
  const textPrimary = useTextColor("primary");
  const textSecondary = useTextColor("secondary");
  const textTertiary = useTextColor("tertiary");
  const borderDefault = useBorderColor("default");
  const borderSubtle = useBorderColor("subtle");
  const infoSuccess = useInfoColor("success");
  const infoWarning = useInfoColor("warning");
  const infoError = useInfoColor("error");

  return {
    backgroundPrimary,
    backgroundSecondary,
    foregroundPrimary,
    foregroundSecondary,
    tintPrimary,
    tintLight,
    textPrimary,
    textSecondary,
    textTertiary,
    borderDefault,
    borderSubtle,
    infoSuccess,
    infoWarning,
    infoError,
  };
};

// ============================================================================
// Sub-components
// ============================================================================

/** Progress bar — filled portion has tint color, track uses borderSubtle */
const ProgressBar = memo(
  ({
    progress,
    pal,
  }: {
    progress: number;
    pal: ReturnType<typeof useThemeTokenColors>;
  }) => {
    const clampedProgress = Math.min(Math.max(progress, 0), 1);

    return (
      <View
        style={[styles.progressTrack, { backgroundColor: pal.borderSubtle }]}
      >
        <View
          style={[
            styles.progressFill,
            {
              backgroundColor: pal.tintPrimary,
              width: `${clampedProgress * 100}%`,
            },
          ]}
        />
      </View>
    );
  },
);
ProgressBar.displayName = "ProgressBar";

/** Exploration card — main stat card showing cities progress + trip summary */
const ExplorationCard = memo(
  ({
    visitedCount,
    totalCount,
    tripsCount,
    totalDays,
    isVisited,
    pal,
    t,
  }: {
    visitedCount: number;
    totalCount: number;
    tripsCount: number;
    totalDays: number;
    isVisited: boolean;
    pal: ReturnType<typeof useThemeTokenColors>;
    t: TFunction;
  }) => {
    const tokens = useUiTokens();
    const progress = totalCount > 0 ? visitedCount / totalCount : 0;
    const percentage = Math.round(progress * 100);

    return (
      <ThemedSurface
        borderColors={{ light: pal.borderDefault, dark: pal.borderDefault }}
        style={[styles.explorationCard, { borderRadius: tokens.radius.xxl }]}
        radius="xxl"
      >
        {/* Top row: percentage + label */}
        <View style={styles.explorationCardHeader}>
          <View style={styles.explorationPercentageWrap}>
            <Text
              style={[styles.explorationPercentage, { color: pal.tintPrimary }]}
            >
              {percentage}
              <Text style={styles.explorationPercentSign}>%</Text>
            </Text>
          </View>
          <View style={styles.explorationLabelWrap}>
            <Text style={[styles.explorationLabel, { color: pal.textPrimary }]}>
              {t("countryMetrics.explored")}
            </Text>
            <Text
              style={[styles.explorationSublabel, { color: pal.textSecondary }]}
            >
              {visitedCount} of {totalCount.toLocaleString()} cities
            </Text>
          </View>

          {/* Status badge */}
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: isVisited ? pal.infoSuccess : pal.infoWarning,
                borderRadius: tokens.radius.round,
              },
            ]}
          >
            <MI
              name={isVisited ? "check" : "outlined-flag"}
              size={hp("2.25%")}
              lightColor={Colors.light.text.inverted}
              darkColor={Colors.dark.text.primary}
            />
          </View>
        </View>

        {/* Progress bar */}
        <ProgressBar progress={progress} pal={pal} />

        {/* Divider */}
        <View
          style={[styles.cardDivider, { backgroundColor: pal.borderSubtle }]}
        />

        {/* Bottom row: trip stats */}
        <View style={styles.tripStatsRow}>
          <View style={styles.tripStat}>
            <MI
              name="flight-takeoff"
              size={hp("2%")}
              lightColor={pal.tintPrimary}
              darkColor={pal.tintPrimary}
            />
            <Text style={[styles.tripStatValue, { color: pal.textPrimary }]}>
              {tripsCount}
            </Text>
            <Text style={[styles.tripStatLabel, { color: pal.textSecondary }]}>
              {t("countryMetrics.trip", { count: tripsCount })}
            </Text>
          </View>

          <View
            style={[
              styles.tripStatDivider,
              { backgroundColor: pal.borderSubtle },
            ]}
          />

          <View style={styles.tripStat}>
            <MI
              name="calendar-today"
              size={hp("2%")}
              lightColor={pal.tintPrimary}
              darkColor={pal.tintPrimary}
            />
            <Text style={[styles.tripStatValue, { color: pal.textPrimary }]}>
              {totalDays}
            </Text>
            <Text style={[styles.tripStatLabel, { color: pal.textSecondary }]}>
              {t("countryMetrics.day", { count: totalDays })}
            </Text>
          </View>
        </View>
      </ThemedSurface>
    );
  },
);
ExplorationCard.displayName = "ExplorationCard";

/** City row — read-only display of a visited city */
const CityRow = memo(
  ({
    city,
    index,
    pal,
  }: {
    city: VisitedCity;
    index: number;
    pal: ReturnType<typeof useThemeTokenColors>;
  }) => {
    const tokens = useUiTokens();
    const CityFlagComponent =
      city.iso_a3 && isUkConstituentIso3(city.iso_a3)
        ? getFlag4x3(city.iso_a3)
        : null;

    return (
      <View style={[styles.cityRow, { borderBottomColor: pal.borderSubtle }]}>
        <View
          style={[
            styles.cityIndex,
            {
              backgroundColor: pal.foregroundSecondary,
              borderRadius: tokens.radius.round,
            },
          ]}
        >
          <Text style={[styles.cityIndexText, { color: pal.textSecondary }]}>
            {index + 1}
          </Text>
        </View>

        <MI
          name="location-city"
          size={hp("2.25%")}
          lightColor={pal.tintPrimary}
          darkColor={pal.tintPrimary}
        />

        {CityFlagComponent && (
          <View style={styles.cityFlag}>
            <CityFlagComponent width="100%" height="100%" preserveAspectRatio="none" />
          </View>
        )}

        <View style={styles.cityTextGroup}>
          <Text
            style={[styles.cityName, { color: pal.textPrimary }]}
            numberOfLines={1}
          >
            {city.city}
          </Text>
          {city.admin && (
            <Text
              style={[styles.cityAdmin, { color: pal.textSecondary }]}
              numberOfLines={1}
            >
              {city.admin}
            </Text>
          )}
        </View>

        <View
          style={{
            width: hp("2.75%"),
            height: hp("2.75%"),
            backgroundColor: pal.infoSuccess,
            borderRadius: tokens.radius.round,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <MI
            name="check"
            size={hp("2%")}
            lightColor={Colors.light.text.inverted}
            darkColor={Colors.dark.text.primary}
          />
        </View>
      </View>
    );
  },
);
CityRow.displayName = "CityRow";

/** Empty state displayed when no cities have been visited */
const EmptyState = memo(
  ({
    pal,
    t,
  }: {
    pal: ReturnType<typeof useThemeTokenColors>;
    t: TFunction;
  }) => (
    <View style={styles.emptyContainer}>
      <MI
        name="explore"
        size={hp("6%")}
        lightColor={pal.borderDefault}
        darkColor={pal.borderDefault}
      />
      <Text style={[styles.emptyTitle, { color: pal.textPrimary }]}>
        {t("countryMetrics.noCitiesYet")}
      </Text>
      <Text style={[styles.emptySubtitle, { color: pal.textSecondary }]}>
        {t("countryMetrics.noCitiesSubtext")}
      </Text>
    </View>
  ),
);
EmptyState.displayName = "EmptyState";

/** Error state */
const ErrorState = memo(
  ({
    message,
    pal,
    onRetry,
    t,
  }: {
    message: string;
    pal: ReturnType<typeof useThemeTokenColors>;
    onRetry?: () => void;
    t: TFunction;
  }) => (
    <View style={styles.emptyContainer}>
      <MI
        name="error-outline"
        size={hp("6%")}
        lightColor={pal.infoError}
        darkColor={pal.infoError}
      />
      <Text style={[styles.emptyTitle, { color: pal.infoError }]}>
        {t("common.somethingWentWrong")}
      </Text>
      <Text style={[styles.emptySubtitle, { color: pal.textSecondary }]}>
        {message}
      </Text>
      {onRetry && (
        <ThemedButton
          variant="outline"
          onPress={onRetry}
          style={styles.retryButton}
          accessibilityLabel={t("countryMetrics.accessibility.retryLoading")}
        >
          <Text style={[styles.retryText, { color: pal.tintPrimary }]}>
            {t("common.tryAgain")}
          </Text>
        </ThemedButton>
      )}
    </View>
  ),
);
ErrorState.displayName = "ErrorState";

// ============================================================================
// Main Screen
// ============================================================================

function toContKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\s+(.)/g, (_, c: string) => c.toUpperCase());
}

export default function CountryMetricsScreen() {
  const tokens = useUiTokens();
  const isDark = useColorScheme() === "dark";
  const pal = useThemeTokenColors();
  const { t } = useTranslation();

  const params = useLocalSearchParams<{
    countryCode: string;
    countryName: string;
    continent: string;
  }>();

  const countryCode = params.countryCode ?? "";
  const countryName = params.countryName ?? "";
  const continent = params.continent ?? "";

  const stats = useCountryStats(countryCode, countryName);

  const FlagComponent = useMemo(
    () => (countryCode ? getFlag4x3(countryCode) : null),
    [countryCode],
  );

  const cityKeyExtractor = (city: VisitedCity, index: number) =>
    `${city.city}-${city.admin ?? "unknown"}-${city.iso_a3 ?? "none"}-${index}`;

  // Loading state
  if (stats.isLoading) {
    return (
      <ThemedView>
        <LoadingScreen message={t("countryMetrics.loadingStats")} />
      </ThemedView>
    );
  }

  // Error state
  if (stats.error) {
    return (
      <ThemedView>
        <ErrorState
          message={stats.error.message}
          pal={pal}
          onRetry={stats.refetch}
          t={t}
        />
      </ThemedView>
    );
  }

  return (
    <ThemedView>
      {/* ---- Hero header: flag + country name + continent ---- */}
      <View style={styles.heroSection}>
        {/* Flag */}
        <ThemedSurface
          radius="lg"
          surfaceColors={{
            light: pal.foregroundPrimary,
            dark: pal.foregroundPrimary,
          }}
          borderColors={{ light: pal.borderDefault, dark: pal.borderDefault }}
          style={[
            styles.heroFlagWrap,
            {
              borderRadius: tokens.radius.lg,
              shadowColor: pal.textPrimary,
            },
          ]}
        >
          {FlagComponent && (
            <FlagComponent
              width={wp("24%")}
              height={wp("16%")}
              preserveAspectRatio="none"
            />
          )}
        </ThemedSurface>

        {/* Country name */}
        <Text
          style={[styles.heroCountryName, { color: pal.textPrimary }]}
          numberOfLines={2}
        >
          {countryName}
        </Text>

        {/* Continent pill */}
        {continent ? (
          <ThemedSurface
            radius="pill"
            surfaceColors={{
              light: isDark ? pal.foregroundSecondary : pal.foregroundPrimary,
              dark: isDark ? pal.foregroundSecondary : pal.foregroundPrimary,
            }}
            borderColors={{ light: pal.borderDefault, dark: pal.borderDefault }}
            style={[
              styles.continentPill,
              {
                borderRadius: tokens.radius.pill,
              },
            ]}
          >
            <MI
              name="public"
              size={hp("2%")}
              lightColor={pal.tintPrimary}
              darkColor={pal.tintPrimary}
            />
            <Text style={[styles.continentText, { color: pal.tintPrimary }]}>
              {t(`continents.${toContKey(continent)}`, {
                defaultValue: continent,
              })}
            </Text>
          </ThemedSurface>
        ) : null}
      </View>

      {/* Accent divider */}
      <View
        style={[styles.accentDivider, { backgroundColor: pal.tintPrimary }]}
      />

      {/* ---- Exploration card ---- */}
      <View style={styles.section}>
        <ExplorationCard
          visitedCount={stats.visitedCities.length}
          totalCount={stats.totalCitiesInCountry}
          tripsCount={stats.tripsCount}
          totalDays={stats.totalDays}
          isVisited={stats.isVisited}
          pal={pal}
          t={t}
        />
      </View>

      {/* ---- Visited cities list ---- */}
      <View style={styles.section}>
        {stats.visitedCities.length > 0 ? (
          <ThemedSurface
            surfaceColors={{
              light: pal.foregroundPrimary,
              dark: pal.foregroundPrimary,
            }}
            borderColors={{ light: pal.borderDefault, dark: pal.borderDefault }}
            style={[styles.citiesPanel, { borderRadius: tokens.radius.xxl }]}
            radius="xxl"
          >
            <View style={styles.citiesPanelHeader}>
              <Text style={[styles.sectionTitle, { color: pal.textPrimary }]}>
                {t("countryMetrics.visitedCities")}
              </Text>
              <View
                style={[
                  styles.sectionCountBadge,
                  {
                    backgroundColor: pal.foregroundSecondary,
                    borderColor: pal.borderSubtle,
                  },
                ]}
              >
                <Text
                  style={[styles.sectionCount, { color: pal.textSecondary }]}
                >
                  {stats.visitedCities.length}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.cardDivider,
                { backgroundColor: pal.borderSubtle },
              ]}
            />

            <LegendList
              style={styles.citiesListScroll}
              contentContainerStyle={styles.citiesListContent}
              data={stats.visitedCities}
              keyExtractor={cityKeyExtractor}
              renderItem={({ item, index }) => (
                <CityRow city={item} index={index} pal={pal} />
              )}
              drawDistance={hp("100%")}
              recycleItems
              showsVerticalScrollIndicator
              nestedScrollEnabled
            />
          </ThemedSurface>
        ) : (
          <>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: pal.textPrimary }]}>
                {t("countryMetrics.visitedCities")}
              </Text>
            </View>
            <EmptyState pal={pal} t={t} />
          </>
        )}
      </View>

      {/* Bottom padding */}
      <View style={{ height: hp("4%") }} />
    </ThemedView>
  );
}

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  // ---- Hero section ----
  heroSection: {
    alignItems: "center",
    paddingTop: hp("3%"),
    paddingBottom: hp("2%"),
    paddingHorizontal: wp("6%"),
  },
  heroFlagWrap: {
    overflow: "hidden",
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.125,
    shadowRadius: 8,
  },
  heroCountryName: {
    fontSize: hp("3.2%"),
    fontFamily: Fonts.extraBold,
    marginTop: hp("1.5%"),
    textAlign: "center",
    letterSpacing: -0.3,
  },
  continentPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("1.5%"),
    marginTop: hp("1%"),
    paddingVertical: hp("0.5%"),
    paddingHorizontal: wp("4%"),
  },
  continentText: {
    fontSize: hp("1.75%"),
    fontFamily: Fonts.semiBold,
  },

  // ---- Accent divider ----
  accentDivider: {
    height: 3,
    width: wp("12%"),
    borderRadius: 1.5,
    alignSelf: "center",
    marginBottom: hp("2.5%"),
  },

  // ---- Sections ----
  section: {
    paddingHorizontal: wp("5%"),
    marginBottom: hp("2%"),
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: wp("2%"),
    marginBottom: hp("1.2%"),
  },
  sectionTitle: {
    fontSize: hp("2.2%"),
    fontFamily: Fonts.extraBold,
    letterSpacing: -0.2,
  },
  sectionCount: {
    fontSize: hp("1.5%"),
    fontFamily: Fonts.semiBold,
  },

  // ---- Exploration card ----
  explorationCard: {
    padding: wp("4%"),
  },
  explorationCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: hp("1.5%"),
  },
  explorationPercentageWrap: {
    marginRight: wp("4%"),
  },
  explorationPercentage: {
    fontSize: hp("4.5%"),
    fontFamily: Fonts.black,
  },
  explorationPercentSign: {
    fontSize: hp("2.5%"),
    fontFamily: Fonts.bold,
  },
  explorationLabelWrap: {
    flex: 1,
  },
  explorationLabel: {
    fontSize: hp("2%"),
    fontFamily: Fonts.bold,
  },
  explorationSublabel: {
    fontSize: hp("1.5%"),
    fontFamily: Fonts.regular,
  },
  statusBadge: {
    width: hp("3%"),
    height: hp("3%"),
    alignItems: "center",
    justifyContent: "center",
  },

  // ---- Progress bar ----
  progressTrack: {
    height: hp("1%"),
    borderRadius: hp("0.5%"),
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: hp("0.5%"),
    minWidth: 2,
  },

  // ---- Card divider ----
  cardDivider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: hp("1%"),
  },

  // ---- Trip stats row ----
  tripStatsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  tripStat: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: wp("2%"),
  },
  tripStatValue: {
    fontSize: hp("2.5%"),
    fontFamily: Fonts.extraBold,
  },
  tripStatLabel: {
    fontSize: hp("1.5%"),
    fontFamily: Fonts.regular,
  },
  tripStatDivider: {
    width: 1,
    height: hp("3%"),
  },

  // ---- Cities list ----
  citiesPanel: {
    height: hp("40%"),
    overflow: "hidden",
  },
  citiesPanelHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("2%"),
    paddingHorizontal: wp("4.5%"),
    paddingTop: hp("1.8%"),
    paddingBottom: hp("0.5%"),
  },
  sectionCountBadge: {
    paddingHorizontal: wp("2.2%"),
    paddingVertical: hp("0.3%"),
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  citiesListScroll: {
    flex: 1,
  },
  citiesListContent: {
    paddingBottom: hp("0.8%"),
  },
  citiesList: {
    overflow: "hidden",
  },
  cityRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: wp("4%"),
    paddingVertical: hp("1%"),
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: wp("2.5%"),
  },
  cityIndex: {
    width: hp("3%"),
    height: hp("3%"),
    alignItems: "center",
    justifyContent: "center",
  },
  cityIndexText: {
    fontSize: hp("1.25%"),
    fontFamily: Fonts.bold,
  },
  cityFlag: {
    width: hp("3%"),
    height: hp("2%"),
    borderRadius: 2,
    overflow: "hidden",
  },
  cityTextGroup: {
    flex: 1,
  },
  cityName: {
    fontSize: hp("1.75%"),
    fontFamily: Fonts.semiBold,
  },
  cityAdmin: {
    fontSize: hp("1.25%"),
    fontFamily: Fonts.regular,
  },

  // ---- Empty state ----
  emptyContainer: {
    alignItems: "center",
    paddingVertical: hp("6%"),
    paddingHorizontal: wp("8%"),
    gap: hp("1%"),
  },
  emptyTitle: {
    fontSize: hp("2%"),
    fontFamily: Fonts.bold,
    textAlign: "center",
    marginTop: hp("1%"),
  },
  emptySubtitle: {
    fontSize: hp("1.5%"),
    fontFamily: Fonts.regular,
    textAlign: "center",
    lineHeight: hp("2%"),
  },
  retryButton: {
    marginTop: hp("1.5%"),
    paddingHorizontal: wp("6%"),
    paddingVertical: hp("1%"),
  },
  retryText: {
    fontSize: hp("1.5%"),
    fontFamily: Fonts.semiBold,
    fontWeight: "600",
  },
});
