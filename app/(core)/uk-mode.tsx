import { FloatingActionFooter } from "@/components/floating-action-footer";
import { ThemedScrollView } from "@/components/themed-scroll-view";
import { ThemedSurface } from "@/components/themed-surface";
import { ThemedText } from "@/components/themed-text";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import type { UkMode } from "@/constants/regions";
import { Colors, Fonts } from "@/constants/theme";
import { useRegionPreferences } from "@/context/RegionPreferencesContext";
import {
    useAccentColor,
    useBorderColor,
    useForegroundColor,
    useInfoColor,
    useStateColor,
    useTextColor,
} from "@/hooks/use-theme-color";
import { useToast } from "@/hooks/use-toast";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { useSwitchUkMode } from "@/mutations/useCountryMutations";
import { createLogger } from "@/utils/logger";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";

const logger = createLogger("UkMode");

export default function UkModeScreen() {
  const tokens = useUiTokens();
  const router = useRouter();
  const { t } = useTranslation();
  const { preferences, setPreferences } = useRegionPreferences();
  const { showSuccess, showError } = useToast();
  const switchUkMode = useSwitchUkMode();

  const [selected, setSelected] = useState<UkMode>(preferences.ukMode);
  const isSaving = switchUkMode.isPending;

  // Theme colors
  const cardBg = useForegroundColor("primary");
  const cardBorder = useBorderColor("subtle");
  const cardElevated = useForegroundColor("secondary");
  const accentBorder = useStateColor("accentBorder");
  const accentSubtle = useStateColor("accentSubtle");
  const accentColor = useAccentColor();
  const successColor = useInfoColor("success");
  const textPrimary = useTextColor("primary");
  const textSecondary = useTextColor("secondary");
  const textTertiary = useTextColor("tertiary");

  const hasChanged = selected !== preferences.ukMode;

  const handleSave = useCallback(async () => {
    if (!hasChanged || isSaving) return;
    try {
      // Run the RPC first — renames all UK constituent rows in Supabase,
      // then save the local preference and invalidate caches on settle.
      await switchUkMode.mutateAsync(selected);
      await setPreferences({ ...preferences, ukMode: selected });
      showSuccess(t("ukMode.toasts.saved"));
      router.back();
    } catch (error) {
      logger.error("Failed to save UK mode", error);
      showError(t("ukMode.toasts.failedSave"));
    }
  }, [
    hasChanged,
    isSaving,
    switchUkMode,
    setPreferences,
    preferences,
    selected,
    showSuccess,
    showError,
    router,
  ]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          paddingHorizontal: tokens.spacing.pageXWide,
          paddingTop: tokens.spacing.lg,
          paddingBottom: hp("16%"),
        },
        eyebrow: {
          fontSize: tokens.typography.eyebrow,
          fontFamily: Fonts.bold,
          letterSpacing: 1.8,
          textTransform: "uppercase",
          marginBottom: tokens.spacing.xs,
          textAlign: "left",
        },
        headerText: {
          fontSize: tokens.typography.featureTitle,
          lineHeight: tokens.typography.subLineHeight,
          fontFamily: Fonts.bold,
          marginBottom: tokens.spacing.xs,
          textAlign: "left",
        },
        subHeaderText: {
          fontSize: tokens.typography.featureBody,
          marginBottom: tokens.spacing.xl,
          textAlign: "left",
        },
        cardRow: {
          flexDirection: "row",
          gap: tokens.spacing.sm,
        },
        cardPressable: {
          flex: 1,
        },
        card: {
          flex: 1,
          borderWidth: tokens.spacing.borderWidth,
          overflow: "hidden",
          aspectRatio: 4.15 / 5,
          justifyContent: "space-between",
          alignItems: "flex-start",
          paddingHorizontal: tokens.spacing.md,
          paddingTop: tokens.spacing.md,
          paddingBottom: tokens.spacing.md,
        },
        cardHeader: {
          width: "100%",
          flexDirection: "row",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: tokens.spacing.md,
        },
        cardModeLabel: {
          fontSize: tokens.typography.eyebrow,
          fontFamily: Fonts.semiBold,
          letterSpacing: 1.4,
          textTransform: "uppercase",
          textAlign: "left",
        },
        cardBody: {
          width: "100%",
          gap: tokens.spacing.xs,
        },
        cardTitle: {
          fontSize: tokens.typography.featureTitle,
          fontFamily: Fonts.bold,
          textAlign: "left",
          lineHeight: hp("2.85%"),
        },
        cardSubtitle: {
          fontSize: tokens.typography.stepBody,
          textAlign: "left",
          lineHeight: hp("2.2%"),
        },
        checkIndicator: {
          width: hp("3.2%"),
          height: hp("3.2%"),
          borderRadius: tokens.radius.round,
          justifyContent: "center",
          alignItems: "center",
        },
      }),
    [tokens],
  );

  const renderCard = (mode: UkMode, title: string, subtitle: string) => {
    const isSelected = selected === mode;
    return (
      <Pressable
        onPress={() => setSelected(mode)}
        style={({ pressed }) => [
          styles.cardPressable,
          pressed && !isSelected ? { opacity: 0.9 } : null,
        ]}
        accessibilityRole="radio"
        accessibilityState={{ selected: isSelected }}
        accessibilityLabel={title}
      >
        <ThemedSurface
          bordered={false}
          style={[
            styles.card,
            {
              borderRadius: tokens.radius.lg,
              backgroundColor: isSelected ? accentSubtle : cardBg,
              borderColor: isSelected ? accentBorder : cardBorder,
              shadowColor: accentColor,
              shadowOpacity: isSelected ? 0.12 : 0,
              shadowRadius: isSelected ? 12 : 0,
              shadowOffset: { width: 0, height: 6 },
              elevation: isSelected ? 3 : 0,
            },
          ]}
        >
          <View style={styles.cardHeader}>
            <ThemedText
              style={styles.cardModeLabel}
              variant={isSelected ? "secondary" : "tertiary"}
            >
              {mode === "unified"
                ? t("ukMode.unifiedModeLabel")
                : t("ukMode.splitModeLabel")}
            </ThemedText>
            <View
              style={[
                styles.checkIndicator,
                {
                  backgroundColor: isSelected ? successColor : cardElevated,
                  borderWidth: isSelected ? 0 : 1.5,
                  borderColor: isSelected ? "transparent" : cardBorder,
                },
              ]}
            >
              {isSelected ? (
                <MI
                  name="check"
                  size={hp(2.05)}
                  lightColor={Colors.light.text.inverted}
                  darkColor={Colors.dark.text.primary}
                />
              ) : null}
            </View>
          </View>

          <View style={styles.cardBody}>
            <ThemedText style={[styles.cardTitle, { color: textPrimary }]}>
              {title}
            </ThemedText>
            <ThemedText style={[styles.cardSubtitle, { color: textSecondary }]}>
              {subtitle}
            </ThemedText>
          </View>
        </ThemedSurface>
      </Pressable>
    );
  };

  return (
    <>
      <ThemedScrollView contentContainerStyle={styles.container}>
        <ThemedText style={[styles.eyebrow, { color: accentColor }]}>
          {t("ukMode.eyebrow")}
        </ThemedText>
        <ThemedText style={[styles.headerText, { color: textPrimary }]}>
          {t("ukMode.header")}
        </ThemedText>
        <ThemedText style={[styles.subHeaderText, { color: textTertiary }]}>
          {t("ukMode.subheader")}
        </ThemedText>

        <View style={styles.cardRow}>
          {renderCard(
            "unified",
            t("settings.ukMode.unified"),
            t("ukMode.unifiedSubtitle"),
          )}
          {renderCard(
            "split",
            t("settings.ukMode.countries"),
            t("ukMode.splitSubtitle"),
          )}
        </View>
      </ThemedScrollView>

      <FloatingActionFooter
        label={t("common.save")}
        onPress={handleSave}
        disabled={!hasChanged || isSaving}
        isLoading={isSaving}
        accessibilityLabel={t("ukMode.accessibility.saveLabel")}
        accessibilityHint={t("ukMode.accessibility.saveHint")}
      />
    </>
  );
}
