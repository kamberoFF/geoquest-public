import { GeoQuestLogo } from "@/components/geoquest-logo";
import { ThemedText } from "@/components/themed-text";
import { LEGAL_ROUTES } from "@/constants/links";
import { Fonts } from "@/constants/theme";
import {
    LocalizationProvider,
    useLocalization,
} from "@/context/LocalizationContext";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { useAccentColor, useBorderColor } from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import "@/lib/i18n";
import {
    Nunito_200ExtraLight,
    Nunito_200ExtraLight_Italic,
    Nunito_300Light,
    Nunito_300Light_Italic,
    Nunito_400Regular,
    Nunito_400Regular_Italic,
    Nunito_500Medium,
    Nunito_500Medium_Italic,
    Nunito_600SemiBold,
    Nunito_600SemiBold_Italic,
    Nunito_700Bold,
    Nunito_700Bold_Italic,
    Nunito_800ExtraBold,
    Nunito_800ExtraBold_Italic,
    Nunito_900Black,
    Nunito_900Black_Italic,
} from "@expo-google-fonts/nunito";
import {
    DarkTheme,
    DefaultTheme,
    ThemeProvider as NavigationThemeProvider,
} from "@react-navigation/native";
import { inject } from "@vercel/analytics";
import { injectSpeedInsights } from "@vercel/speed-insights";
import { useFonts } from "expo-font";
import { Href, Link, Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import {
    heightPercentageToDP as hp,
    widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { LoadingScreen } from "@/components/loading-screen";
import { ThemedScrollView } from "@/components/themed-scroll-view";
import { ThemedView } from "@/components/themed-view";

// ============================================================================
// Responsive helper
// ============================================================================

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== "undefined")
      return window.matchMedia("(max-width: 768px)").matches;
    return Dimensions.get("window").width < 768;
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const mediaQuery = window.matchMedia("(max-width: 768px)");
      const handler = (e: MediaQueryListEvent | MediaQueryList) =>
        setIsMobile(e.matches);

      // Some browsers use ancient API
      if (mediaQuery.addListener) mediaQuery.addListener(handler);
      else mediaQuery.addEventListener("change", handler as any);

      setIsMobile(mediaQuery.matches);

      return () => {
        if (mediaQuery.removeListener) mediaQuery.removeListener(handler);
        else mediaQuery.removeEventListener("change", handler as any);
      };
    } else {
      const sub = Dimensions.addEventListener("change", ({ window: w }) =>
        setIsMobile(w.width < 768),
      );
      return () => sub.remove();
    }
  }, []);

  return isMobile;
}

// ============================================================================
// Locale Switcher
// ============================================================================

function LocaleSwitcher() {
  const { locale, setLocale } = useLocalization();
  const { t } = useTranslation();
  const accent = useAccentColor();
  const [isPending, setIsPending] = useState(false);

  const handleToggle = async () => {
    if (isPending) return;
    setIsPending(true);
    try {
      await setLocale(locale === "en" ? "bg" : "en");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Pressable
      onPress={handleToggle}
      disabled={isPending}
      accessibilityRole="button"
      accessibilityLabel={t("web.nav.languageSwitcherLabel")}
    >
      <ThemedText
        variant="secondary"
        style={[
          switcherStyles.label,
          { color: accent },
          isPending && switcherStyles.dimmed,
        ]}
      >
        {locale === "en" ? "EN" : "БГ"}
      </ThemedText>
    </Pressable>
  );
}

const switcherStyles = StyleSheet.create({
  label: {
    fontSize: hp(1.75),
    fontFamily: Fonts.semiBold,
  },
  dimmed: {
    opacity: 0.5,
  },
});

// ============================================================================
// Navbar
// ============================================================================

function WebNavbar() {
  const { t } = useTranslation();
  const borderColor = useBorderColor("subtle");
  const accent = useAccentColor();
  const isMobile = useIsMobile();
  const layout = useUiTokens();

  return (
    <ThemedView
      style={[
        navStyles.bar,
        {
          borderBottomColor: borderColor,
          paddingHorizontal: layout.spacing.webPageX,
          position: "sticky",
          top: 0,
          zIndex: 100,
        },
      ]}
    >
      {/* Left: Logo + Wordmark */}
      <Link href="/" asChild>
        <Pressable
          style={navStyles.brand}
          accessibilityRole="link"
          accessibilityLabel={t("web.nav.homeLabel")}
        >
          <GeoQuestLogo size={hp(3.5)} color={accent} />
          <Text style={[navStyles.wordmark, { color: accent }]}>GeoQuest</Text>
        </Pressable>
      </Link>

      {/* Right: Nav links (desktop only) + locale toggle */}
      <View style={navStyles.links}>
        {!isMobile && (
          <>
            <Link href={LEGAL_ROUTES.termsOfService as Href} asChild>
              <Pressable accessibilityRole="link">
                <ThemedText variant="secondary" style={navStyles.navLink}>
                  {t("web.nav.terms")}
                </ThemedText>
              </Pressable>
            </Link>
            <Link href={LEGAL_ROUTES.privacyPolicy as Href} asChild>
              <Pressable accessibilityRole="link">
                <ThemedText variant="secondary" style={navStyles.navLink}>
                  {t("web.nav.privacy")}
                </ThemedText>
              </Pressable>
            </Link>
            <Link href={LEGAL_ROUTES.contact as Href} asChild>
              <Pressable accessibilityRole="link">
                <ThemedText variant="secondary" style={navStyles.navLink}>
                  {t("web.nav.contact")}
                </ThemedText>
              </Pressable>
            </Link>
          </>
        )}
        <LocaleSwitcher />
      </View>
    </ThemedView>
  );
}

const navStyles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: hp(8),
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp(1),
  },
  wordmark: {
    fontSize: hp(2.25),
    fontFamily: Fonts.extraBold,
    letterSpacing: 0.25,
  },
  links: {
    flexDirection: "row",
    gap: wp(2),
    alignItems: "center",
  },
  navLink: {
    fontSize: hp(1.75),
    fontFamily: Fonts.semiBold,
  },
});

