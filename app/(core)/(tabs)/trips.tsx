import { ThemedButton } from "@/components/button";
import { FloatingActionFooter } from "@/components/floating-action-footer";
import { LoadingScreen } from "@/components/loading-screen";
import { ThemedSurface } from "@/components/themed-surface";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import { Colors, Fonts } from "@/constants/theme";
import { useRegionPreferences } from "@/context/RegionPreferencesContext";
import { FullTrip } from "@/database.types";
import { useLocale } from "@/hooks/use-locale";
import {
  useAccentColor,
  useBorderColor,
  useShadeColor,
  useStateColor,
} from "@/hooks/use-theme-color";
import { useToast } from "@/hooks/use-toast";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { useCountriesData } from "@/queries/useCountries";
import { useTrips } from "@/queries/useTrips";
import { formatTripDateRange, inclusiveDurationDays } from "@/utils/dates";
import { getFlag4x3 } from "@/utils/getFlag";
import {
  isUkConstituentIso3,
  UK_SOVEREIGN_NAME,
} from "@/utils/uk-normalization";
import { LegendList } from "@legendapp/list";
import { useRouter } from "expo-router";
import React, {
  type ComponentProps,
  useCallback,
  useMemo,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";

type SupportedTripTransport = "plane" | "train" | "car" | "bus";
type TripTransportIconName = Extract<
  ComponentProps<typeof MI>["name"],
  SupportedTripTransport
>;

const TRANSPORT_ICON_BY_VALUE: Record<
  SupportedTripTransport,
  TripTransportIconName
> = {
  plane: "plane",
  train: "train",
  car: "car",
  bus: "bus",
};

function getTransportIconName(transport: string): TripTransportIconName {
  const normalizedTransport = transport.toLowerCase().trim();

  if (normalizedTransport in TRANSPORT_ICON_BY_VALUE) {
    return TRANSPORT_ICON_BY_VALUE[
      normalizedTransport as SupportedTripTransport
    ];
  }

  return "plane";
}

export default function TripsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const { preferences } = useRegionPreferences();
  const { showError } = useToast();
  const { trips, isLoading, isError, isRefetching, refetch } = useTrips();
  const { normalizedPlaces } = useCountriesData();
  const tint = useAccentColor();
  const [query, setQuery] = useState("");

  const filteredTrips = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || trips.length === 0) return trips;

    return trips.filter(
      (trip) =>
        trip.country.name.toLowerCase().includes(q) ||
        trip.country.city?.toLowerCase().includes(q),
    );
  }, [query, trips]);

  const { emptyTitle, emptySubtext } = useMemo(() => {
    if (trips.length === 0) {
      return {
        emptyTitle: t("trips.emptyTitle"),
        emptySubtext: t("trips.emptySubtext"),
      };
    }

    if (query.trim().length > 0 && filteredTrips.length === 0) {
      return {
        emptyTitle: t("trips.noMatches"),
        emptySubtext: t("trips.noMatchesSubtext"),
      };
    }

    return { emptyTitle: t("trips.emptyTitle"), emptySubtext: "" };
  }, [filteredTrips.length, query, trips.length, t]);

  const handleAddTrip = useCallback(() => {
    router.navigate("/trip-details");
  }, [router]);

  const handleTripPress = useCallback(
    (trip: FullTrip) => {
      if (trip.id.startsWith("temp-")) return;

      // Resolve locale-aware names from the SQLite-backed normalizedPlaces list.
      const localePlace = trip.country.city_id
        ? normalizedPlaces.find((p) => p.city_id === trip.country.city_id)
        : normalizedPlaces.find(
            (p) => p.iso_a3 === trip.country.iso_a3 && !p.city_id,
          );

      router.navigate({
        pathname: "/trip-details",
        params: {
          id: trip.id,
          countryId: trip.country.id,
          countryCode: trip.country.iso_a2,
          iso_a3: trip.country.iso_a3,
          countryName: localePlace?.name ?? trip.country.name,
          countryNameEn: trip.country.name,
          countryContinent: localePlace?.continent ?? trip.country.continent,
          continentEn: trip.country.continent,
          cityName: localePlace?.city ?? trip.country.city,
          cityNameEn: trip.country.city,
          cityId: trip.country.city_id ?? undefined,
          lat: trip.country.lat,
          lng: trip.country.lng,
          transport: trip.transport,
          startDate: trip.start_date,
          endDate: trip.end_date,
        },
      });
    },
    [router, normalizedPlaces],
  );

  const handleRetryFetch = useCallback(async () => {
    const errorMessage = t("trips.failedRefresh");

    try {
      const result = await refetch();
      if (result.isError || result.error) {
        showError(errorMessage);
      }
    } catch {
      showError(errorMessage);
    }
  }, [refetch, showError, t]);

  const renderTripItem = useCallback(
    ({ item }: { item: FullTrip }) => (
      <TripCard trip={item} onPress={handleTripPress} />
    ),
    [handleTripPress],
  );

  const renderEmptyList = useCallback(
    () => (
      <ThemedView style={styles.empty}>
        <MI name="plane" size={hp("5%")} />
        <ThemedText type="defaultSemiBold" style={styles.emptyTitle}>
          {emptyTitle}
        </ThemedText>
        {!!emptySubtext && (
          <ThemedText
            type="littleText"
            variant="secondary"
            style={styles.emptySubtext}
          >
            {emptySubtext}
          </ThemedText>
        )}
      </ThemedView>
    ),
    [emptyTitle, emptySubtext],
  );

  const keyExtractor = useCallback((item: FullTrip) => item.id, []);

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (isError) {
    return (
      <ThemedView style={[styles.container, styles.centerContent]}>
        <ThemedText type="defaultSemiBold" style={styles.emptyTitle}>
          {t("trips.failedLoad")}
        </ThemedText>
        <ThemedButton
          variant="outline"
          onPress={() => void handleRetryFetch()}
          style={styles.retryButton}
          accessibilityLabel={t("trips.accessibility.retryLoading")}
          accessibilityHint={t("trips.accessibility.retryHint")}
          testID="trips-retry-button"
        >
          <ThemedText>{t("common.tryAgain")}</ThemedText>
        </ThemedButton>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <LegendList
        data={filteredTrips}
        keyExtractor={keyExtractor}
        renderItem={renderTripItem}
        ListEmptyComponent={renderEmptyList}
        contentContainerStyle={styles.listContent}
        extraData={[locale, preferences.ukMode]}
        drawDistance={250}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          isRefetching && !isLoading ? (
            <View style={styles.refetchIndicator}>
              <ActivityIndicator size="small" color={tint} />
            </View>
          ) : null
        }
      />

      <FloatingActionFooter
        label={t("trips.addTrip")}
        onPress={handleAddTrip}
        accessibilityLabel={t("trips.accessibility.addTrip")}
        accessibilityHint={t("trips.accessibility.addTripHint")}
        testID="trips-add-button"
        leadingContent={
          <MI
            name="add"
            size={hp("2.75%")}
            lightColor={Colors.light.text.inverted}
            darkColor={Colors.dark.text.inverted}
          />
        }
      />
    </ThemedView>
  );
}

