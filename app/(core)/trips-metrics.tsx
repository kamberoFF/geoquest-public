import { LoadingScreen } from "@/components/loading-screen";
import PassportMap, {
  type PassportMapCountryInput,
} from "@/components/PassportMap";
import { ThemedSafeView } from "@/components/themed-safe-view";
import { ThemedSurface } from "@/components/themed-surface";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import { Fonts } from "@/constants/theme";
import { useCountryMetrics } from "@/hooks/use-metrics";
import {
  useAccentColor,
  useBackgroundColor,
  useBorderColor,
  useForegroundColor,
  useTextColor,
  useThemeColors,
} from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { useTrips } from "@/queries/useTrips";
import { getFlag4x3 } from "@/utils/getFlag";
import React, { memo, useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LineChart } from "react-native-gifted-charts";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";

// ============================================================================
// Trips Metrics
// ============================================================================

type YearTab = "ALL-TIME" | number;
type ChartMode = "Year" | "Month";
type RankingMode = "Duration" | "Visits";

const useThemeTokenColors = () => {
  const mapColors = useThemeColors().map;

  return {
    surface: useBackgroundColor("primary"),
    card: useForegroundColor("primary"),
    cardElevated: useForegroundColor("secondary"),
    accent: useAccentColor(),
    text: useTextColor("primary"),
    textMuted: useTextColor("secondary"),
    border: useBorderColor("default"),
    borderSubtle: useBorderColor("subtle"),
    mapVisited: mapColors.stroke.visited,
    mapDefault: useBorderColor("strong"),
    barTrack: useBorderColor("subtle"),
  };
};

type Scale = {
  minValue: number;
  maxValue: number;
  step: number;
  sections: number; // number of intervals (max/min / step)
  ticks: number[]; // tick positions from min to max inclusive
};

const getNiceChartScale = (
  values: number[],
  opts?: { targetSections?: number; min?: number },
): Scale => {
  const targetSections = opts?.targetSections ?? 4;
  const minValue = opts?.min ?? 0;

  if (!values || values.length === 0) {
    // default fallback
    const step = 1;
    const maxValue = minValue + step * targetSections;
    return {
      minValue,
      maxValue,
      step,
      sections: targetSections,
      ticks: Array.from(
        { length: targetSections + 1 },
        (_, i) => +(minValue + i * step).toFixed(12),
      ),
    };
  }

  const rawMax = Math.max(...values, minValue);

  // if everything is basically zero or identical to min
  if (rawMax <= minValue) {
    const step = 1;
    const maxValue = minValue + step * targetSections;
    return {
      minValue,
      maxValue,
      step,
      sections: targetSections,
      ticks: Array.from(
        { length: targetSections + 1 },
        (_, i) => +(minValue + i * step).toFixed(12),
      ),
    };
  }

  // desired step (raw)
  const rawStep = (rawMax - minValue) / targetSections;

  // build candidate nice steps: multipliers * 10^exp around rawStep
  const multipliers = [1, 2, 5, 10];
  const exp = Math.floor(Math.log10(rawStep));
  const candidatesSet = new Set<number>();
  for (let e = exp - 2; e <= exp + 2; e++) {
    const pow = Math.pow(10, e);
    for (const m of multipliers) candidatesSet.add(m * pow);
  }
  const candidates = Array.from(candidatesSet)
    .filter((s) => s > 0 && isFinite(s))
    .sort((a, b) => a - b);

  // pick candidate that gives sections close to targetSections
  let best = candidates[0];
  let bestScore = Infinity;
  for (const s of candidates) {
    const sections = Math.ceil((rawMax - minValue) / s);
    const score = Math.abs(sections - targetSections) + sections * 0.001; // tie-break smaller sections slightly
    if (score < bestScore) {
      bestScore = score;
      best = s;
    }
  }
  // For count data ensure ticks are always integers
  const step = Math.max(best, 1);

  // compute axis max as multiple of step
  const maxValue = Math.ceil(rawMax / step) * step;
  const sections = Math.round((maxValue - minValue) / step);

  // determine decimals for neat rounding (avoid 0.30000000004)
  const decimalPlaces = Math.max(0, -Math.floor(Math.log10(step)) + 2);
  const round = (v: number) =>
    Math.round(v * Math.pow(10, decimalPlaces)) / Math.pow(10, decimalPlaces);

  // generate ticks and dedupe (floating rounding can create duplicates)
  const ticks: number[] = [];
  for (let i = 0; i <= sections; i++) {
    ticks.push(round(minValue + i * step));
  }
  // remove duplicates and sort
  const uniqueTicks = Array.from(new Set(ticks)).sort((a, b) => a - b);

  return {
    minValue,
    maxValue: round(maxValue),
    step: round(step),
    sections: uniqueTicks.length - 1,
    ticks: uniqueTicks,
  };
};

