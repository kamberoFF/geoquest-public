import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import { useLocale } from "@/hooks/use-locale";
import {
    useAccentColor,
    useBorderColor,
    useStateColor,
} from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { GallerySection } from "@/types/Gallery";
import { formatTripDateRange, inclusiveDurationDays } from "@/utils/dates";
import { getFlag4x3 } from "@/utils/getFlag";
import { getTransportIcon } from "@/utils/transport";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";
import {
    heightPercentageToDP as hp,
    widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { ThemedText } from "../themed-text";

const FLAG_WIDTH = Math.min(wp("12%"), 48);
const FLAG_HEIGHT = Math.min(wp("9%"), 36);
const HEADER_GAP = Math.min(wp("2.5%"), 16);

type GallerySectionHeaderProps = {
  section: GallerySection;
  onPress: () => void;
};

/**
 * Left-aligned section header: flag, location/country, transport chip,
 * date range, duration, photo count. Pressable → gallery edit.
 */
export const GallerySectionHeader = React.memo(function GallerySectionHeader({
  section,
  onPress,
}: GallerySectionHeaderProps) {
  const tokens = useUiTokens();
  const { locale } = useLocale();
  const { t } = useTranslation();
  const tint = useAccentColor();
  const borderColor = useBorderColor("subtle");
  const fallbackSurface = useStateColor("pressed");
  const accentSubtle = useStateColor("accentSubtle");

  const FlagComponent = useMemo(
    () => (section.countryCode ? getFlag4x3(section.countryCode) : null),
    [section.countryCode],
  );

  const dateRange = useMemo(
    () => formatTripDateRange(section.startDate, section.endDate, locale),
    [section.startDate, section.endDate, locale],
  );

  const days = useMemo(
    () => inclusiveDurationDays(section.startDate, section.endDate),
    [section.startDate, section.endDate],
  );

  const transportIcon = getTransportIcon(section.transport);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
      accessibilityLabel={`Edit photos for ${
        section.cityName ?? section.countryName
      }`}
      accessibilityRole="button"
    >
      <View style={styles.topRow}>
        <View style={styles.titleRow}>
          {FlagComponent ? (
            <View
              style={[
                styles.flag,
                { borderColor, borderRadius: tokens.radius.sm },
              ]}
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

          <View style={styles.info}>
            <ThemedText
              type="defaultSemiBold"
              numberOfLines={1}
              style={styles.locationName}
            >
              {section.cityName ?? section.countryName}
            </ThemedText>
            {section.cityName && (
              <ThemedText
                style={styles.countryName}
                type="littleText"
                variant="secondary"
                numberOfLines={1}
              >
                {section.countryName}
              </ThemedText>
            )}
          </View>
        </View>

        <MI name="chevron-right" size={hp("2.2%")} />
      </View>

      <View style={styles.metaRow}>
        <View
          style={[
            styles.metaChip,
            { backgroundColor: accentSubtle, borderRadius: tokens.radius.sm },
          ]}
        >
          <MI
            name={transportIcon}
            size={hp("1.3%")}
            lightColor={tint}
            darkColor={tint}
          />
          <ThemedText
            type="littleText"
            style={[styles.chipText, { color: tint }]}
          >
            {dateRange}
          </ThemedText>
        </View>

        <ThemedText type="littleText" variant="secondary">
          {t("gallery.edit.daysCount", { count: days })} ·{" "}
          {t("gallery.sectionHeader.photoCount", {
            count: section.images.length,
          })}
        </ThemedText>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems: "stretch",
    paddingVertical: hp("1%"),
    paddingHorizontal: 0,
    gap: hp("0.5%"),
  },
  pressed: {
    opacity: 0.75,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: HEADER_GAP,
    flex: 1,
    minWidth: 0,
  },
  flag: {
    width: FLAG_WIDTH,
    height: FLAG_HEIGHT,
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
  },
  flagFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  flagEmoji: {
    fontSize: hp("1.8%"),
  },
  info: {
    flexShrink: 1,
    justifyContent: "center",
    gap: hp("0.15%"),
  },
  locationName: {
    fontSize: hp("1.8%"),
    textAlign: "left",
  },
  countryName: {
    textAlign: "left",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("2%"),
    flexWrap: "wrap",
  },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("1%"),
    paddingVertical: hp("0.2%"),
    paddingHorizontal: wp("2%"),
  },
  chipText: {
    fontWeight: "600",
    fontSize: hp("1.3%"),
  },
});
