import { GeoQuestLogo } from "@/components/geoquest-logo";
import { ThemedText } from "@/components/themed-text";
import { IconSymbol as FA } from "@/components/ui/fa-icon.symbol";
import { STORE_LINKS } from "@/constants/links";
import { Colors, Fonts } from "@/constants/theme";
import {
  useAccentColor,
  useBackgroundColor,
  useBorderColor,
  useForegroundColor,
  useTextColor,
} from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import Head from "expo-router/head";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  Animated,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { widthPercentageToDP as wp } from "react-native-responsive-screen";

// ============================================================================
// Fade-in-up animation
// ============================================================================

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

// ============================================================================
// Store Badges
// ============================================================================

type StoreButtonProps = {
  store: "ios" | "android";
  label: string;
  sublabel: string;
  onPress: () => void;
  accessibilityLabel: string;
  disabled?: boolean;
};

function StoreButton({
  store,
  label,
  sublabel,
  onPress,
  accessibilityLabel,
  disabled,
}: StoreButtonProps) {
  const layout = useUiTokens();
  const borderColor = useBorderColor("default");
  const fg = useAccentColor();
  const cardBg = useForegroundColor("primary");
  const sublabelColor = useTextColor("tertiary");

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        {
          flexDirection: "row",
          alignItems: "center",
          paddingVertical: layout.spacing.buttonPaddingV,
          paddingHorizontal: layout.spacing.buttonPaddingH,
          borderRadius: layout.spacing.borderRadius,
          borderWidth: layout.spacing.borderWidth,
          borderColor,
          backgroundColor: cardBg,
          gap: layout.spacing.gapSm,
          width: layout.isMobile ? "100%" : layout.spacing.webStoreButtonWidth,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
          ...(disabled && Platform.OS === "web"
            ? ({ cursor: "not-allowed" } as any)
            : {}),
        },
      ]}
    >
      {store === "ios" ? (
        <FA
          name="apple"
          size={layout.typography.buttonIcon}
          lightColor={Colors.light.tint[500]}
          darkColor={Colors.dark.tint[500]}
        />
      ) : (
        <FA
          name="android"
          size={layout.typography.buttonIcon}
          lightColor={Colors.light.tint[500]}
          darkColor={Colors.dark.tint[500]}
        />
      )}
      <View style={{ gap: layout.spacing.gapXxs }}>
        <Text
          style={{
            fontSize: layout.typography.buttonSub,
            fontFamily: Fonts.semiBold,
            letterSpacing: 0.4,
            textTransform: "uppercase",
            color: sublabelColor,
          }}
        >
          {sublabel}
        </Text>
        <Text
          style={{
            fontSize: layout.typography.buttonLabel,
            fontFamily: Fonts.extraBold,
            color: fg,
          }}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

// ============================================================================
// Feature cards
// ============================================================================

type FeatureCardProps = {
  icon: string;
  title: string;
  body: string;
};

function FeatureCard({ icon, title, body }: FeatureCardProps) {
  const layout = useUiTokens();
  const cardBg = useForegroundColor("primary");
  const borderColor = useBorderColor("subtle");

  return (
    <View
      style={[
        {
          backgroundColor: cardBg,
          borderColor,
          borderWidth: layout.spacing.borderWidth,
          borderRadius: layout.spacing.borderRadius,
          padding: layout.spacing.cardPadding,
          gap: layout.spacing.gapSm,
          // Use flex grid: 100% on mobile, 48% on desktop (allows 2 per row gracefully)
          flexBasis: layout.isMobile ? "100%" : "48%",
        },
      ]}
    >
      <ThemedText
        style={{
          fontSize: layout.typography.featureIcon,
          textAlign: "left",
          marginBottom: layout.spacing.gapXs,
        }}
      >
        {icon}
      </ThemedText>
      <ThemedText
        type="defaultBold"
        style={{
          fontSize: layout.typography.featureTitle,
          fontFamily: Fonts.bold,
          textAlign: "left",
        }}
      >
        {title}
      </ThemedText>
      <ThemedText
        variant="secondary"
        style={{
          fontSize: layout.typography.featureBody,
          lineHeight: layout.typography.featureBody * 1.5,
          fontFamily: Fonts.regular,
          textAlign: "left",
        }}
      >
        {body}
      </ThemedText>
    </View>
  );
}

// ============================================================================
// Divider
// ============================================================================

function Divider() {
  const color = useBorderColor("subtle");
  return (
    <View
      style={{ height: StyleSheet.hairlineWidth, backgroundColor: color }}
    />
  );
}

// ============================================================================
// Step card
// ============================================================================

type StepCardProps = {
  n: string;
  title: string;
  body: string;
};

