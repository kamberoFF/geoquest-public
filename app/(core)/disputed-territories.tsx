import { FloatingActionFooter } from "@/components/floating-action-footer";
import { ThemedScrollView } from "@/components/themed-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import {
    DISPUTED_TERRITORIES,
    type DisputedTerritoryKey,
} from "@/constants/regions";
import { Colors, Fonts } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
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
import { getSupabaseClient } from "@/lib/supabase";
import { createLogger } from "@/utils/logger";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Fragment, useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";

const logger = createLogger("DisputedTerritories");

const territoryEntries = Object.entries(DISPUTED_TERRITORIES) as [
  DisputedTerritoryKey,
  (typeof DISPUTED_TERRITORIES)[DisputedTerritoryKey],
][];

export default function DisputedTerritoriesScreen() {
  const tokens = useUiTokens();
  const router = useRouter();
  const { preferences, setPreferences } = useRegionPreferences();
  const { showSuccess, showError } = useToast();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [localState, setLocalState] = useState<
    Record<DisputedTerritoryKey, string>
  >(() => ({ ...preferences.disputedTerritories }));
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
    const current = preferences.disputedTerritories;
    return territoryEntries.some(([key]) => current[key] !== localState[key]);
  }, [preferences.disputedTerritories, localState]);

  const handleChipPress = useCallback(
    (key: DisputedTerritoryKey, iso3: string) => {
      setLocalState((prev) => ({ ...prev, [key]: iso3 }));
    },
    [],
  );

  const handleSave = useCallback(async () => {
    if (!hasChanged || isSaving || !user) return;
    setIsSaving(true);
    try {
      const supabase = getSupabaseClient();
      const current = preferences.disputedTerritories;

      // Call RPC for each territory that actually changed
      const changedKeys = territoryEntries
        .filter(([key]) => current[key] !== localState[key])
        .map(([key]) => key);

      for (const key of changedKeys) {
        const newIso3 = localState[key];
        const territory = DISPUTED_TERRITORIES[key];
        const claimant = territory.claimants.find((c) => c.iso3 === newIso3);
        if (!claimant) continue;

        const { error } = await supabase.rpc("switch_disputed_territory", {
          p_user_id: user.id,
          p_territory_id: key,
          p_new_iso_a3: claimant.iso3,
          p_new_iso_a2: claimant.iso2,
          p_new_name: claimant.name,
        });

        if (error) {
          logger.error(`RPC failed for ${key}:`, error.message);
          throw error;
        }
      }

      // Save local preferences
      await setPreferences({
        ...preferences,
        disputedTerritories: localState,
      });

      // Invalidate affected queries
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["unique-places"] }),
        queryClient.invalidateQueries({ queryKey: ["trips"] }),
      ]);

      showSuccess(t("disputedTerritories.saved"));
      router.back();
    } catch (error) {
      logger.error("Failed to save disputed territory preferences", error);
      showError(t("disputedTerritories.failedSave"));
    } finally {
      setIsSaving(false);
    }
  }, [
    hasChanged,
    isSaving,
    user,
    setPreferences,
    preferences,
    localState,
    showSuccess,
    showError,
    router,
    queryClient,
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
          paddingHorizontal: tokens.spacing.sm,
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
          {t("disputedTerritories.header")}
        </ThemedText>
        <ThemedText variant="tertiary" style={styles.subHeaderText}>
          {t("disputedTerritories.subheader")}
        </ThemedText>

        {territoryEntries.map(([key, territory]) => (
          <View key={key}>
            <View style={styles.territorySection}>
              <ThemedText style={styles.territoryLabel}>
                {locale === "bg" ? territory.name_bg : territory.name}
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
                {territory.claimants.map((claimant, index) => {
                  const isSelected = localState[key] === claimant.iso3;
                  return (
                    <Fragment key={claimant.iso3}>
                      {index > 0 ? (
                        <View
                          style={[
                            styles.optionDivider,
                            { backgroundColor: cardBorder },
                          ]}
                        />
                      ) : null}
                      <Pressable
                        onPress={() => handleChipPress(key, claimant.iso3)}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: isSelected }}
                        accessibilityLabel={`${
                          locale === "bg" ? claimant.name_bg : claimant.name
                        } for ${
                          locale === "bg" ? territory.name_bg : territory.name
                        }`}
                        style={({ pressed }) => [
                          styles.optionPressable,
                          isSelected ? { backgroundColor: accentSubtle } : null,
                          pressed ? { opacity: isSelected ? 0.92 : 0.8 } : null,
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
                          >
                            {locale === "bg" ? claimant.name_bg : claimant.name}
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
        accessibilityLabel={t("disputedTerritories.accessibility.save")}
        accessibilityHint={t("disputedTerritories.accessibility.saveHint")}
      />
    </>
  );
}