function TripCard({
  trip,
  onPress,
}: {
  trip: FullTrip;
  onPress: (trip: FullTrip) => void;
}) {
  const { t } = useTranslation();
  const { locale } = useLocale();
  const tokens = useUiTokens();
  const tint = useAccentColor();
  const borderColor = useBorderColor("subtle");
  const accentSubtle = useStateColor("accentSubtle");
  const fallbackSurface = useStateColor("pressed");
  const shadowColor = useShadeColor(900);
  const { preferences } = useRegionPreferences();
  const { normalizedPlaces, uniqueCountries } = useCountriesData();

  // Resolve locale-aware names directly from the reactive SQLite-backed data
  // so cards update when the user switches language, without relying on the
  // parent's renderItem being re-called by LegendList for recycled rows.
  const localeEntry = useMemo(
    () =>
      trip.country.city_id
        ? normalizedPlaces.find((p) => p.city_id === trip.country.city_id)
        : normalizedPlaces.find(
            (p) => p.iso_a3 === trip.country.iso_a3 && !p.city_id,
          ),
    [normalizedPlaces, trip.country.city_id, trip.country.iso_a3],
  );

  const displayName = localeEntry?.name ?? trip.country.name;
  const displayCity = localeEntry?.city ?? trip.country.city ?? null;

  const days = inclusiveDurationDays(trip.start_date, trip.end_date);
  const transportKey = trip.transport.toLowerCase() as SupportedTripTransport;
  const transportLabel = t(`tripDetails.transport.${transportKey}`);
  const transportIcon = getTransportIconName(trip.transport);
  const dateRange = formatTripDateRange(trip.start_date, trip.end_date, locale);

  // After Phase 1, constituent iso_a3 (SCT/ENG/WLS/NIR) is always preserved.
  // Use it directly for the flag; no mode-conditional override needed.
  const flagCode = isUkConstituentIso3(trip.country.iso_a3)
    ? trip.country.iso_a3
    : trip.country.iso_a2;

  const ukParentName = useMemo(() => {
    if (
      preferences.ukMode !== "unified" ||
      !isUkConstituentIso3(trip.country.iso_a3)
    ) {
      return null;
    }
    return (
      uniqueCountries.find((c) => c.iso_a3 === "GBR")?.name ?? UK_SOVEREIGN_NAME
    );
  }, [preferences.ukMode, trip.country.iso_a3, uniqueCountries]);
  const FlagComponent = flagCode ? getFlag4x3(flagCode) : null;

  return (
    <Pressable
      style={({ pressed }) => [{ opacity: pressed ? 0.75 : 1 }]}
      disabled={trip.id.startsWith("temp-")}
      onPress={() => onPress(trip)}
      accessibilityRole="button"
      accessibilityLabel={`Open trip to ${displayCity ?? displayName}`}
      accessibilityHint={`Shows details for the ${dateRange} trip by ${trip.transport}`}
      accessibilityState={{ disabled: trip.id.startsWith("temp-") }}
      testID={`trip-card-${trip.id}`}
    >
      <ThemedSurface
        style={[styles.card, { borderColor, shadowColor }]}
        radius="xxl"
        surfaceColors={{ dark: "#1E1E1E" }}
      >
        <View style={styles.cardTop}>
          {FlagComponent ? (
            <View style={[styles.flag, { borderColor }]}>
              <FlagComponent
                width="100%"
                height="100%"
                preserveAspectRatio="none"
              />
            </View>
          ) : (
            <View
              style={[
                styles.flag,
                styles.flagFallback,
                { borderColor, backgroundColor: fallbackSurface },
              ]}
            >
              <ThemedText style={styles.flagFallbackEmoji}>🏳️</ThemedText>
            </View>
          )}

          <View style={styles.titleArea}>
            <ThemedText
              type="subtitle"
              style={styles.locationName}
              numberOfLines={1}
            >
              {displayCity ?? displayName}
            </ThemedText>
            {displayCity && (
              <ThemedText
                type="littleText"
                variant="secondary"
                style={styles.countrySubtitle}
                numberOfLines={1}
              >
                {ukParentName
                  ? `${displayName} · ${ukParentName}`
                  : displayName}
              </ThemedText>
            )}
          </View>

          <View style={styles.durationArea}>
            <ThemedText
              type="subtitle"
              style={[styles.durationNum, { color: tint }]}
            >
              {days}
            </ThemedText>
            <ThemedText type="littleText" variant="secondary">
              {t("trips.daysLabel")}
            </ThemedText>
          </View>
        </View>

        <View style={styles.cardMeta}>
          <View
            style={[
              styles.metaChip,
              { backgroundColor: accentSubtle, borderRadius: tokens.radius.lg },
            ]}
          >
            <MI
              name={transportIcon}
              lightColor={tint}
              darkColor={tint}
              size={hp("1.6%")}
            />
            <ThemedText
              type="littleText"
              style={[styles.metaText, { color: tint }]}
            >
              {transportLabel}
            </ThemedText>
          </View>
          <View
            style={[
              styles.metaChip,
              { backgroundColor: accentSubtle, borderRadius: tokens.radius.lg },
            ]}
          >
            <MI
              name="calendar"
              size={hp("1.6%")}
              lightColor={tint}
              darkColor={tint}
            />
            <ThemedText
              type="littleText"
              style={[styles.metaText, { color: tint }]}
            >
              {dateRange}
            </ThemedText>
          </View>
        </View>
      </ThemedSurface>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    flex: 1,
    paddingTop: 0,
    paddingHorizontal: Math.min(wp("4%"), 24),
  },
  centerContent: {
    justifyContent: "center",
    alignItems: "center",
  },
  searchContainer: {
    marginBottom: hp("2%"),
  },
  listContent: {
    paddingBottom: hp("15%"),
  },
  empty: {
    paddingVertical: hp("6%"),
    alignItems: "center",
    backgroundColor: "transparent",
    gap: hp("0.5%"),
  },
  emptyTitle: {
    marginTop: hp("1.5%"),
  },
  emptySubtext: {
    textAlign: "center",
    maxWidth: Math.min(wp("70%"), 500),
  },
  retryButton: {
    marginTop: hp("2%"),
    paddingHorizontal: wp("6%"),
  },
  refetchIndicator: {
    paddingVertical: hp("0.75%"),
    alignItems: "center",
  },
  card: {
    paddingVertical: hp("2%"),
    paddingHorizontal: Math.min(wp("4%"), 24),
    marginBottom: hp("1%"),
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("3%"),
  },
  flag: {
    width: wp("15%"),
    aspectRatio: 4.5 / 3,
    borderRadius: 6,
    overflow: "hidden",
    flexShrink: 0,
    borderWidth: StyleSheet.hairlineWidth,
  },
  flagFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  flagFallbackEmoji: {
    fontSize: hp("3%"),
  },
  titleArea: {
    flex: 1,
    justifyContent: "center",
  },
  locationName: {
    textAlign: "left",
    fontSize: hp("2.25%"),
    lineHeight: hp("3%"),
  },
  countrySubtitle: {
    textAlign: "left",
  },
  durationArea: {
    alignItems: "flex-end",
    justifyContent: "center",
    minWidth: wp("12%"),
  },
  durationNum: {
    fontSize: hp("3.25%"),
    lineHeight: hp("3.75%"),
    fontFamily: Fonts.bold,
  },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("2%"),
    marginTop: hp("1.5%"),
  },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("1.5%"),
    paddingVertical: hp("0.5%"),
    paddingHorizontal: wp("2.5%"),
  },
  metaText: {
    fontFamily: Fonts.semiBold,
  },
});
