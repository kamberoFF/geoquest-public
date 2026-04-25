import { ThemedButton } from "@/components/button";
import Search from "@/components/search";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import { FullTrip } from "@/database.types";
import { useLocale } from "@/hooks/use-locale";
import {
    useAccentColor,
    useBorderColor,
    useStateColor,
    useTextColor,
} from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { useCountriesData } from "@/queries/useCountries";
import { formatTripDateRange, inclusiveDurationDays } from "@/utils/dates";
import { getFlag4x3 } from "@/utils/getFlag";
import { PLACE_COUNTRY_SEARCH_SANITIZE_OPTIONS } from "@/utils/sanitizer";
import { getTransportIcon } from "@/utils/transport";
import { LegendList } from "@legendapp/list";
import React, { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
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

type TripSelectorProps = {
  trips: FullTrip[];
  onSelect: (trip: FullTrip) => void;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
};

/**
 * Each row owns its own useCountriesData() subscription so locale-aware names
 * update reactively even when LegendList skips re-calling renderItem for
 * already-visible recycled rows.
 */
function TripSelectorRow({
  trip,
  onSelect,
}: {
  trip: FullTrip;
  onSelect: (trip: FullTrip) => void;
}) {
  const { locale } = useLocale();
  const tokens = useUiTokens();
  const tint = useAccentColor();
  const accentSubtle = useStateColor("accentSubtle");
  const fallbackSurface = useStateColor("pressed");
  const secondaryTextColor = useTextColor("secondary");
  const borderColor = useBorderColor("subtle");
  const { normalizedPlaces } = useCountriesData();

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

  const FlagComponent = trip.country.iso_a3
    ? getFlag4x3(trip.country.iso_a3)
    : null;
  const days = inclusiveDurationDays(trip.start_date, trip.end_date);
  const dateRange = formatTripDateRange(trip.start_date, trip.end_date, locale);
  const transportIcon = getTransportIcon(trip.transport);

  return (
    <Pressable
      onPress={() => onSelect(trip)}
      accessibilityRole="button"
      accessibilityLabel={`Select trip to ${displayCity ?? displayName}`}
      accessibilityHint={`Chooses the ${dateRange} trip for attaching photos`}
      testID={`trip-selector-row-${trip.id}`}
      style={({ pressed }) => [
        styles.tripRow,
        { borderColor },
        pressed && styles.pressed,
      ]}
    >
      {FlagComponent ? (
        <View
          style={[styles.flag, { borderColor, borderRadius: tokens.radius.sm }]}
        >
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
            {
              borderColor,
              backgroundColor: fallbackSurface,
              borderRadius: tokens.radius.sm,
            },
          ]}
        >
          <ThemedText style={styles.flagEmoji}>🏳️</ThemedText>
        </View>
      )}

      <View style={styles.tripInfo}>
        <ThemedText
          type="defaultSemiBold"
          numberOfLines={1}
          style={styles.tripName}
        >
          {displayCity ?? displayName}
          {displayCity && (
            <Text style={[styles.tripNameMuted, { color: secondaryTextColor }]}>
              {`, ${displayName}`}
            </Text>
          )}
        </ThemedText>
        <View style={styles.metaRow}>
          <View
            style={[
              styles.metaChip,
              {
                backgroundColor: accentSubtle,
                borderRadius: tokens.radius.sm,
              },
            ]}
          >
            <MI
              name={transportIcon}
              size={hp("1.5%")}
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
          <ThemedText type="littleText" variant="secondary">
            {days}d
          </ThemedText>
        </View>
      </View>

      <MI name="chevron-right" size={hp("2%")} />
    </Pressable>
  );
}

/**
 * Displays a searchable, scrollable list of trips for the user to pick from.
 * Shows enough detail (flag, location, dates, transport, duration) to distinguish
 * between trips to the same destination.
 */