// ============================================================================
// Utility Sub-components
// ============================================================================

/** Geometric accent line */
const AccentLine = memo(({ width = "100%" }: { width?: string | number }) => {
  const pal = useThemeTokenColors();
  return (
    <View
      style={[
        s.accentLine,
        {
          backgroundColor: pal.accent,
          width: width as any,
        },
      ]}
    />
  );
});
AccentLine.displayName = "AccentLine";

/** Stat block — a single metric in a bordered frame */
const StatBlock = memo(
  ({
    label,
    value,
    suffix,
    size = "normal",
  }: {
    label: string;
    value: string | number;
    suffix?: string;
    size?: "normal" | "large" | "hero";
  }) => {
    const pal = useThemeTokenColors();
    return (
      <ThemedSurface
        style={[
          s.statBlock,
          { borderColor: pal.border, backgroundColor: pal.cardElevated },
        ]}
      >
        <Text style={[s.statLabel, { color: pal.textMuted }]}>{label}</Text>
        <View style={s.statValueRow}>
          <Text
            style={[
              size === "hero"
                ? s.statValueHero
                : size === "large"
                ? s.statValueLarge
                : s.statValue,
              { color: pal.text },
            ]}
          >
            {value}
          </Text>
          {suffix && (
            <Text style={[s.statSuffix, { color: pal.accent }]}>{suffix}</Text>
          )}
        </View>
      </ThemedSurface>
    );
  },
);
StatBlock.displayName = "StatBlock";

/** Section heading with accent underline */
const SectionHeading = memo(({ title }: { title: string }) => {
  const pal = useThemeTokenColors();
  return (
    <View style={s.sectionHeading}>
      <Text style={[s.sectionHeadingText, { color: pal.text }]}>{title}</Text>
      <AccentLine width={wp("12%")} />
    </View>
  );
});
SectionHeading.displayName = "SectionHeading";