function StepCard({ n, title, body }: StepCardProps) {
  const layout = useUiTokens();
  const accent = useAccentColor();
  const borderColor = useBorderColor("subtle");

  return (
    <View
      style={[
        {
          gap: layout.spacing.gapSm,
          flex: layout.isMobile ? undefined : 1,
        },
      ]}
    >
      <Text
        style={{
          fontSize: layout.typography.stepNum,
          color: accent,
          fontFamily: Fonts.extraBold,
          letterSpacing: -1,
        }}
      >
        {n}
      </Text>
      <View
        style={{
          height: StyleSheet.hairlineWidth,
          width: wp(10), // flexible rule width
          backgroundColor: borderColor,
          marginBottom: layout.spacing.gapXs,
        }}
      />
      <ThemedText
        type="defaultBold"
        style={{
          fontSize: layout.typography.stepTitle,
          fontFamily: Fonts.bold,
          textAlign: "left",
        }}
      >
        {title}
      </ThemedText>
      <ThemedText
        variant="secondary"
        style={{
          fontSize: layout.typography.stepBody,
          lineHeight: layout.typography.stepBody * 1.5,
          fontFamily: Fonts.regular,
          textAlign: "left",
          maxWidth: layout.isMobile ? undefined : wp(25),
        }}
      >
        {body}
      </ThemedText>
    </View>
  );
}

// ============================================================================
// Page
// ============================================================================

