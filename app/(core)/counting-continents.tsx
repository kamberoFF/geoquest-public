import { FloatingActionFooter } from "@/components/floating-action-footer";
import { ThemedScrollView } from "@/components/themed-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import {
  TRANSCONTINENTAL_COUNTRIES,
  type TranscontinentalKey,
} from "@/constants/regions";
import { Colors, Fonts } from "@/constants/theme";
import { useRegionPreferences } from "@/context/RegionPreferencesContext";
import { useLocale } from "@/hooks/use-locale";
import {
  useAccentColor,
  useBorderColor,
  useForegroundColor,
  useStateColor,
  useTextColor,
} from "@/hooks/use-theme-color";
import { useToast } from "@/hooks/use-toast";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { createLogger } from "@/utils/logger";
import { useRouter } from "expo-router";
import { Fragment, useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";

const logger = createLogger("CountingContinents");

const countryEntries = Object.entries(TRANSCONTINENTAL_COUNTRIES) as [
  TranscontinentalKey,
  (typeof TRANSCONTINENTAL_COUNTRIES)[TranscontinentalKey],
][];

const CONTINENT_LABEL_KEYS: Record<string, string> = {
  "North America": "countingContinents.continentLabels.northAmerica",
  "South America": "countingContinents.continentLabels.southAmerica",
  Europe: "countingContinents.continentLabels.europe",
  Asia: "countingContinents.continentLabels.asia",
  Africa: "countingContinents.continentLabels.africa",
  Both: "countingContinents.continentLabels.both",
};

function getContinentOptionLabel(
  continent: string,
  translate: (key: string) => string,
): string {
  const key = CONTINENT_LABEL_KEYS[continent];
  return key ? translate(key) : continent;
}

export default function CountingContinentsScreen() {
  const tokens = useUiTokens();
  const router = useRouter();
  const { preferences, setPreferences } = useRegionPreferences();
  const { showSuccess, showError } = useToast();
  const { t } = useTranslation();
  const { locale } = useLocale();

  const [localState, setLocalState] = useState<
    Record<TranscontinentalKey, string>
  >(() => ({ ...preferences.transcontinentalCountries }));
  const [isSaving, setIsSaving] = useState(false);

  // Theme colors
  const cardBorder = useBorderColor("subtle");
  const railBg = useForegroundColor("secondary");
  const optionIdleIndicatorBg = useForegroundColor("primary");
  const accentColor = useAccentColor();
  const accentSubtle = useStateColor("accentSubtle");
  const successColor = Colors.info.success;
  const textSecondary = useTextColor("secondary");

  const hasChanged = useMemo(() => {
    const current = preferences.transcontinentalCountries;
    return countryEntries.some(([key]) => current[key] !== localState[key]);
  }, [preferences.transcontinentalCountries, localState]);

  const handleChipPress = useCallback(
    (key: TranscontinentalKey, continent: string) => {
      setLocalState((prev) => ({ ...prev, [key]: continent }));
    },
    [],
  );

  const handleSave = useCallback(async () => {
    if (!hasChanged || isSaving) return;
    setIsSaving(true);
    try {
      await setPreferences({
        ...preferences,
        transcontinentalCountries: localState,
      });

      showSuccess(t("countingContinents.saved"));
      router.back();
    } catch (error) {
      logger.error("Failed to save continent preferences", error);
      showError(t("countingContinents.failedSave"));
    } finally {
      setIsSaving(false);
    }
  }, [
    hasChanged,
    isSaving,
    setPreferences,
    preferences,
    localState,
    showSuccess,
    showError,
    router,
    t,
  ]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          paddingHorizontal: tokens.spacing.pageXWide,
          paddingTop: tokens.spacing.lg,
          paddingBottom: hp("19%"),
        },
        headerText: {
          fontSize: tokens.typography.sub,
          lineHeight: tokens.typography.subLineHeight,
          fontFamily: Fonts.regular,
          marginBottom: tokens.spacing.xs,
          textAlign: "left",
        },
        subHeaderText: {
          fontSize: tokens.typography.featureBody,
          marginBottom: tokens.spacing.xl,
          textAlign: "left",
        },
        territorySection: {
          paddingVertical: tokens.spacing.md,
        },
        territoryLabel: {
          fontSize: tokens.typography.featureTitle,
          fontFamily: Fonts.bold,
          marginBottom: tokens.spacing.sm,
          textAlign: "left",
        },
        optionRail: {
          flexDirection: "row",
          alignItems: "stretch",
          overflow: "hidden",
        },
        optionPressable: {
          flex: 1,
          minHeight: tokens.size.controlHeight,
          justifyContent: "center",
        },
        optionContent: {
          flexDirection: "row",
          paddingHorizontal: tokens.spacing.xs,
          paddingVertical: tokens.spacing.sm,
          justifyContent: "center",
          alignItems: "center",
        },
        optionDivider: {
          width: StyleSheet.hairlineWidth,
        },
        optionIndicator: {
          width: hp("2.25%"),
          height: hp("2.25%"),
          borderRadius: tokens.radius.round,
          justifyContent: "center",
          alignItems: "center",
          marginRight: tokens.spacing.md,
        },
        optionText: {
          fontSize: tokens.typography.buttonLabel,
          fontFamily: Fonts.semiBold,
          textAlign: "center",
        },
        divider: {
          height: StyleSheet.hairlineWidth,
        },
      }),
    [tokens],
  );

  return (
    <>
      <ThemedScrollView contentContainerStyle={styles.container}>
        <ThemedText variant="secondary" style={styles.headerText}>
          {t("countingContinents.header")}
        </ThemedText>
        <ThemedText variant="tertiary" style={styles.subHeaderText}>
          {t("countingContinents.subheader")}
        </ThemedText>

        {countryEntries.map(([key, country]) => (
          <View key={key}>
            <View style={styles.territorySection}>
              <ThemedText style={styles.territoryLabel}>
                {locale === "bg" ? country.name_bg : country.name}
              </ThemedText>
              <View
                style={[
                  styles.optionRail,
                  {
                    borderRadius: tokens.radius.lg,
                    borderWidth: tokens.spacing.borderWidth,
                    borderColor: cardBorder,
                    backgroundColor: railBg,
                  },
                ]}
              >
                {country.continents.map((continent, index) => {
                  const isSelected = localState[key] === continent;
                  return (
                    <Fragment key={continent}>
                      {index > 0 ? (
                        <View
                          style={[
                            styles.optionDivider,
                            { backgroundColor: cardBorder },
                          ]}
                        />
                      ) : null}
                      <Pressable
                        onPress={() => handleChipPress(key, continent)}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: isSelected }}
                        accessibilityLabel={`${continent} for ${
                          locale === "bg" ? country.name_bg : country.name
                        }`}
                        style={({ pressed }) => [
                          styles.optionPressable,
                          isSelected ? { backgroundColor: accentSubtle } : null,
                          pressed ? { opacity: isSelected ? 0.9 : 0.8 } : null,
                        ]}
                      >
                        <View style={styles.optionContent}>
                          <View
                            style={[
                              styles.optionIndicator,
                              {
                                backgroundColor: isSelected
                                  ? successColor
                                  : optionIdleIndicatorBg,
                                borderWidth: isSelected ? 0 : 1.5,
                                borderColor: isSelected
                                  ? "transparent"
                                  : cardBorder,
                                ...(key === "PAN" &&
                                index < country.continents.length - 1
                                  ? { marginRight: tokens.spacing.xs }
                                  : null),
                              },
                            ]}
                          >
                            {isSelected ? (
                              <MI
                                name="check"
                                size={hp(1.45)}
                                lightColor={Colors.light.text.inverted}
                                darkColor={Colors.dark.text.primary}
                              />
                            ) : null}
                          </View>
                          <ThemedText
                            style={[
                              styles.optionText,
                              {
                                color: isSelected ? accentColor : textSecondary,
                              },
                            ]}
                            numberOfLines={2}
                          >
                            {getContinentOptionLabel(
                              continent,
                              t as (key: string) => string,
                            )}
                          </ThemedText>
                        </View>
                      </Pressable>
                    </Fragment>
                  );
                })}
              </View>
            </View>
            <View style={[styles.divider, { backgroundColor: cardBorder }]} />
          </View>
        ))}
      </ThemedScrollView>

      <FloatingActionFooter
        label={t("common.save")}
        onPress={handleSave}
        disabled={!hasChanged || isSaving}
        isLoading={isSaving}
        accessibilityLabel={t("countingContinents.accessibility.save")}
        accessibilityHint={t("countingContinents.accessibility.saveHint")}
      />
    </>
  );
}