// ============================================================================
// Footer
// ============================================================================

function WebFooter() {
  const { t } = useTranslation();
  const borderColor = useBorderColor("subtle");
  const accent = useAccentColor();
  const isMobile = useIsMobile();
  const layout = useUiTokens();

  const currentYear = new Date().getFullYear();

  return (
    <ThemedView
      style={[
        footerStyles.container,
        {
          borderTopColor: borderColor,
          paddingHorizontal: layout.spacing.webPageX,
        },
      ]}
    >
      <View
        style={[
          footerStyles.inner,
          { flexDirection: isMobile ? "column" : "row" },
        ]}
      >
        {/* Left: Brand */}
        <View style={footerStyles.brandCol}>
          <View style={footerStyles.brandRow}>
            <GeoQuestLogo size={hp(3.5)} color={accent} />
            <Text style={[footerStyles.wordmark, { color: accent }]}>
              GeoQuest
            </Text>
          </View>
          <ThemedText variant="tertiary" style={footerStyles.copyright}>
            {t("web.footer.copyright", { year: currentYear })}
          </ThemedText>
        </View>

        {/* Right: Links */}
        <View
          style={[
            footerStyles.linksRow,
            {
              marginTop: isMobile ? hp(2) : 0,
              flexDirection: isMobile ? "column" : "row",
            },
          ]}
        >
          <Link href={LEGAL_ROUTES.termsOfService as Href} asChild>
            <Pressable accessibilityRole="link">
              <ThemedText variant="secondary" style={footerStyles.link}>
                {t("web.footer.terms")}
              </ThemedText>
            </Pressable>
          </Link>
          <Link href={LEGAL_ROUTES.privacyPolicy as Href} asChild>
            <Pressable accessibilityRole="link">
              <ThemedText variant="secondary" style={footerStyles.link}>
                {t("web.footer.privacy")}
              </ThemedText>
            </Pressable>
          </Link>
          <Link href={LEGAL_ROUTES.contact as Href} asChild>
            <Pressable accessibilityRole="link">
              <ThemedText variant="secondary" style={footerStyles.link}>
                {t("web.footer.contact")}
              </ThemedText>
            </Pressable>
          </Link>
        </View>
      </View>
    </ThemedView>
  );
}

const footerStyles = StyleSheet.create({
  container: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingVertical: hp(4),
  },
  inner: {
    maxWidth: 1120,
    width: "100%",
    alignSelf: "center",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brandCol: {
    gap: hp(2),
    alignItems: "center",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp(1),
  },
  wordmark: {
    fontSize: hp(2),
    fontFamily: Fonts.extraBold,
    letterSpacing: 0.25,
  },
  copyright: {
    fontSize: hp(1.5),
    fontFamily: Fonts.regular,
  },
  linksRow: {
    flexDirection: "row",
    gap: wp(2),
    flexWrap: "wrap",
  },
  link: {
    fontSize: hp(1.75),
    fontFamily: Fonts.semiBold,
  },
});

// ============================================================================
// Navigation — wraps all web screens with navbar + scrollable content + footer
// ============================================================================

function WebNavigation() {
  const { resolvedTheme } = useTheme();
  // Using background color on outer scrollview ensures overscroll on macOS matches theme

  return (
    <NavigationThemeProvider
      value={resolvedTheme === "dark" ? DarkTheme : DefaultTheme}
    >
      <ThemedScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <WebNavbar />
        <View style={{ flex: 1 }}>
          <Slot />
        </View>
        <WebFooter />
      </ThemedScrollView>
      <StatusBar style={resolvedTheme === "dark" ? "light" : "dark"} />
    </NavigationThemeProvider>
  );
}

// ============================================================================
// Bootstrap
// ============================================================================

function WebBootstrap() {
  const [fontsLoaded] = useFonts({
    Nunito_200ExtraLight,
    Nunito_300Light,
    Nunito_400Regular,
    Nunito_500Medium,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Nunito_900Black,
    Nunito_200ExtraLight_Italic,
    Nunito_300Light_Italic,
    Nunito_400Regular_Italic,
    Nunito_500Medium_Italic,
    Nunito_600SemiBold_Italic,
    Nunito_700Bold_Italic,
    Nunito_800ExtraBold_Italic,
    Nunito_900Black_Italic,
  });
  const { isLoaded: localeLoaded } = useLocalization();

  if (!fontsLoaded || !localeLoaded) {
    return <LoadingScreen />;
  }

  return <WebNavigation />;
}

// ============================================================================
// Root Layout
// ============================================================================

export default function WebRootLayout() {
  inject();
  injectSpeedInsights();

  return (
    <ThemeProvider>
      <LocalizationProvider>
        <SafeAreaProvider>
          <WebBootstrap />
        </SafeAreaProvider>
      </LocalizationProvider>
    </ThemeProvider>
  );
}
