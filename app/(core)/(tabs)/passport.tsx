import { ThemedButton } from "@/components/button";
import { LoadingScreen } from "@/components/loading-screen";
import PassportMap, {
  type PassportMapCountryInput,
} from "@/components/PassportMap";
import { ThemedSurface } from "@/components/themed-surface";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import { Fonts } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useCountryMetrics } from "@/hooks/use-metrics";
import {
  useAccentColor,
  useBackgroundColor,
  useBorderColor,
  useForegroundColor,
  useTextColor,
  useThemeColors,
} from "@/hooks/use-theme-color";
import { useToast } from "@/hooks/use-toast";
import { getFlag4x3 } from "@/utils/getFlag";
import { useRouter } from "expo-router";
import React, { memo, useCallback, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";

// ============================================================================
// Types
// ============================================================================

interface CountriesCardProps {
  uniqueCountries: {
    iso_a2: string;
    iso_a3: string;
    name: string;
    normalizedCountryKey: string;
  }[];
  isDark: boolean;
}

interface TripsCardProps {
  isDark: boolean;
  totalTrips: number;
  totalCountries: number;
  totalCities: number;
  percentageOfWorld: number;
  totalContinents: number;
  totalDuration: number;
}

const useThemeTokenColors = (_isDark?: boolean) => {
  const backgroundPrimary = useBackgroundColor("primary");
  const foregroundPrimary = useForegroundColor("primary");
  const foregroundSecondary = useForegroundColor("secondary");
  const tintPrimary = useAccentColor();
  const textPrimary = useTextColor("primary");
  const textSecondary = useTextColor("secondary");
  const borderDefault = useBorderColor("default");
  const borderStrong = useBorderColor("strong");
  const mapColors = useThemeColors().map;

  return {
    backgroundPrimary,
    foregroundPrimary,
    foregroundSecondary,
    tintPrimary,
    textPrimary,
    textSecondary,
    borderDefault,
    mapStrokeVisited: mapColors.stroke.visited,
    borderStrong,
    surface: backgroundPrimary,
    card: foregroundPrimary,
    cardElevated: foregroundSecondary,
    accent: tintPrimary,
    text: textPrimary,
    textMuted: textSecondary,
    border: borderDefault,
    mapVisited: mapColors.stroke.visited,
    mapDefault: borderStrong,
  };
};

// ============================================================================
// Reusable Components
// ============================================================================

/** Geometric accent line */
const AccentLine = memo(
  ({
    isDark,
    width = "100%",
  }: {
    isDark: boolean;
    width?: string | number;
  }) => {
    const pal = useThemeTokenColors(isDark);
    return (
      <View
        style={[
          styles.accentLine,
          {
            backgroundColor: pal.accent,
            width: width as any,
          },
        ]}
      />
    );
  },
);
AccentLine.displayName = "AccentLine";

/** Section heading with accent underline */
const SectionHeading = memo(
  ({ title, isDark }: { title: string; isDark: boolean }) => {
    const pal = useThemeTokenColors(isDark);
    return (
      <View style={styles.sectionHeading}>
        <Text style={[styles.sectionHeadingText, { color: pal.text }]}>
          {title}
        </Text>
        <AccentLine isDark={isDark} width={wp("12%")} />
      </View>
    );
  },
);
SectionHeading.displayName = "SectionHeading";

/** Stat block — a single metric in a bordered frame */
const StatBlock = memo(
  ({
    label,
    value,
    suffix,
    suffixColor,
    isDark,
    size = "normal",
  }: {
    label: string;
    value: string | number;
    suffix?: string;
    suffixColor?: string;
    isDark: boolean;
    size?: "normal" | "large";
  }) => {
    const pal = useThemeTokenColors(isDark);
    return (
      <ThemedSurface
        radius="lg"
        surfaceColors={{ light: pal.card, dark: pal.card }}
        borderColors={{ light: pal.border, dark: pal.border }}
        style={styles.statBlock}
      >
        <Text style={[styles.statLabel, { color: pal.textMuted }]}>
          {label}
        </Text>
        <View style={styles.statValueRow}>
          <Text
            style={[
              size === "large" ? styles.statValueLarge : styles.statValue,
              { color: pal.text },
            ]}
          >
            {value}
          </Text>
          {suffix && (
            <Text
              style={[styles.statSuffix, { color: suffixColor ?? pal.text }]}
            >
              {suffix}
            </Text>
          )}
        </View>
      </ThemedSurface>
    );
  },
);
StatBlock.displayName = "StatBlock";

/** Country row — numbered, with flag and elegant styling */
const CountryRow = memo(
  ({
    country,
    index,
    isDark,
  }: {
    country: {
      iso_a2: string;
      iso_a3: string;
      name: string;
      normalizedCountryKey: string;
    };
    index: number;
    isDark: boolean;
  }) => {
    const pal = useThemeTokenColors(isDark);
    const FlagComponent = getFlag4x3(country.iso_a3);

    return (
      <View style={[styles.countryRow, { borderColor: pal.border }]}>
        <Text style={[styles.countryRank, { color: pal.accent }]}>
          {String(index + 1).padStart(2, "0")}
        </Text>
        {FlagComponent && (
          <View
            style={[
              styles.flagContainer,
              { borderColor: pal.border, backgroundColor: pal.cardElevated },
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
          style={[styles.countryName, { color: pal.text }]}
          numberOfLines={1}
        >
          {country.name}
        </Text>
      </View>
    );
  },
);
CountryRow.displayName = "CountryRow";

// ============================================================================
// Hero Card — Map with overlaid statistics
// ============================================================================

const HeroCard = memo(
  ({
    totalTrips,
    totalCountries,
    totalDays,
    percentageOfWorld,
    visitedCountries,
    isDark,
  }: {
    totalTrips: number;
    totalCountries: number;
    totalDays: number;
    percentageOfWorld: number;
    visitedCountries: PassportMapCountryInput[];
    isDark: boolean;
  }) => {
    const { t } = useTranslation();
    const pal = useThemeTokenColors(isDark);
    return (
      <View style={styles.heroCard}>
        {/* Standalone map */}
        <View style={styles.heroMapWrapper}>
          <PassportMap
            visitedCountries={visitedCountries}
            visitedColors={{
              light: pal.mapVisited,
              dark: pal.mapVisited,
            }}
            defaultColors={{
              light: pal.mapDefault,
              dark: pal.mapDefault,
            }}
            containerStyle={{ marginTop: 0 }}
            mapHeight={hp("34%")}
            preserveAspectRatio="xMidYMid meet"
          />
        </View>

        {/* Stats card */}
        <ThemedSurface
          radius="xxl"
          surfaceColors={{ light: pal.card, dark: pal.card }}
          borderColors={{ light: pal.border, dark: pal.border }}
          style={styles.heroContent}
        >
          <Text style={[styles.heroLabel, { color: pal.accent }]}>
            {t("passport.yourPassport")}
          </Text>
          <View style={styles.heroStatsRow}>
            <View style={styles.heroStatPrimary}>
              <Text style={[styles.heroStatBigNum, { color: pal.text }]}>
                {totalTrips}
              </Text>
              <Text style={[styles.heroStatBigLabel, { color: pal.textMuted }]}>
                {t("passport.trips")}
              </Text>
            </View>
            <View
              style={[styles.heroStatDivider, { backgroundColor: pal.border }]}
            />
            <View style={styles.heroStatPrimary}>
              <Text style={[styles.heroStatBigNum, { color: pal.text }]}>
                {totalCountries}
              </Text>
              <Text style={[styles.heroStatBigLabel, { color: pal.textMuted }]}>
                {t("passport.countries")}
              </Text>
            </View>
            <View
              style={[styles.heroStatDivider, { backgroundColor: pal.border }]}
            />
            <View style={styles.heroStatPrimary}>
              <Text style={[styles.heroStatBigNum, { color: pal.text }]}>
                {totalDays}
              </Text>
              <Text style={[styles.heroStatBigLabel, { color: pal.textMuted }]}>
                {t("passport.days")}
              </Text>
            </View>
          </View>
          <Text style={[styles.heroBadge, { color: pal.accent }]}>
            {percentageOfWorld}
            {t("passport.percentExplored")}
          </Text>
        </ThemedSurface>
      </View>
    );
  },
);
HeroCard.displayName = "HeroCard";

// ============================================================================
// Stat Grid — 2x2 bordered metrics
// ============================================================================

const StatGrid = memo(
  ({
    totalCities,
    totalContinents,
    percentageOfWorld,
    isDark,
  }: {
    totalCities: number;
    totalContinents: number;
    percentageOfWorld: number;
    isDark: boolean;
  }) => {
    const { t } = useTranslation();
    return (
      <View style={styles.statGrid}>
        <StatBlock
          label={t("passport.citiesStat")}
          value={totalCities}
          isDark={isDark}
          size="large"
        />
        <StatBlock
          label={t("passport.continentsStat")}
          value={totalContinents}
          isDark={isDark}
          size="large"
        />
        <StatBlock
          label={t("passport.ofTheWorld")}
          value={percentageOfWorld}
          suffix="%"
          isDark={isDark}
          size="large"
        />
      </View>
    );
  },
);
StatGrid.displayName = "StatGrid";

// ============================================================================
// Countries Card
// ============================================================================

const CountriesCard = memo(
  ({ uniqueCountries, isDark }: CountriesCardProps) => {
    const router = useRouter();
    const { t } = useTranslation();
    const pal = useThemeTokenColors(isDark);
    const countryCount = uniqueCountries.length;
    const displayCountries = uniqueCountries.slice(0, 5);
    const remainingCount = countryCount - 5;

    return (
      <View>
        <View style={styles.cardHeaderRow}>
          <SectionHeading
            title={t("passport.countriesAndTerritories")}
            isDark={isDark}
          />
          <View style={styles.cardHeaderMeta}>
            <Text style={[styles.cardHeaderCount, { color: pal.text }]}>
              {countryCount}
            </Text>
            <Text
              style={[styles.cardHeaderCountLabel, { color: pal.textMuted }]}
            >
              {t("passport.visited")}
            </Text>
          </View>
        </View>

        <ThemedSurface
          radius="xxl"
          surfaceColors={{ light: pal.card, dark: pal.card }}
          borderColors={{ light: pal.border, dark: pal.border }}
          style={styles.countriesCard}
        >
          {countryCount === 0 ? (
            <Text style={[styles.emptyText, { color: pal.textMuted }]}>
              {t("passport.noCountriesYet")}
            </Text>
          ) : (
            <>
              {displayCountries.map((country, index) => (
                <CountryRow
                  key={country.normalizedCountryKey}
                  country={country}
                  index={index}
                  isDark={isDark}
                />
              ))}
              {remainingCount > 0 && (
                <Text style={[styles.remainingText, { color: pal.textMuted }]}>
                  {t("passport.andMore", { count: remainingCount })}
                </Text>
              )}
            </>
          )}

          {/* Footer link */}
          <ThemedButton
            variant="unstyled"
            style={styles.cardFooterLink}
            onPress={() => router.navigate("/visited-countries-list")}
            accessibilityRole="button"
            accessibilityLabel={t("passport.accessibility.viewCountries")}
            accessibilityHint={t("passport.accessibility.viewCountriesHint")}
            testID="passport-view-countries-button"
          >
            <Text
              style={[
                styles.cardFooterLinkText,
                { color: pal.accent, marginTop: hp(0.25) },
              ]}
            >
              {t("passport.viewFullList")}
            </Text>
            <MI
              name="chevron-right"
              size={hp("1.6%")}
              lightColor={pal.accent}
              darkColor={pal.accent}
            />
          </ThemedButton>
        </ThemedSurface>
      </View>
    );
  },
);
CountriesCard.displayName = "CountriesCard";

// ============================================================================
// Trips Card
// ============================================================================

const TripsCard = memo(
  ({
    isDark,
    totalTrips,
    totalCountries,
    totalCities,
    percentageOfWorld,
    totalContinents,
    totalDuration,
  }: TripsCardProps) => {
    const router = useRouter();
    const { t } = useTranslation();
    const pal = useThemeTokenColors(isDark);

    return (
      <View>
        <SectionHeading title={t("passport.tripsOverview")} isDark={isDark} />

        <ThemedSurface
          radius="xxl"
          surfaceColors={{ light: pal.card, dark: pal.card }}
          borderColors={{ light: pal.border, dark: pal.border }}
          style={styles.tripsCard}
        >
          {/* Primary stats row */}
          <View style={styles.tripsMainRow}>
            <View style={styles.tripsMainStat}>
              <Text style={[styles.tripsMainValue, { color: pal.text }]}>
                {totalTrips}
              </Text>
              <Text style={[styles.tripsMainLabel, { color: pal.textMuted }]}>
                {t("passport.tripsStat")}
              </Text>
            </View>
            <View
              style={[styles.tripsMainDivider, { backgroundColor: pal.border }]}
            />
            <View style={styles.tripsMainStat}>
              <Text style={[styles.tripsMainValue, { color: pal.text }]}>
                {totalDuration}
              </Text>
              <Text style={[styles.tripsMainLabel, { color: pal.textMuted }]}>
                {t("passport.daysStat")}
              </Text>
            </View>
          </View>

          {/* Secondary stats */}
          <View
            style={[styles.tripsSecondaryRow, { borderTopColor: pal.border }]}
          >
            <View style={styles.tripsSecondaryStat}>
              <Text style={[styles.tripsSecondaryValue, { color: pal.text }]}>
                {totalCountries}
              </Text>
              <Text
                style={[styles.tripsSecondaryLabel, { color: pal.textMuted }]}
              >
                {t("passport.countriesStat")}
              </Text>
            </View>
            <View style={styles.tripsSecondaryStat}>
              <Text style={[styles.tripsSecondaryValue, { color: pal.text }]}>
                {totalCities}
              </Text>
              <Text
                style={[styles.tripsSecondaryLabel, { color: pal.textMuted }]}
              >
                {t("passport.citiesOverview")}
              </Text>
            </View>
            <View style={styles.tripsSecondaryStat}>
              <Text style={[styles.tripsSecondaryValue, { color: pal.text }]}>
                {totalContinents}
              </Text>
              <Text
                style={[styles.tripsSecondaryLabel, { color: pal.textMuted }]}
              >
                {t("passport.continentsOverview")}
              </Text>
            </View>
          </View>

          {/* Badge */}
          <Text style={[styles.tripsBadge, { color: pal.accent }]}>
            {Math.floor(percentageOfWorld)}
            {t("passport.percentOfWorld")}
          </Text>

          {/* Footer link */}
          <View style={[styles.tripsFooterBorder, { borderColor: pal.border }]}>
            <ThemedButton
              variant="unstyled"
              style={[styles.cardFooterLink, { marginTop: hp("1.75%") }]}
              onPress={() => router.navigate("/trips-metrics")}
              accessibilityRole="button"
              accessibilityLabel={t("passport.accessibility.viewMetrics")}
              accessibilityHint={t("passport.accessibility.viewMetricsHint")}
              testID="passport-view-trip-metrics-button"
            >
              <Text style={[styles.cardFooterLinkText, { color: pal.accent }]}>
                {t("passport.viewDetailedMetrics")}
              </Text>
              <MI
                name="chevron-right"
                size={hp("1.6%")}
                lightColor={pal.accent}
                darkColor={pal.accent}
              />
            </ThemedButton>
          </View>
        </ThemedSurface>
      </View>
    );
  },
);
TripsCard.displayName = "TripsCard";

// ============================================================================
// Main Passport Screen
// ============================================================================

const Passport = () => {
  const isDark = useColorScheme() === "dark";
  const pal = useThemeTokenColors(isDark);
  const { t } = useTranslation();
  const { showError } = useToast();
  const {
    uniqueFilteredCountries,
    totalTrips,
    totalCountries,
    totalCities,
    totalContinents,
    percentageOfWorld,
    totalDays,
    isLoading,
    error,
    refetch,
  } = useCountryMetrics();

  useEffect(() => {
    if (error) {
      showError(t("passport.failedLoad"));
    }
  }, [error, showError, t]);

  const handleRetry = useCallback(async () => {
    try {
      await refetch();
    } catch {
      showError(t("passport.failedReload"));
    }
  }, [refetch, showError, t]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (error) {
    return (
      <View
        style={[
          styles.screen,
          styles.errorContainer,
          { backgroundColor: pal.surface },
        ]}
      >
        <MI
          name="warning"
          size={hp("5%")}
          lightColor={pal.textMuted}
          darkColor={pal.textMuted}
        />
        <Text style={[styles.errorTitle, { color: pal.text }]}>
          {t("passport.failedLoadTitle")}
        </Text>
        <Text style={[styles.errorSubtitle, { color: pal.textMuted }]}>
          {t("passport.failedLoadSubtitle")}
        </Text>
        <ThemedButton
          variant="outline"
          onPress={() => void handleRetry()}
          style={styles.errorRetryButton}
          accessibilityLabel={t("passport.accessibility.retryLoading")}
        >
          <Text style={[styles.errorRetryText, { color: pal.accent }]}>
            {t("common.tryAgain")}
          </Text>
        </ThemedButton>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: pal.surface }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero — Map + headline stats */}
        <HeroCard
          totalTrips={totalTrips}
          totalCountries={totalCountries}
          totalDays={totalDays}
          percentageOfWorld={percentageOfWorld}
          visitedCountries={uniqueFilteredCountries}
          isDark={isDark}
        />

        {/* Stat Grid */}
        <StatGrid
          totalCities={totalCities}
          totalContinents={totalContinents}
          percentageOfWorld={percentageOfWorld}
          isDark={isDark}
        />

        {/* Countries Section */}
        <CountriesCard
          uniqueCountries={uniqueFilteredCountries}
          isDark={isDark}
        />

        {/* Trips Section */}
        <TripsCard
          isDark={isDark}
          totalTrips={totalTrips}
          totalCountries={totalCountries}
          totalCities={totalCities}
          percentageOfWorld={percentageOfWorld}
          totalContinents={totalContinents}
          totalDuration={totalDays}
        />
      </ScrollView>
    </View>
  );
};

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  // Screen
  screen: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: wp("4%"),
    paddingTop: hp("0.5%"),
    paddingBottom: wp("4%"),
    gap: hp("2.5%"),
  },

  // Accent line
  accentLine: {
    height: 2,
    borderRadius: 1,
    marginTop: hp("0.6%"),
  },

  // Section heading
  sectionHeading: {
    marginBottom: hp("1.5%"),
  },
  sectionHeadingText: {
    fontSize: hp("2.4%"),
    fontFamily: Fonts.extraBold,
    fontWeight: "800",
    letterSpacing: -0.3,
  },

  // Stat block
  statBlock: {
    flex: 1,
    paddingVertical: hp("1.5%"),
    paddingHorizontal: wp("3%"),
  },
  statLabel: {
    fontSize: hp("1%"),
    fontFamily: Fonts.semiBold,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: hp("0.3%"),
  },
  statValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: wp("1%"),
  },
  statValue: {
    fontSize: hp("2.2%"),
    fontFamily: Fonts.bold,
    fontWeight: "700",
  },
  statValueLarge: {
    fontSize: hp("3%"),
    fontFamily: Fonts.extraBold,
    fontWeight: "800",
  },
  statSuffix: {
    fontSize: hp("1.4%"),
    fontFamily: Fonts.semiBold,
  },

  // Stat grid
  statGrid: {
    gap: hp("1%"),
    flexDirection: "row",
  },

  // Hero card
  heroCard: {
    marginTop: hp("0.5%"),
  },
  heroMapWrapper: {
    marginBottom: hp("0.8%"),
  },
  heroContent: {
    paddingHorizontal: wp("5%"),
    paddingTop: hp("1.6%"),
    paddingBottom: hp("2.5%"),
  },
  heroLabel: {
    fontSize: hp("1.3%"),
    fontFamily: Fonts.bold,
    letterSpacing: 3,
    textTransform: "uppercase",
    marginBottom: hp("1.5%"),
  },
  heroStatsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroStatPrimary: {
    flex: 1,
    alignItems: "center",
  },
  heroStatBigNum: {
    fontSize: hp("4%"),
    fontFamily: Fonts.extraBold,
    fontWeight: "800",
  },
  heroStatBigLabel: {
    fontSize: hp("1.2%"),
    fontFamily: Fonts.regular,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginTop: hp("0.2%"),
  },
  heroStatDivider: {
    width: 1,
    height: hp("4%"),
    marginHorizontal: wp("2%"),
  },
  heroBadge: {
    fontSize: hp("1.3%"),
    fontFamily: Fonts.semiBold,
    textAlign: "center",
    letterSpacing: 0.5,
    marginTop: hp("1.2%"),
  },

  // Countries card
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  cardHeaderMeta: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: wp("1.5%"),
    marginBottom: hp("1.5%"),
  },
  cardHeaderCount: {
    fontSize: hp("2.5%"),
    fontFamily: Fonts.extraBold,
    fontWeight: "800",
  },
  cardHeaderCountLabel: {
    fontSize: hp("1.2%"),
    fontFamily: Fonts.regular,
  },
  countriesCard: {
    width: "100%",
    paddingVertical: hp("1.5%"),
    paddingHorizontal: wp("4%"),
  },
  countryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("2.5%"),
    paddingVertical: hp("1%"),
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  countryRank: {
    fontSize: hp("1.6%"),
    fontFamily: Fonts.extraBold,
    fontWeight: "800",
    width: wp("6%"),
  },
  flagContainer: {
    width: wp("9%"),
    aspectRatio: 4.5 / 3,
    borderRadius: 4,
    overflow: "hidden",
    flexShrink: 0,
    borderWidth: 1,
  },
  countryName: {
    fontSize: hp("1.6%"),
    fontFamily: Fonts.semiBold,
    fontWeight: "600",
    flex: 1,
  },
  remainingText: {
    fontSize: hp("1.3%"),
    fontFamily: Fonts.regular,
    fontStyle: "italic",
    marginTop: hp("1%"),
    paddingLeft: wp("8.5%"),
  },
  emptyText: {
    fontSize: hp("1.4%"),
    fontFamily: Fonts.regular,
    textAlign: "center",
    paddingVertical: hp("2%"),
  },

  // Card footer link
  cardFooterLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: hp(".75%"),
  },
  cardFooterLinkText: {
    fontSize: hp("1.25%"),
    fontFamily: Fonts.bold,
    fontWeight: "700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },

  // Trips card
  tripsCard: {
    width: "100%",
    paddingVertical: hp("2%"),
    paddingHorizontal: wp("5%"),
  },
  tripsMainRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: hp("2%"),
  },
  tripsMainStat: {
    flex: 1,
    alignItems: "center",
  },
  tripsMainValue: {
    fontSize: hp("4%"),
    fontFamily: Fonts.extraBold,
    fontWeight: "800",
  },
  tripsMainLabel: {
    fontSize: hp("1%"),
    fontFamily: Fonts.semiBold,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginTop: hp("0.2%"),
  },
  tripsMainDivider: {
    width: 1,
    height: hp("4%"),
    marginHorizontal: wp("4%"),
  },
  tripsSecondaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: hp("1.5%"),
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  tripsSecondaryStat: {
    alignItems: "center",
    flex: 1,
  },
  tripsSecondaryValue: {
    fontSize: hp("2.2%"),
    fontFamily: Fonts.bold,
    fontWeight: "700",
  },
  tripsSecondaryLabel: {
    fontSize: hp("1.1%"),
    fontFamily: Fonts.regular,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginTop: hp("0.2%"),
  },
  tripsBadge: {
    fontSize: hp("1.3%"),
    fontFamily: Fonts.semiBold,
    textAlign: "center",
    letterSpacing: 0.5,
    marginTop: hp("0.5%"),
  },
  tripsFooterBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: hp("1.5%"),
  },

  // Error state
  errorContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: wp("8%"),
  },
  errorTitle: {
    fontSize: hp("2.2%"),
    fontFamily: Fonts.semiBold,
    fontWeight: "600",
    marginTop: hp("1.5%"),
  },
  errorSubtitle: {
    fontSize: hp("1.6%"),
    fontFamily: Fonts.regular,
    marginTop: hp("0.5%"),
    textAlign: "center",
  },
  errorRetryButton: {
    marginTop: hp("2.5%"),
    paddingHorizontal: wp("8%"),
    paddingVertical: hp("1.2%"),
  },
  errorRetryText: {
    fontSize: hp("1.6%"),
    fontFamily: Fonts.semiBold,
    fontWeight: "600",
  },
});

export default Passport;
