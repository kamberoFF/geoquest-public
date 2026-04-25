import { ThemedButton } from "@/components/button";
import { ThemedGradient } from "@/components/themed-gradient";
import { ThemedSurface } from "@/components/themed-surface";
import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/fa-icon.symbol";
import { Colors, Fonts } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { getAuthErrorMessage } from "@/utils/auth-errors";
import { createLogger } from "@/utils/logger";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const logger = createLogger("Onboarding");

const Onboarding = () => {
  const tokens = useUiTokens();
  const iconSize = tokens.size.tabIcon;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { continueAsGuest, signInWithGoogle, signInWithFacebook } = useAuth();
  const { showError } = useToast();
  const { t } = useTranslation();
  type Action = "guest" | "google" | "facebook";
  const [activeAction, setActiveAction] = useState<Action | null>(null);
  const isActionActive = activeAction !== null;
  const [guestCooldown, setGuestCooldown] = useState(0);
  const guestIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (guestIntervalRef.current) clearInterval(guestIntervalRef.current);
    };
  }, []);

  const runAuthAction = useCallback(
    async (
      action: Action,
      operation: () => Promise<void>,
      fallbackError: string,
    ) => {
      if (activeAction) {
        return;
      }

      setActiveAction(action);
      try {
        await operation();
        router.replace("/map");
      } catch (error) {
        const errorMessage = getAuthErrorMessage(error, fallbackError, t);
        showError(errorMessage);
        logger.error(`${action} login failed`, error);
      } finally {
        setActiveAction(null);
      }
    },
    [activeAction, router, showError, t],
  );

  const handleGuestLogin = useCallback(() => {
    return runAuthAction(
      "guest",
      continueAsGuest,
      t("auth.toasts.failedGuest"),
    ).finally(() => {
      if (guestIntervalRef.current) clearInterval(guestIntervalRef.current);
      setGuestCooldown(10);
      guestIntervalRef.current = setInterval(() => {
        setGuestCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(guestIntervalRef.current!);
            guestIntervalRef.current = null;
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    });
  }, [continueAsGuest, runAuthAction, t]);

  const handleGoogleLogin = useCallback(() => {
    return runAuthAction(
      "google",
      signInWithGoogle,
      t("auth.toasts.failedGoogle"),
    );
  }, [runAuthAction, signInWithGoogle, t]);

  const handleFacebookLogin = useCallback(() => {
    return runAuthAction(
      "facebook",
      signInWithFacebook,
      t("auth.toasts.failedFacebook"),
    );
  }, [runAuthAction, signInWithFacebook, t]);

  return (
    <View style={styles.container}>
      <ThemedGradient style={styles.gradient} />
      <ThemedSurface
        bordered={false}
        style={[
          styles.optionsBox,
          {
            paddingHorizontal: tokens.spacing.pageXWide,
            paddingBottom: Math.max(insets.bottom, tokens.spacing.lg),
            borderBottomStartRadius: 0,
            borderBottomEndRadius: 0,
          },
        ]}
      >
        <ThemedText style={styles.titleText} type="littleTitle">
          {t("auth.welcomeTitle")}
        </ThemedText>
        <ThemedText>{t("auth.welcomeSubtitle")}</ThemedText>
        <ThemedButton
          style={styles.emailButton}
          disabled={isActionActive}
          onPress={() => router.push("/signup")}
          variant="brand"
        >
          <IconSymbol
            name="envelope"
            size={iconSize}
            lightColor={Colors.light.text.inverted}
            darkColor={Colors.dark.text.inverted}
          />
          <ThemedText variant="inverted">
            {t("auth.continueWithEmail")}
          </ThemedText>
        </ThemedButton>
        <ThemedButton
          variant="outline"
          style={styles.guestButton}
          disabled={isActionActive || guestCooldown > 0}
          onPress={handleGuestLogin}
        >
          <IconSymbol name="user" size={iconSize} />
          <ThemedText>
            {activeAction === "guest"
              ? t("auth.continuing")
              : guestCooldown > 0
              ? `${guestCooldown}s`
              : t("auth.continueAsGuest")}
          </ThemedText>
        </ThemedButton>
        <View style={styles.socialBox}>
          <ThemedButton
            variant="outline"
            style={styles.socialButton}
            disabled={isActionActive}
            onPress={handleGoogleLogin}
          >
            <IconSymbol name="google" size={iconSize} />
          </ThemedButton>
          <ThemedButton
            variant="outline"
            style={styles.socialButton}
            disabled={isActionActive}
            onPress={handleFacebookLogin}
          >
            <IconSymbol name="facebook" size={iconSize} />
          </ThemedButton>
        </View>
      </ThemedSurface>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    flexDirection: "column",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  gradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    width: "100%",
    height: "77%",
  },
  optionsBox: {
    width: "100%",
    justifyContent: "flex-start",
    alignItems: "center",
  },
  titleText: {
    fontFamily: Fonts.semiBold,
    marginTop: Math.min(hp("2%"), 20),
  },
  emailButton: {
    marginTop: Math.min(hp("4%"), 32),
    width: "65%",
  },
  guestButton: {
    marginTop: Math.min(hp("0.5%"), 4),
    width: "65%",
  },
  socialButton: {
    width: Math.min(wp("29%"), 140),
  },
  socialBox: {
    marginTop: Math.min(hp("0.5%"), 4),
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: hp("0.5%"),
    backgroundColor: "transparent",
  },
});

export default Onboarding;