/** Underline-style tab selector */
const YearFilterTabs = memo(
  ({
    years,
    activeTab,
    onSelect,
  }: {
    years: YearTab[];
    activeTab: YearTab;
    onSelect: (tab: YearTab) => void;
  }) => {
    const pal = useThemeTokenColors();
    const { t } = useTranslation();
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.tabsContainer}
        style={[s.tabsScroll, { borderBottomColor: pal.border }]}
      >
        {years.map((tab) => {
          const isActive = tab === activeTab;
          return (
            <Pressable
              key={String(tab)}
              onPress={() => onSelect(tab)}
              accessibilityRole="tab"
              accessibilityLabel={
                tab === "ALL-TIME"
                  ? t("tripsMetrics.allTimeLabel")
                  : t("tripsMetrics.metricsForYear", { year: tab })
              }
              accessibilityHint={t("tripsMetrics.filtersHint")}
              accessibilityState={{ selected: isActive }}
              testID={`trips-metrics-year-tab-${String(tab).toLowerCase()}`}
              style={s.tab}
            >
              <Text
                style={[
                  s.tabText,
                  {
                    color: isActive ? pal.accent : pal.textMuted,
                    fontFamily: isActive ? Fonts.bold : Fonts.regular,
                  },
                ]}
              >
                {tab === "ALL-TIME" ? t("tripsMetrics.all") : String(tab)}
              </Text>
              {isActive && (
                <View
                  style={[s.tabUnderline, { backgroundColor: pal.accent }]}
                />
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    );
  },
);
YearFilterTabs.displayName = "YearFilterTabs";

/** Hero card — map with overlaid statistics */
const HeroCard = memo(
  ({
    label,
    totalTrips,
    totalCountries,
    percentageOfWorld,
    totalDays,
    visitedCountries,
  }: {
    label: string;
    totalTrips: number;
    totalCountries: number;
    percentageOfWorld: number;
    totalDays: number;
    visitedCountries: PassportMapCountryInput[];
  }) => {
    const pal = useThemeTokenColors();
    const tokens = useUiTokens();
    const { t } = useTranslation();
    return (
      <View style={s.heroCard}>
        <View style={[s.heroMapWrapper]}>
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

        {/* Label */}
        <ThemedSurface
          radius="xxl"
          surfaceColors={{ light: pal.card, dark: pal.card }}
          borderColors={{ light: pal.border, dark: pal.border }}
          style={[s.heroContent, { borderRadius: tokens.radius.xxl }]}
        >
          <Text style={[s.heroLabel, { color: pal.accent }]}>{label}</Text>
          <View style={s.heroStatsRow}>
            <View style={s.heroStatPrimary}>
              <Text style={[s.heroStatBigNum, { color: pal.text }]}>
                {totalTrips}
              </Text>
              <Text style={[s.heroStatBigLabel, { color: pal.textMuted }]}>
                {t("tripsMetrics.trips")}
              </Text>
            </View>
            <View
              style={[s.heroStatDivider, { backgroundColor: pal.border }]}
            />
            <View style={s.heroStatPrimary}>
              <Text style={[s.heroStatBigNum, { color: pal.text }]}>
                {totalCountries}
              </Text>
              <Text style={[s.heroStatBigLabel, { color: pal.textMuted }]}>
                {t("tripsMetrics.countries")}
              </Text>
            </View>
            <View
              style={[s.heroStatDivider, { backgroundColor: pal.border }]}
            />
            <View style={s.heroStatPrimary}>
              <Text style={[s.heroStatBigNum, { color: pal.text }]}>
                {totalDays}
              </Text>
              <Text style={[s.heroStatBigLabel, { color: pal.textMuted }]}>
                {t("tripsMetrics.days")}
              </Text>
            </View>
          </View>
          <Text style={[s.heroBadge, { color: pal.accent }]}>
            {t("tripsMetrics.worldExplored", { percent: percentageOfWorld })}
          </Text>
        </ThemedSurface>
      </View>
    );
  },
);
HeroCard.displayName = "HeroCard";

/** Stat grid — 4 metrics in a 2x2 bordered grid */
const StatGrid = memo(
  ({
    totalCities,
    totalContinents,
  }: {
    totalCities: number;
    totalContinents: number;
  }) => {
    const { t } = useTranslation();
    return (
      <View style={s.statGrid}>
        <StatBlock
          label={t("tripsMetrics.cities")}
          value={totalCities}
          size="large"
        />
        <StatBlock
          label={t("tripsMetrics.continents")}
          value={totalContinents}
          size="large"
        />
      </View>
    );
  },
);
StatGrid.displayName = "StatGrid";

/** Minimal toggle — thin underline style, not pill */
const UnderlineToggle = memo(
  ({
    options,
    active,
    onSelect,
  }: {
    options: [string, string];
    active: string;
    onSelect: (val: string) => void;
  }) => {
    const pal = useThemeTokenColors();
    const { t } = useTranslation();

    return (
      <View style={s.underlineToggle}>
        {options.map((opt) => {
          const isActive = opt === active;
          return (
            <Pressable
              key={opt}
              onPress={() => onSelect(opt)}
              accessibilityRole="tab"
              accessibilityLabel={t("tripsMetrics.showChart", {
                mode: opt.toLowerCase(),
              })}
              accessibilityHint={t("tripsMetrics.switchesChartHint")}
              accessibilityState={{ selected: isActive }}
              testID={`trips-metrics-chart-mode-${opt.toLowerCase()}`}
              style={s.underlineToggleOption}
            >
              <Text
                style={[
                  s.underlineToggleText,
                  {
                    color: isActive ? pal.accent : pal.textMuted,
                    fontFamily: isActive ? Fonts.bold : Fonts.regular,
                  },
                ]}
              >
                {opt}
              </Text>
              {isActive && (
                <View
                  style={[
                    s.underlineToggleBar,
                    { backgroundColor: pal.accent },
                  ]}
                />
              )}
            </Pressable>
          );
        })}
      </View>
    );
  },
);
UnderlineToggle.displayName = "UnderlineToggle";

/** Chart section — line chart in an elevated card */
const ChartSection = memo(
  ({
    tripsPerYear,
    tripsPerMonth,
  }: {
    tripsPerYear: { label: string; value: number }[];
    tripsPerMonth: { label: string; value: number }[];
  }) => {
    const pal = useThemeTokenColors();
    const tokens = useUiTokens();
    const { t } = useTranslation();
    const [chartMode, setChartMode] = useState<ChartMode>("Year");
    const [chartBodyWidth, setChartBodyWidth] = useState(0);

    const chartModeOptions: [string, string] = [
      t("tripsMetrics.year"),
      t("tripsMetrics.month"),
    ];
    const chartModeFromLabel = (label: string): ChartMode =>
      label === chartModeOptions[0] ? "Year" : "Month";

    const yAxisLabelWidth = wp("8%");
    const chartInitialSpacing = 12;
    const chartEndSpacing = 12;
    const chartHeight = hp("18%");

    const handleChartLayout = useCallback(
      (event: LayoutChangeEvent) => {
        const nextWidth = Math.max(
          0,
          Math.floor(event.nativeEvent.layout.width),
        );
        if (nextWidth !== chartBodyWidth) {
          setChartBodyWidth(nextWidth);
        }
      },
      [chartBodyWidth],
    );

    const chartData = useMemo(() => {
      const source = chartMode === "Year" ? tripsPerYear : tripsPerMonth;
      let data = source.map((d) => ({
        value: d.value,
        label: d.label,
      }));

      // Pad single-point year data with adjacent years so the chart
      // renders a proper line instead of a lone floating dot.
      if (chartMode === "Year" && data.length === 1) {
        const year = Number(data[0].label);
        data = [
          { label: String(year - 1), value: 0 },
          data[0],
          { label: String(year + 1), value: 0 },
        ];
      }

      return data;
    }, [chartMode, tripsPerYear, tripsPerMonth]);

    const { maxValue, sections } = useMemo(
      () => getNiceChartScale(chartData.map((d) => d.value)),
      [chartData],
    );

    const chartSpacing = useMemo(() => {
      const pointCount = Math.max(chartData.length, 1);

      if (pointCount <= 1) {
        return 0;
      }

      const drawableWidth = Math.max(
        chartBodyWidth -
          yAxisLabelWidth -
          chartInitialSpacing -
          chartEndSpacing,
        0,
      );

      return drawableWidth / (pointCount - 1);
    }, [
      chartBodyWidth,
      chartData.length,
      chartEndSpacing,
      chartInitialSpacing,
      yAxisLabelWidth,
    ]);

    return (
      <ThemedSurface
        surfaceColors={{ light: pal.card, dark: pal.card }}
        borderColors={{ light: pal.border, dark: pal.border }}
        style={[s.chartCard, { borderRadius: tokens.radius.xxl }]}
        radius="xxl"
      >
        <View style={s.chartHeader}>
          <Text style={[s.chartTitle, { color: pal.text }]}>
            {t("tripsMetrics.activity")}
          </Text>
          <UnderlineToggle
            options={chartModeOptions}
            active={
              chartMode === "Year" ? chartModeOptions[0] : chartModeOptions[1]
            }
            onSelect={(v) => setChartMode(chartModeFromLabel(v))}
          />
        </View>

        <View style={s.chartBody} onLayout={handleChartLayout}>
          {chartData.length === 0 || chartData.every((d) => d.value === 0) ? (
            <View style={s.chartEmpty}>
              <Text style={[s.chartEmptyText, { color: pal.textMuted }]}>
                {t("tripsMetrics.noTripData")}
              </Text>
            </View>
          ) : chartBodyWidth <= 0 ? (
            <View style={s.chartEmpty} />
          ) : (
            <LineChart
              data={chartData}
              color={pal.accent}
              thickness={2}
              width={chartBodyWidth}
              height={chartHeight}
              spacing={chartSpacing}
              disableScroll
              initialSpacing={chartInitialSpacing}
              endSpacing={chartEndSpacing}
              noOfSections={sections}
              rulesType="dotted"
              rulesColor={pal.border}
              rulesThickness={1}
              maxValue={maxValue}
              yAxisThickness={0}
              xAxisThickness={0}
              yAxisLabelWidth={yAxisLabelWidth}
              yAxisTextStyle={{
                color: pal.textMuted,
                fontSize: hp("1.2%"),
                fontFamily: Fonts.regular,
              }}
              formatYLabel={(val: string) => String(Math.round(Number(val)))}
              xAxisLabelTextStyle={{
                color: pal.textMuted,
                fontSize: hp("1.1%"),
                fontFamily: Fonts.regular,
              }}
              dataPointsColor={pal.accent}
              dataPointsRadius={3}
              isAnimated
              animationDuration={800}
            />
          )}
        </View>
      </ThemedSurface>
    );
  },
);
ChartSection.displayName = "ChartSection";

/** Travel time — horizontal stat cards */
const TravelTimeSection = memo(
  ({
    totalDays,
    averageTripDuration,
  }: {
    totalDays: number;
    averageTripDuration: number;
  }) => {
    const pal = useThemeTokenColors();
    const tokens = useUiTokens();
    const { t } = useTranslation();
    return (
      <View>
        <SectionHeading title={t("tripsMetrics.travelTime")} />
        <View style={s.timeCardsGrid}>
          <View style={s.timeCardsRow}>
            <ThemedSurface
              radius="lg"
              surfaceColors={{ light: pal.card, dark: pal.card }}
              borderColors={{ light: pal.border, dark: pal.border }}
              style={[s.timeCard, { borderRadius: tokens.radius.lg }]}
            >
              <Text style={[s.timeCardValue, { color: pal.text }]}>
                {totalDays}
              </Text>
              <Text style={[s.timeCardUnit, { color: pal.textMuted }]}>
                {t("tripsMetrics.days")}
              </Text>
            </ThemedSurface>
            <ThemedSurface
              radius="lg"
              surfaceColors={{ light: pal.card, dark: pal.card }}
              borderColors={{ light: pal.border, dark: pal.border }}
              style={[s.timeCard, { borderRadius: tokens.radius.lg }]}
            >
              <Text style={[s.timeCardValue, { color: pal.text }]}>
                {(totalDays / 7).toFixed(1)}
              </Text>
              <Text style={[s.timeCardUnit, { color: pal.textMuted }]}>
                {t("tripsMetrics.weeks")}
              </Text>
            </ThemedSurface>
          </View>

          <View style={s.timeCardsRow}>
            <ThemedSurface
              radius="lg"
              surfaceColors={{ light: pal.card, dark: pal.card }}
              borderColors={{ light: pal.border, dark: pal.border }}
              style={[s.timeCard, { borderRadius: tokens.radius.lg }]}
            >
              <Text style={[s.timeCardValue, { color: pal.text }]}>
                {(totalDays / 30).toFixed(1)}
              </Text>
              <Text style={[s.timeCardUnit, { color: pal.textMuted }]}>
                {t("tripsMetrics.months")}
              </Text>
            </ThemedSurface>
            <ThemedSurface
              radius="lg"
              surfaceColors={{ light: pal.card, dark: pal.card }}
              borderColors={{ light: pal.border, dark: pal.border }}
              style={[s.timeCard, { borderRadius: tokens.radius.lg }]}
            >
              <Text style={[s.timeCardValue, { color: pal.text }]}>
                {(totalDays / 365).toFixed(2)}
              </Text>
              <Text style={[s.timeCardUnit, { color: pal.textMuted }]}>
                {t("tripsMetrics.years")}
              </Text>
            </ThemedSurface>
          </View>
        </View>
        {totalDays > 0 ? (
          <Text style={[s.avgLabel, { color: pal.textMuted }]}>
            {t("tripsMetrics.avgTripDuration")}{" "}
            {Math.round(averageTripDuration)} {t("tripsMetrics.days")}
          </Text>
        ) : (
          <Text style={[s.avgLabel, { color: pal.textMuted }]}>
            No travel time recorded yet
          </Text>
        )}
      </View>
    );
  },
);
TravelTimeSection.displayName = "TravelTimeSection";

/** Ranking item — numbered, with flag and elegant progress bar */
const RankingItem = memo(
  ({
    item,
    index,
    maxVal,
    mode,
  }: {
    item: {
      countryCode?: string;
      label: string;
      value: number;
      subLabel?: string;
    };
    index: number;
    maxVal: number;
    mode: RankingMode;
  }) => {
    const pal = useThemeTokenColors();
    const { t } = useTranslation();
    const barPct = (item.value / maxVal) * 100;
    const FlagComponent = item.countryCode
      ? getFlag4x3(item.countryCode)
      : null;

    return (
      <View style={[s.rankItem, { borderColor: pal.border }]}>
        <Text style={[s.rankNumber, { color: pal.accent }]}>
          {String(index + 1).padStart(2, "0")}
        </Text>
        {FlagComponent && (
          <View
            style={[
              s.rankFlag,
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
        <View style={s.rankInfo}>
          <Text style={[s.rankName, { color: pal.text }]} numberOfLines={1}>
            {item.label}
            {item.subLabel && (
              <Text style={[s.rankNameMuted, { color: pal.textMuted }]}>
                {`, ${item.subLabel}`}
              </Text>
            )}
          </Text>
          <View style={[s.rankBarBg, { backgroundColor: pal.barTrack }]}>
            <View
              style={[
                s.rankBar,
                {
                  width: `${barPct}%`,
                  backgroundColor: pal.accent,
                },
              ]}
            />
          </View>
        </View>
        <Text style={[s.rankValue, { color: pal.text }]}>
          {item.value}
          {mode === "Duration" ? t("tripsMetrics.durationSuffix") : ""}
        </Text>
      </View>
    );
  },
);
RankingItem.displayName = "RankingItem";

/** Top ranking section */
const RankingSection = memo(
  ({
    title,
    totalCount,
    totalLabel,
    emptyMessage,
    items,
  }: {
    title: string;
    totalCount: number;
    totalLabel: string;
    emptyMessage: string;
    items: {
      durationData: {
        countryCode?: string;
        label: string;
        value: number;
        subLabel?: string;
      }[];
      visitsData: {
        countryCode?: string;
        label: string;
        value: number;
        subLabel?: string;
      }[];
    };
  }) => {
    const pal = useThemeTokenColors();
    const { t } = useTranslation();
    const [mode, setMode] = useState<RankingMode>("Duration");

    const rankModeOptions: [string, string] = [
      t("tripsMetrics.duration"),
      t("tripsMetrics.visits"),
    ];
    const rankModeFromLabel = (label: string): RankingMode =>
      label === rankModeOptions[0] ? "Duration" : "Visits";

    const data = mode === "Duration" ? items.durationData : items.visitsData;
    const maxVal = Math.max(1, ...data.map((d) => d.value));

    return (
      <View>
        <View style={s.rankingHeader}>
          <SectionHeading title={title} />
          <View style={s.rankingMeta}>
            <Text style={[s.rankingTotal, { color: pal.text }]}>
              {totalCount}
            </Text>
            <Text style={[s.rankingTotalLabel, { color: pal.textMuted }]}>
              {totalLabel.toLowerCase()}
            </Text>
          </View>
        </View>

        <UnderlineToggle
          options={rankModeOptions}
          active={mode === "Duration" ? rankModeOptions[0] : rankModeOptions[1]}
          onSelect={(v) => setMode(rankModeFromLabel(v))}
        />

        <View style={s.rankList}>
          {data.length === 0 && (
            <Text style={[s.emptyText, { color: pal.textMuted }]}>
              {emptyMessage}
            </Text>
          )}
          {data.map((item, index) => (
            <RankingItem
              key={`${item.label}-${index}`}
              item={item}
              index={index}
              maxVal={maxVal}
              mode={mode}
            />
          ))}
        </View>
      </View>
    );
  },
);
RankingSection.displayName = "RankingSection";

// ============================================================================
// Main Screen
// ============================================================================

const TripsMetricsAlt = () => {
  const pal = useThemeTokenColors();
  const { t } = useTranslation();
  const { trips } = useTrips();

  const {
    setStartDate,
    setEndDate,
    uniqueFilteredCountries,
    totalTrips,
    totalCountries,
    totalCities,
    totalContinents,
    percentageOfWorld,
    totalDays,
    averageTripDuration,
    topCountriesByDuration,
    topCountriesByVisits,
    topCitiesByDuration,
    topCitiesByVisits,
    tripsPerYear,
    tripsPerMonth,
    isLoading,
    error,
    refetch,
  } = useCountryMetrics();

  const yearTabs = useMemo<YearTab[]>(() => {
    const yearsSet = new Set<number>();
    trips.forEach((t) => {
      const y = new Date(t.start_date).getFullYear();
      if (!isNaN(y)) yearsSet.add(y);
    });
    const sorted = Array.from(yearsSet).sort((a, b) => b - a);
    return ["ALL-TIME", ...sorted];
  }, [trips]);

  const [activeTab, setActiveTab] = useState<YearTab>("ALL-TIME");

  const handleTabSelect = useCallback(
    (tab: YearTab) => {
      setActiveTab(tab);
      if (tab === "ALL-TIME") {
        setStartDate(new Date("1967-01-01").toISOString());
        const end = new Date();
        end.setHours(23, 59, 59, 999);
        setEndDate(end.toISOString());
      } else {
        setStartDate(new Date(`${tab}-01-01`).toISOString());
        setEndDate(new Date(`${tab}-12-31T23:59:59.999Z`).toISOString());
      }
    },
    [setStartDate, setEndDate],
  );

  const summaryLabel = useMemo(
    () => (activeTab === "ALL-TIME" ? "ALL-TIME" : `${activeTab}`),
    [activeTab],
  );

  const countryRankingItems = useMemo(
    () => ({
      durationData: topCountriesByDuration.map((c) => ({
        countryCode: c.countryCode,
        label: c.name,
        value: c.days,
      })),
      visitsData: topCountriesByVisits.map((c) => ({
        countryCode: c.countryCode,
        label: c.name,
        value: c.visits,
      })),
    }),
    [topCountriesByDuration, topCountriesByVisits],
  );

  const cityRankingItems = useMemo(
    () => ({
      durationData: topCitiesByDuration.map((c) => ({
        countryCode: c.countryCode,
        label: c.cityName,
        value: c.days,
        subLabel: c.countryName,
      })),
      visitsData: topCitiesByVisits.map((c) => ({
        countryCode: c.countryCode,
        label: c.cityName,
        value: c.visits,
        subLabel: c.countryName,
      })),
    }),
    [topCitiesByDuration, topCitiesByVisits],
  );

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (error) {
    return (
      <View style={[s.errorState, { backgroundColor: pal.surface }]}>
        <MI
          name="error-outline"
          size={hp("5%")}
          lightColor={pal.textMuted}
          darkColor={pal.textMuted}
        />
        <Text style={[s.errorText, { color: pal.text }]}>
          {t("common.loadError")}
        </Text>
        <Pressable
          onPress={() => void refetch()}
          style={s.retryBtn}
          accessibilityRole="button"
          accessibilityLabel={t("common.tryAgain")}
        >
          <Text style={[s.retryBtnText, { color: pal.accent }]}>
            {t("common.tryAgain")}
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ThemedSafeView style={s.screen} edges={["bottom"]}>
      {/* Year tabs */}
      <YearFilterTabs
        years={yearTabs}
        activeTab={activeTab}
        onSelect={handleTabSelect}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scrollContent}
      >
        {/* Hero card with map */}
        <HeroCard
          label={summaryLabel}
          totalTrips={totalTrips}
          totalCountries={totalCountries}
          percentageOfWorld={percentageOfWorld}
          totalDays={totalDays}
          visitedCountries={uniqueFilteredCountries}
        />

        {/* Stat grid */}
        <StatGrid totalCities={totalCities} totalContinents={totalContinents} />

        {/* Chart */}
        <ChartSection
          tripsPerYear={tripsPerYear}
          tripsPerMonth={tripsPerMonth}
        />

        {/* Travel time */}
        <TravelTimeSection
          totalDays={totalDays}
          averageTripDuration={averageTripDuration}
        />

        {/* Top countries */}
        <RankingSection
          title={t("tripsMetrics.topCountries")}
          totalCount={totalCountries}
          totalLabel={t("tripsMetrics.totalCountries")}
          emptyMessage={t("tripsMetrics.noCountriesVisited")}
          items={countryRankingItems}
        />

        {/* Top cities */}
        <RankingSection
          title={t("tripsMetrics.topCities")}
          totalCount={totalCities}
          totalLabel={t("tripsMetrics.totalCities")}
          emptyMessage={t("tripsMetrics.noCitiesVisited")}
          items={cityRankingItems}
        />

        <View style={{ height: hp("6%") }} />
      </ScrollView>
    </ThemedSafeView>
  );
};

// ============================================================================
// Styles
// ============================================================================

const s = StyleSheet.create({
  screen: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: wp("4%"),
    paddingTop: hp("1%"),
    gap: hp("2.5%"),
  },

  // ---- Accent line ----
  accentLine: {
    height: 2,
    borderRadius: 1,
    marginTop: hp("0.6%"),
  },

  // ---- Tabs ----
  tabsScroll: {
    flexGrow: 0,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tabsContainer: {
    flexDirection: "row",
    gap: wp("5%"),
    paddingHorizontal: wp("4%"),
    paddingTop: hp("1%"),
  },
  tab: {
    paddingBottom: hp("1.2%"),
    alignItems: "center",
  },
  tabText: {
    fontSize: hp("1.6%"),
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  tabUnderline: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2.5,
    borderRadius: 1.25,
  },

  // ---- Hero card ----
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

  // ---- Stat block ----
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
  },
  statValueLarge: {
    fontSize: hp("3%"),
    fontFamily: Fonts.extraBold,
  },
  statValueHero: {
    fontSize: hp("4.5%"),
    fontFamily: Fonts.black,
  },
  statSuffix: {
    fontSize: hp("1.4%"),
    fontFamily: Fonts.semiBold,
  },

  // ---- Stat grid ----
  statGrid: {
    gap: hp("1%"),
    flexDirection: "row",
  },

  // ---- Section heading ----
  sectionHeading: {
    marginBottom: hp("1.5%"),
  },
  sectionHeadingText: {
    fontSize: hp("2.4%"),
    fontFamily: Fonts.extraBold,
    letterSpacing: -0.3,
  },

  // ---- Underline toggle ----
  underlineToggle: {
    flexDirection: "row",
    gap: wp("5%"),
    marginBottom: hp("1.5%"),
  },
  underlineToggleOption: {
    paddingBottom: hp("0.8%"),
  },
  underlineToggleText: {
    fontSize: hp("1.4%"),
    letterSpacing: 0.5,
  },
  underlineToggleBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    borderRadius: 1,
  },

  // ---- Chart card ----
  chartCard: {
    padding: wp("4%"),
  },
  chartHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: hp("1.5%"),
  },
  chartTitle: {
    fontSize: hp("2%"),
    fontFamily: Fonts.bold,
  },
  chartBody: {
    marginTop: hp("0.5%"),
    overflow: "hidden",
    minHeight: hp("22%"),
  },

  // ---- Time cards ----
  timeCardsGrid: {
    gap: hp("1%"),
    paddingVertical: hp("0.5%"),
  },
  timeCardsRow: {
    flexDirection: "row",
    gap: wp("2.5%"),
  },
  timeCard: {
    flex: 1,
    paddingVertical: hp("1.5%"),
    paddingHorizontal: wp("3%"),
    alignItems: "center",
  },
  timeCardValue: {
    fontSize: hp("2.5%"),
    fontFamily: Fonts.extraBold,
  },
  timeCardUnit: {
    fontSize: hp("1.1%"),
    fontFamily: Fonts.regular,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginTop: hp("0.2%"),
  },
  avgLabel: {
    fontSize: hp("1.3%"),
    fontFamily: Fonts.regular,
    marginTop: hp("1%"),
  },

  // ---- Rankings ----
  rankingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  rankingMeta: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: wp("1.5%"),
    marginBottom: hp("1.5%"),
  },
  rankingTotal: {
    fontSize: hp("2.5%"),
    fontFamily: Fonts.extraBold,
  },
  rankingTotalLabel: {
    fontSize: hp("1.2%"),
    fontFamily: Fonts.regular,
  },

  rankList: {
    gap: hp("0.8%"),
  },
  rankItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("2.5%"),
    paddingVertical: hp("1%"),
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rankNumber: {
    fontSize: hp("1.6%"),
    fontFamily: Fonts.extraBold,
    width: wp("6%"),
  },
  rankFlag: {
    width: wp("9%"),
    aspectRatio: 4.5 / 3,
    borderRadius: 4,
    overflow: "hidden",
    flexShrink: 0,
    borderWidth: 1,
  },
  rankInfo: {
    flex: 1,
    gap: hp("0.3%"),
  },
  rankName: {
    fontSize: hp("1.6%"),
    fontFamily: Fonts.semiBold,
  },
  rankNameMuted: {
    fontSize: hp("1.2%"),
    fontFamily: Fonts.regular,
  },
  rankBarBg: {
    width: "100%",
    height: hp("0.4%"),
    borderRadius: hp("0.2%"),
    overflow: "hidden",
    marginTop: hp("0.2%"),
  },
  rankBar: {
    height: "100%",
    borderRadius: hp("0.2%"),
  },
  rankValue: {
    fontSize: hp("1.6%"),
    fontFamily: Fonts.bold,
  },

  emptyText: {
    fontSize: hp("1.4%"),
    fontFamily: Fonts.regular,
    textAlign: "center",
    paddingVertical: hp("2%"),
  },

  // ---- Chart empty ----
  chartEmpty: {
    height: hp("12%"),
    justifyContent: "center",
    alignItems: "center",
  },
  chartEmptyText: {
    fontSize: hp("1.4%"),
    fontFamily: Fonts.regular,
    textAlign: "center",
  },

  // ---- Error state ----
  errorState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: hp("1.5%"),
    paddingHorizontal: wp("8%"),
  },
  errorText: {
    fontSize: hp("1.8%"),
    fontFamily: Fonts.regular,
    textAlign: "center",
  },
  retryBtn: {
    marginTop: hp("1%"),
    paddingVertical: hp("1%"),
    paddingHorizontal: wp("6%"),
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "transparent",
  },
  retryBtnText: {
    fontSize: hp("1.7%"),
    fontFamily: Fonts.semiBold,
    textAlign: "center",
  },
});

export default TripsMetricsAlt;