export default function WebHomePage() {
  const { t } = useTranslation();
  const layout = useUiTokens();
  const bg = useBackgroundColor("primary");
  const sectionBg = useForegroundColor("secondary");
  const accent = useAccentColor();

  const features = useMemo(
    () => [
      {
        icon: "🗺️",
        title: t("web.landing.features.mapTitle"),
        body: t("web.landing.features.mapBody"),
      },
      {
        icon: "✈️",
        title: t("web.landing.features.tripTitle"),
        body: t("web.landing.features.tripBody"),
      },
      {
        icon: "📸",
        title: t("web.landing.features.photoTitle"),
        body: t("web.landing.features.photoBody"),
      },
      {
        icon: "📊",
        title: t("web.landing.features.statsTitle"),
        body: t("web.landing.features.statsBody"),
      },
    ],
    [t],
  );

  const steps = useMemo(
    () => [
      {
        n: "01",
        title: t("web.landing.steps.step1Title"),
        body: t("web.landing.steps.step1Body"),
      },
      {
        n: "02",
        title: t("web.landing.steps.step2Title"),
        body: t("web.landing.steps.step2Body"),
      },
      {
        n: "03",
        title: t("web.landing.steps.step3Title"),
        body: t("web.landing.steps.step3Body"),
      },
    ],
    [t],
  );

  const heroAnim = useFadeInUp(80);
  const featuresAnim = useFadeInUp(160);
  const stepsAnim = useFadeInUp(240);
  const ctaAnim = useFadeInUp(320);

  const handleStore = useCallback((url: string) => {
    if (url !== "#") Linking.openURL(url);
  }, []);

  return (
    <>
      <Head>
        <title>{t("web.landing.pageTitle")}</title>
        <meta name="description" content={t("web.landing.metaDescription")} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <View style={{ backgroundColor: bg }}>
        {/* ================================================================ */}
        {/* HERO                                                             */}
        {/* ================================================================ */}
        <View
          style={{
            paddingHorizontal: layout.spacing.webPageX,
            paddingVertical: layout.spacing.sectionV,
          }}
        >
          <Animated.View
            style={[heroAnim, layout.contentMax, { gap: layout.spacing.gapMd }]}
          >
            <ThemedText
              style={{
                fontSize: layout.typography.hero,
                lineHeight: layout.typography.heroLineHeight,
                fontFamily: Fonts.bold,
                letterSpacing: -0.5,
                textAlign: "left",
              }}
            >
              {t("web.landing.heroHeadline")}
            </ThemedText>
            {/* Subtitle */}
            <ThemedText
              variant="secondary"
              style={{
                fontSize: layout.typography.sub,
                lineHeight: layout.typography.subLineHeight,
                fontFamily: Fonts.regular,
                textAlign: "left",
                maxWidth: layout.isDesktop ? wp(40) : undefined,
              }}
            >
              {t("web.landing.heroSubtitle")}
            </ThemedText>
            {/* Store buttons */}
            <View
              style={{
                flexDirection: layout.isMobile ? "column" : "row",
                gap: layout.spacing.gapSm,
                alignItems: "flex-start",
                marginTop: layout.spacing.gapSm,
              }}
            >
              <StoreButton
                store="android"
                label={t("web.landing.googlePlay")}
                sublabel={t("web.landing.getItOn")}
                accessibilityLabel={t("web.landing.googlePlayA11y")}
                onPress={() => handleStore(STORE_LINKS.playStore)}
              />
              <StoreButton
                store="ios"
                label={t("web.landing.appStore")}
                sublabel={t("web.landing.downloadOnThe")}
                accessibilityLabel={t("web.landing.appStoreA11y")}
                onPress={() => handleStore(STORE_LINKS.appStore)}
                disabled={true}
              />
            </View>
          </Animated.View>
        </View>

        <Divider />

        {/* ================================================================ */}
        {/* FEATURES                                                         */}
        {/* ================================================================ */}
        <View
          style={{
            backgroundColor: sectionBg,
            paddingHorizontal: layout.spacing.webPageX,
            paddingVertical: layout.spacing.sectionV,
          }}
        >
          <Animated.View
            style={[
              featuresAnim,
              layout.contentMax,
              { gap: layout.spacing.gapLg },
            ]}
          >
            {/* Section header */}
            <View style={{ gap: layout.spacing.gapSm }}>
              <ThemedText
                style={{
                  fontSize: layout.typography.section,
                  lineHeight: layout.typography.sectionLineHeight,
                  fontFamily: Fonts.bold,
                  letterSpacing: -0.25,
                  textAlign: "left",
                }}
              >
                {t("web.landing.everythingYouNeed")}
              </ThemedText>
              <ThemedText
                variant="secondary"
                style={{
                  fontSize: layout.typography.sub,
                  lineHeight: layout.typography.subLineHeight,
                  fontFamily: Fonts.regular,
                  textAlign: "left",
                  maxWidth: layout.isDesktop ? wp(35) : undefined,
                }}
              >
                {t("web.landing.everythingSubtitle")}
              </ThemedText>
            </View>

            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "space-between",
                rowGap: layout.spacing.gapMd,
              }}
            >
              {features.map((f) => (
                <FeatureCard
                  key={f.title}
                  icon={f.icon}
                  title={f.title}
                  body={f.body}
                />
              ))}
            </View>
          </Animated.View>
        </View>

        <Divider />

        {/* ================================================================ */}
        {/* HOW IT WORKS                                                     */}
        {/* ================================================================ */}
        <View
          style={{
            paddingHorizontal: layout.spacing.webPageX,
            paddingVertical: layout.spacing.sectionV,
          }}
        >
          <Animated.View
            style={[
              stepsAnim,
              layout.contentMax,
              { gap: layout.spacing.gapLg },
            ]}
          >
            <View style={{ gap: layout.spacing.gapSm }}>
              <ThemedText
                variant="tertiary"
                style={{
                  fontSize: layout.typography.eyebrow,
                  fontFamily: Fonts.semiBold,
                  letterSpacing: 2.5,
                  textTransform: "uppercase",
                  textAlign: "left",
                }}
              >
                {t("web.landing.howItWorks")}
              </ThemedText>
              <ThemedText
                style={{
                  fontSize: layout.typography.section,
                  lineHeight: layout.typography.sectionLineHeight,
                  fontFamily: Fonts.bold,
                  letterSpacing: -0.25,
                  textAlign: "left",
                }}
              >
                {t("web.landing.getStarted")}
              </ThemedText>
            </View>

            <View
              style={{
                flexDirection: layout.isMobile ? "column" : "row",
                gap: layout.spacing.gapLg,
                alignItems: "flex-start",
              }}
            >
              {steps.map((s) => (
                <StepCard key={s.n} n={s.n} title={s.title} body={s.body} />
              ))}
            </View>
          </Animated.View>
        </View>

        <Divider />

        {/* ================================================================ */}
        {/* BOTTOM CTA                                                       */}
        {/* ================================================================ */}
        <View
          style={{
            backgroundColor: sectionBg,
            paddingHorizontal: layout.spacing.webPageX,
            paddingVertical: layout.spacing.sectionV,
          }}
        >
          <Animated.View
            style={[ctaAnim, layout.contentMax, { gap: layout.spacing.gapMd }]}
          >
            <GeoQuestLogo color={accent} size={layout.isMobile ? 40 : 48} />
            <ThemedText
              style={{
                fontSize: layout.typography.section,
                lineHeight: layout.typography.sectionLineHeight,
                fontFamily: Fonts.bold,
                letterSpacing: -0.25,
                textAlign: "left",
              }}
            >
              {t("web.landing.ctaTitle")}
            </ThemedText>
            <ThemedText
              variant="secondary"
              style={{
                fontSize: layout.typography.sub,
                lineHeight: layout.typography.subLineHeight,
                fontFamily: Fonts.regular,
                textAlign: "left",
                maxWidth: layout.isDesktop ? wp(35) : undefined,
              }}
            >
              {t("web.landing.ctaSubtitle")}
            </ThemedText>
            <View
              style={{
                flexDirection: layout.isMobile ? "column" : "row",
                gap: layout.spacing.gapSm,
                alignItems: "flex-start",
                marginTop: layout.spacing.gapSm,
              }}
            >
              <StoreButton
                store="android"
                label={t("web.landing.googlePlay")}
                sublabel={t("web.landing.getItOn")}
                accessibilityLabel={t("web.landing.googlePlayA11y")}
                onPress={() => handleStore(STORE_LINKS.playStore)}
              />
              <StoreButton
                store="ios"
                label={t("web.landing.appStore")}
                sublabel={t("web.landing.downloadOnThe")}
                accessibilityLabel={t("web.landing.appStoreA11y")}
                onPress={() => handleStore(STORE_LINKS.appStore)}
                disabled={true}
              />
            </View>
          </Animated.View>
        </View>
      </View>
    </>
  );
}
