import { ExternalLink } from "@/components/external-link";
import { GeoQuestLogo } from "@/components/geoquest-logo";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import {
  LEGAL_ROUTES,
  SUPPORT_EMAIL,
  SUPPORT_EMAIL_MAILTO_URL,
} from "@/constants/links";
import { Colors, Fonts } from "@/constants/theme";
import {
  useAccentColor,
  useBorderColor,
  useForegroundColor,
} from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { Href, Link } from "expo-router";
import Head from "expo-router/head";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  Animated,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

function useFadeInUp(delay = 0) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    const t = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 450,
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 450,
          useNativeDriver: Platform.OS !== "web",
        }),
      ]).start();
    }, delay);
    return () => clearTimeout(t);
  }, [delay, opacity, translateY]);

  return { opacity, transform: [{ translateY }] };
}

export default function Contact() {
  const { t } = useTranslation();
  const accent = useAccentColor();
  const cardBg = useForegroundColor("primary");
  const borderSubtle = useBorderColor("subtle");
  const borderInteractive = useBorderColor("interactive");

  const tokens = useUiTokens();

  const logoAnim = useFadeInUp(0);
  const headerAnim = useFadeInUp(80);
  const cardAnim = useFadeInUp(160);
  const infoAnim = useFadeInUp(240);

  return (
    <>
      <Head>
        <title>{t("web.contact.pageTitle")}</title>
        <meta name="description" content={t("web.contact.metaDescription")} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <ThemedView
        style={[
          styles.root,
          {
            paddingVertical: tokens.spacing.sectionV,
            paddingHorizontal: tokens.spacing.webPageX,
          },
        ]}
      >
        <View style={[styles.container, { gap: tokens.spacing.gapMd }]}>
          {/* Logo */}
          <Animated.View style={logoAnim}>
            <GeoQuestLogo
              size={Platform.OS === "web" && tokens.isDesktop ? 64 : 48}
              color={accent}
            />
          </Animated.View>

          {/* Header */}
          <Animated.View
            style={[headerAnim, styles.header, { gap: tokens.spacing.gapXs }]}
          >
            <ThemedText
              style={[
                styles.title,
                {
                  fontSize: tokens.typography.section,
                  lineHeight: tokens.typography.sectionLineHeight,
                },
              ]}
            >
              {t("web.contact.title")}
            </ThemedText>
            <ThemedText
              variant="secondary"
              style={[
                styles.subtitle,
                {
                  fontSize: tokens.typography.sub,
                  lineHeight: tokens.typography.subLineHeight,
                },
              ]}
            >
              {t("web.contact.subtitle")}
            </ThemedText>
          </Animated.View>

          {/* Email Card */}
          <Animated.View
            style={[
              cardAnim,
              styles.card,
              {
                backgroundColor: cardBg,
                borderColor: borderSubtle,
                padding: tokens.spacing.cardPadding,
                gap: tokens.spacing.gapSm,
              },
            ]}
          >
            <ThemedText
              variant="tertiary"
              style={[
                styles.cardEyebrow,
                { fontSize: tokens.typography.eyebrow },
              ]}
            >
              {t("web.contact.eyebrow")}
            </ThemedText>
            <ThemedText
              style={[
                styles.cardHeading,
                { fontSize: tokens.typography.headerProminent },
              ]}
            >
              {t("web.contact.cardHeading")}
            </ThemedText>
            <ThemedText
              variant="secondary"
              style={[
                styles.cardBody,
                {
                  fontSize: tokens.typography.sub,
                  lineHeight: tokens.typography.subLineHeight,
                },
              ]}
            >
              {t("web.contact.cardBodyPrefix")}{" "}
              <ThemedText style={styles.highlight}>
                {t("web.contact.cardBodyHighlight")}
              </ThemedText>
              .
            </ThemedText>

            <ExternalLink href={SUPPORT_EMAIL_MAILTO_URL} asChild>
              <TouchableOpacity
                activeOpacity={0.85}
                style={{
                  ...styles.emailButton,
                  backgroundColor: accent,
                  borderRadius: tokens.radius.pill,
                  paddingVertical: tokens.spacing.buttonPaddingV,
                  paddingHorizontal: tokens.spacing.buttonPaddingH * 3,
                  marginTop: tokens.spacing.gapSm,
                }}
                accessibilityRole="link"
                accessibilityLabel={`Send email to ${SUPPORT_EMAIL}`}
              >
                <ThemedText
                  textColors={{
                    light: Colors.light.text.inverted,
                    dark: Colors.dark.text.primary,
                  }}
                  style={[
                    styles.emailButtonText,
                    { fontSize: tokens.typography.buttonLabel },
                  ]}
                >
                  {SUPPORT_EMAIL}
                </ThemedText>
              </TouchableOpacity>
            </ExternalLink>
          </Animated.View>

          {/* Info row */}
          <Animated.View
            style={[
              infoAnim,
              styles.infoRow,
              {
                borderTopColor: borderSubtle,
                paddingTop: tokens.spacing.gapLg,
                gap: tokens.spacing.gapXs,
              },
            ]}
          >
            <ThemedText
              variant="tertiary"
              style={[
                styles.infoText,
                { fontSize: tokens.typography.stepBody },
              ]}
            >
              {t("web.contact.agreeText")}
            </ThemedText>
            <View style={[styles.infoLinks, { gap: tokens.spacing.gapSm }]}>
              <Link
                href={LEGAL_ROUTES.privacyPolicy as Href}
                style={[
                  styles.infoLink,
                  {
                    color: borderInteractive,
                    fontSize: tokens.typography.stepBody,
                  },
                ]}
              >
                {t("web.contact.privacyPolicy")}
              </Link>
              <ThemedText
                variant="tertiary"
                style={{ fontSize: tokens.typography.stepBody }}
              >
                ·
              </ThemedText>
              <Link
                href={LEGAL_ROUTES.termsOfService as Href}
                style={[
                  styles.infoLink,
                  {
                    color: borderInteractive,
                    fontSize: tokens.typography.stepBody,
                  },
                ]}
              >
                {t("web.contact.termsConditions")}
              </Link>
            </View>
          </Animated.View>
        </View>
      </ThemedView>
    </>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
  },
  container: {
    width: "100%",
    maxWidth: 600,
    alignItems: "center",
  },

  // Header
  header: {
    alignItems: "center",
  },
  title: {
    fontFamily: Fonts.bold,
    textAlign: "center",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: Fonts.regular,
    textAlign: "center",
    maxWidth: 400,
  },

  // Card
  card: {
    width: "100%",
    borderWidth: 1,
    borderRadius: 16,
    alignItems: "center",
  },
  cardEyebrow: {
    fontFamily: Fonts.semiBold,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  cardHeading: {
    fontFamily: Fonts.bold,
    textAlign: "center",
  },
  cardBody: {
    fontFamily: Fonts.regular,
    textAlign: "center",
  },
  highlight: {
    fontFamily: Fonts.semiBold,
  },
  emailButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  emailButtonText: {
    fontFamily: Fonts.semiBold,
    textAlign: "center",
  },

  // Info row
  infoRow: {
    alignItems: "center",
    borderTopWidth: StyleSheet.hairlineWidth,
    width: "100%",
  },
  infoText: {
    fontFamily: Fonts.regular,
    textAlign: "center",
  },
  infoLinks: {
    flexDirection: "row",
    alignItems: "center",
  },
  infoLink: {
    fontFamily: Fonts.semiBold,
  },
});