export function TripSelector({
  trips,
  onSelect,
  isLoading,
  isError,
  onRetry,
}: TripSelectorProps) {
  const [query, setQuery] = useState("");
  const { t } = useTranslation();
  const tint = useAccentColor();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || trips.length === 0) return trips;

    return trips.filter(
      (trip) =>
        trip.country.name.toLowerCase().includes(q) ||
        trip.country.city?.toLowerCase().includes(q),
    );
  }, [query, trips]);

  const renderItem = useCallback(
    ({ item }: { item: FullTrip }) => (
      <TripSelectorRow trip={item} onSelect={onSelect} />
    ),
    [onSelect],
  );

  const keyExtractor = useCallback((item: FullTrip) => item.id, []);

  if (isError) {
    return (
      <ThemedView style={styles.center}>
        <MI name="warning" size={hp("4%")} />
        <ThemedText type="defaultSemiBold" style={styles.errorTitle}>
          {t("gallery.tripSelector.failedLoadTitle")}
        </ThemedText>
        <ThemedButton
          variant="outline"
          onPress={onRetry}
          style={styles.retryButton}
          accessibilityLabel={t("gallery.tripSelector.retryLabel")}
          accessibilityHint={t("gallery.tripSelector.retryHint")}
          testID="trip-selector-retry-button"
        >
          <ThemedText>{t("common.tryAgain")}</ThemedText>
        </ThemedButton>
      </ThemedView>
    );
  }

  return (
    <View style={styles.container}>
      <ThemedText type="defaultSemiBold" style={styles.heading}>
        {t("gallery.tripSelector.heading")}
      </ThemedText>
      <ThemedText
        type="littleText"
        variant="secondary"
        style={styles.subheading}
      >
        {t("gallery.tripSelector.subheading")}
      </ThemedText>

      <Search
        containerStyle={styles.search}
        placeholder={t("common.searchPlaceholder")}
        sanitized
        sanitizationOptions={PLACE_COUNTRY_SEARCH_SANITIZE_OPTIONS}
        search={query}
        setSearch={setQuery}
      />

      <LegendList
        data={filtered}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        drawDistance={hp("100%")}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyList}>
            {isLoading ? (
              <ActivityIndicator size="small" color={tint} />
            ) : query.trim() ? (
              <ThemedText type="littleText" variant="secondary">
                {t("gallery.tripSelector.noMatchingTrips")}
              </ThemedText>
            ) : (
              <>
                <ThemedText type="littleText" variant="secondary">
                  {t("gallery.tripSelector.noTripsAvailable")}
                </ThemedText>
                <ThemedText
                  type="littleText"
                  variant="secondary"
                  style={styles.emptyHint}
                >
                  {"Create a trip first to add photos"}
                </ThemedText>
              </>
            )}
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heading: {
    fontSize: hp("2.5%"),
    marginBottom: hp("0.25%"),
    textAlign: "left",
  },
  subheading: {
    marginBottom: hp("1.5%"),
    textAlign: "left",
  },
  search: {
    marginBottom: hp("1%"),
  },
  list: {
    paddingBottom: hp("4%"),
  },
  tripRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: hp("1%"),
    gap: wp("2.5%"),
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  pressed: {
    opacity: 0.75,
  },
  flag: {
    width: wp("13%"),
    height: wp("9%"),
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
  },
  flagFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  flagEmoji: {
    fontSize: hp("2%"),
  },
  tripInfo: {
    flex: 1,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  tripName: {
    fontSize: hp("1.8%"),
    textAlign: "left",
    width: "100%",
  },
  tripNameMuted: {
    fontSize: hp("1.35%"),
    fontWeight: "400",
    textAlign: "left",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("2%"),
    marginTop: hp("0.15%"),
  },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("1%"),
    paddingVertical: hp("0.25%"),
    paddingHorizontal: wp("2%"),
  },
  metaText: {
    fontWeight: "600",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: hp("1%"),
  },
  errorTitle: {
    marginTop: hp("1%"),
  },
  retryButton: {
    marginTop: hp("1%"),
    paddingHorizontal: wp("6%"),
  },
  emptyList: {
    paddingVertical: hp("4%"),
    alignItems: "center",
    gap: hp("0.5%"),
  },
  emptyHint: {
    textAlign: "center",
  },
});
