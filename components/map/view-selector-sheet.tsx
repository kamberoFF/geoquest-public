import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import { Fonts } from "@/constants/theme";
import { useLocale } from "@/hooks/use-locale";
import {
  useAccentColor,
  useBackgroundColor,
  useBorderColor,
  useEffectColor,
  useForegroundColor,
  useStateColor,
  useTextColor,
} from "@/hooks/use-theme-color";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import React, { useCallback, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";

export type MapViewMode = "world" | "cities";

type Props = {
  visible: boolean;
  currentMode: MapViewMode;
  onSelectMode: (mode: MapViewMode) => void;
  onClose: () => void;
};

/**
 * View selector bottom sheet using @gorhom/bottom-sheet.
 * Lets the user toggle between World and Cities map mode.
 */
export function ViewSelectorSheet({
  visible,
  currentMode,
  onSelectMode,
  onClose,
}: Props) {
  const { t } = useTranslation();
  const { locale } = useLocale();
  const sheetRef = useRef<BottomSheet>(null);
  const panelBackground = useBackgroundColor("primary");
  const surfaceBackground = useForegroundColor("secondary");
  const subtleBorder = useBorderColor("subtle");
  const defaultBorder = useBorderColor("default");
  const activeBorder = useBorderColor("interactive");
  const pressedSurface = useStateColor("pressed");
  const selectedSurface = useStateColor("accentSubtle");
  const selectedBadgeSurface = useStateColor("accentMuted");
  const selectedBadgeBorder = useStateColor("accentBorder");
  const primaryText = useTextColor("primary");
  const secondaryText = useTextColor("secondary");
  const accent = useAccentColor();
  const handleColor = defaultBorder;
  const shadowColor = useEffectColor("shadow");

  // Bulgarian title wraps to two lines — allocate extra height
  const snapPoints = useMemo(
    () => [locale === "bg" ? hp(38) : hp(36)],
    [locale],
  );

  const viewOptions = useMemo(
    () => [
      {
        mode: "world" as MapViewMode,
        label: t("map.viewSelector.worldLabel"),
        description: t("map.viewSelector.worldDescription"),
        icon: "language" as const,
      },
      {
        mode: "cities" as MapViewMode,
        label: t("map.viewSelector.citiesLabel"),
        description: t("map.viewSelector.citiesDescription"),
        icon: "location-city" as const,
      },
    ],
    [t],
  );

  const handleSheetChange = useCallback(
    (index: number) => {
      if (index === -1) onClose();
    },
    [onClose],
  );

  if (!visible) return null;

  return (
    <BottomSheet
      ref={sheetRef}
      index={0}
      snapPoints={snapPoints}
      onChange={handleSheetChange}
      enablePanDownToClose
      enableDynamicSizing={false}
      backgroundStyle={[
        styles.sheetBackground,
        { backgroundColor: panelBackground },
      ]}
      handleIndicatorStyle={[
        styles.handleIndicator,
        { backgroundColor: handleColor },
      ]}
      style={[styles.sheetShadow, { zIndex: 111, shadowColor }]}
    >
      <BottomSheetView style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.eyebrow, { color: secondaryText }]}>
            {t("map.viewSelector.eyebrow")}
          </Text>
          <Text style={[styles.title, { color: primaryText }]}>
            {t("map.viewSelector.title")}
          </Text>
        </View>

        <View style={styles.optionStack}>
          {viewOptions.map((option) => {
            const isSelected = option.mode === currentMode;
            const optionIconColor = isSelected ? accent : primaryText;

            return (
              <Pressable
                key={option.mode}
                style={({ pressed }) => [
                  styles.optionRow,
                  {
                    backgroundColor: isSelected
                      ? selectedSurface
                      : surfaceBackground,
                    borderColor: isSelected ? activeBorder : defaultBorder,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
                onPress={() => {
                  onSelectMode(option.mode);
                  onClose();
                }}
                accessibilityRole="button"
                accessibilityLabel={option.label}
                accessibilityHint={option.description}
                accessibilityState={{ selected: isSelected }}
                testID={`map-view-option-${option.mode}`}
              >
                <View
                  style={[
                    styles.leadingBadge,
                    {
                      backgroundColor: isSelected
                        ? selectedBadgeSurface
                        : pressedSurface,
                      borderColor: isSelected
                        ? selectedBadgeBorder
                        : subtleBorder,
                    },
                  ]}
                >
                  <MI
                    name={option.icon}
                    size={Math.min(hp("2.5%"), 22)}
                    lightColor={optionIconColor}
                    darkColor={optionIconColor}
                  />
                </View>

                <View style={styles.textBlock}>
                  <Text style={[styles.optionLabel, { color: primaryText }]}>
                    {option.label}
                  </Text>
                  <Text
                    style={[styles.optionDescription, { color: secondaryText }]}
                    numberOfLines={1}
                  >
                    {option.description}
                  </Text>
                </View>
                {isSelected ? (
                  <View
                    style={[styles.activeBar, { backgroundColor: accent }]}
                  />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetBackground: {
    borderTopLeftRadius: hp("3%"),
    borderTopRightRadius: hp("3%"),
  },
  sheetShadow: {
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
  },
  handleIndicator: {
    width: Math.min(wp("12%"), 48),
    height: 5,
    borderRadius: 3,
    marginTop: hp(0.5),
  },
  content: {
    paddingBottom: hp("4%"),
    paddingHorizontal: Math.min(wp("4%"), 24),
  },
  header: {
    marginBottom: hp("2%"),
    marginTop: hp("1.5%"),
  },
  eyebrow: {
    fontFamily: Fonts.bold,
    fontSize: Math.min(hp("1%"), 11),
    letterSpacing: 1.2,
    marginBottom: hp("0.5%"),
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: Math.min(hp("2.5%"), 22),
  },
  optionStack: {
    gap: hp("1.25%"),
  },
  optionRow: {
    minHeight: Math.min(hp("10.5%"), 90),
    borderWidth: 1,
    borderRadius: hp("2%"),
    paddingHorizontal: Math.min(wp("4%"), 24),
    paddingVertical: hp("2%"),
    flexDirection: "row",
    alignItems: "center",
    position: "relative",
    overflow: "hidden",
  },
  leadingBadge: {
    width: Math.min(hp("5.5%"), 48),
    height: Math.min(hp("5.5%"), 48),
    borderRadius: hp("2%"),
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Math.min(wp("4%"), 16),
  },
  textBlock: {
    flex: 1,
    paddingRight: Math.min(wp("4%"), 24),
  },
  optionLabel: {
    fontFamily: Fonts.bold,
    fontSize: Math.min(hp("2%"), 18),
  },
  optionDescription: {
    fontFamily: Fonts.regular,
    fontSize: Math.min(hp("1.75%"), 16),
  },
  activeBar: {
    position: "absolute",
    left: 0,
    top: hp("2%"),
    bottom: hp("2%"),
    width: 3,
  },
});
