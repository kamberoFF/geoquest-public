import { ThemedButton } from "@/components/button";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import { Fonts } from "@/constants/theme";
import { useBackgroundColor, useTextColor } from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { Stack, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

export default function CoreLayout() {
  const { t } = useTranslation();
  const tokens = useUiTokens();
  const textColor = useTextColor();
  const bgColor = useBackgroundColor();
  const router = useRouter();
  const commonHeaderOptions = {
    headerShown: true,
    headerStyle: {
      backgroundColor: bgColor,
    },
    headerTintColor: textColor,
    headerShadowVisible: false,
    headerTitleStyle: {
      fontFamily: Fonts.bold,
      fontSize: tokens.typography.header,
      fontWeight: "700" as const,
    },
  };

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="(tabs)"
        options={{ headerShown: false, headerBackTitle: "" }}
      />
      <Stack.Screen name="trip-details" options={commonHeaderOptions} />
      <Stack.Screen
        name="trips-metrics"
        options={{
          ...commonHeaderOptions,
          title: t("nav.tripsPassport"),
        }}
      />
      <Stack.Screen
        name="country-metrics"
        options={{
          ...commonHeaderOptions,
          title: t("nav.countryMetrics"),
        }}
      />
      <Stack.Screen
        name="track"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="visited-countries-list"
        options={{
          ...commonHeaderOptions,
          title: t("nav.visitedCountries"),
          headerRight: () => (
            <ThemedButton
              variant="unstyled"
              onPress={() => router.push("/(core)/track")}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={t("nav.addCountry")}
            >
              <MI name="add" />
            </ThemedButton>
          ),
        }}
      />
      <Stack.Screen
        name="select-country"
        options={{
          ...commonHeaderOptions,
          title: t("nav.selectCountry"),
        }}
      />
      <Stack.Screen name="gallery-edit" options={commonHeaderOptions} />
      <Stack.Screen
        name="uk-mode"
        options={{ ...commonHeaderOptions, title: t("nav.unitedKingdom") }}
      />
      <Stack.Screen
        name="disputed-territories"
        options={{
          ...commonHeaderOptions,
          title: t("nav.disputedTerritories"),
        }}
      />
      <Stack.Screen
        name="counting-continents"
        options={{ ...commonHeaderOptions, title: t("nav.countingContinents") }}
      />
    </Stack>
  );
}
