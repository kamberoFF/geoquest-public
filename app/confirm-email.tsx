import { ThemedButton } from "@/components/button";
import { LoadingScreen } from "@/components/loading-screen";
import { ThemedSafeView } from "@/components/themed-safe-view";
import { ThemedSurface } from "@/components/themed-surface";
import { ThemedText } from "@/components/themed-text";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import { Fonts } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useAccentColor, useInfoColor } from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { getAuthErrorMessage } from "@/utils/auth-errors";
import { createLogger } from "@/utils/logger";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";

type ConfirmationState =
  | "idle"
  | "select_type"
  | "confirming"
  | "success"
  | "error";
type ConfirmationType = "signup" | "email_change";

const MAX_TOKEN_LENGTH = 2048;
const logger = createLogger("ConfirmEmail");
const DEBUG_MODE = false; // Set to true to enable debug panel for manually switching states
const IS_DEBUG =
  __DEV__ &&
  DEBUG_MODE; /* Ensure debug mode is only enabled in development builds */
const DEBUG_STATES: ConfirmationState[] = [
  "idle",
  "select_type",
  "confirming",
  "success",
  "error",
];
const DEBUG_FAKE_ERROR = "[debug] Simulated confirmation failure.";

const getParamValue = (value: string | string[] | undefined): string => {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value ?? "";
};

const getValidatedType = (rawType: string): ConfirmationType => {
  const normalizedType = rawType.toLowerCase().trim();

  if (normalizedType === "signup" || normalizedType === "email_change") {
    return normalizedType;
  }

  return "signup";
};

const isTokenValid = (rawToken: string): boolean => {
  const token = rawToken.trim();

  if (!token) {
    return false;
  }

  if (token.length > MAX_TOKEN_LENGTH) {
    return false;
  }

  return !/\s/.test(token);
};

const ConfirmEmail = () => {
  const tokens = useUiTokens();
  const router = useRouter();
  const { token, type } = useLocalSearchParams<{
    token: string;
    type: string;
  }>();
  const rawToken = getParamValue(token);
  const rawType = getParamValue(type);
  const validatedType = getValidatedType(rawType);
  const tokenIsValid = isTokenValid(rawToken);

  const { exchangeToken, user } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const errorColor = useInfoColor("destructive");
  const successColor = useInfoColor("success");
  const accentColor = useAccentColor();
  const { t } = useTranslation();

  const [confirmationState, setConfirmationState] =
    useState<ConfirmationState>("idle");
  const hasAttemptedConfirmation = useRef(false);

  const confirmWithType = useCallback(
    async (type: ConfirmationType) => {
      logger.log(`Confirming as '${type}'`);
      setConfirmationState("confirming");
      setError(null);
      try {
        await exchangeToken(rawToken, type);
        logger.log(`Confirmed successfully as '${type}'`);
        setConfirmationState("success");
      } catch (err) {
        logger.error(`Confirmation failed for type '${type}'`, err);
        setError(
          getAuthErrorMessage(err, t("validation.invalidLinkExpired"), t),
        );
        setConfirmationState("error");
      }
    },
    [exchangeToken, rawToken, t],
  );

  useEffect(() => {
    // In debug mode skip all API logic — the panel drives state manually.
    if (IS_DEBUG) return;
    // Return early (without setting the guard) so the effect re-runs
    // if Expo Router hasn't propagated the deep-link params yet.
    if (!rawToken) return;
    if (hasAttemptedConfirmation.current) return;
    hasAttemptedConfirmation.current = true;

    logger.log(
      `Token: present, type: ${rawType || "none (prompting user to select)"}`,
    );

    if (!tokenIsValid) {
      setError(t("validation.invalidLinkExpired"));
      setConfirmationState("error");
      return;
    }

    if (!rawType) {
      logger.log("Type missing — prompting user to select");
      setConfirmationState("select_type");
      return;
    }

    confirmWithType(validatedType);
  }, [confirmWithType, rawToken, rawType, t, tokenIsValid, validatedType]);

  const handleContinue = () => {
    router.replace(user ? "/map" : "/login");
  };

  return (
    <ThemedSafeView style={styles.container} edges={["top", "bottom"]}>
      <ThemedSurface
        style={[styles.content, { borderRadius: tokens.radius.xl }]}
      >
        {/* Initial loading - waiting for params */}
        {confirmationState === "idle" && (
          <LoadingScreen message={t("common.loading")} fullScreen={false} />
        )}

        {confirmationState === "select_type" && (
          <>
            <MI
              name="info"
              size={hp(8)}
              lightColor={accentColor}
              darkColor={accentColor}
            />
            <ThemedText style={styles.title}>
              {t("auth.selectConfirmationType")}
            </ThemedText>
            <ThemedText style={styles.description}>
              {t("auth.selectConfirmationTypeDesc")}
            </ThemedText>
            <ThemedButton
              variant="outline"
              style={[styles.button, { borderRadius: tokens.radius.pill }]}
              onPress={() => confirmWithType("signup")}
            >
              <ThemedText>{t("auth.confirmTypeSignup")}</ThemedText>
            </ThemedButton>
            <ThemedButton
              variant="outline"
              style={[styles.button, { borderRadius: tokens.radius.pill }]}
              onPress={() => confirmWithType("email_change")}
            >
              <ThemedText>{t("auth.confirmTypeEmailChange")}</ThemedText>
            </ThemedButton>
          </>
        )}

        {confirmationState === "confirming" && (
          <LoadingScreen
            message={t("auth.confirmingEmail")}
            description={t("auth.confirmingEmailDesc")}
            fullScreen={false}
          />
        )}

        {confirmationState === "success" && (
          <>
            <MI
              name="check"
              size={hp(8)}
              lightColor={successColor}
              darkColor={successColor}
            />
            <ThemedText style={styles.title}>
              {t("auth.emailConfirmed")}
            </ThemedText>
            <ThemedText style={styles.description}>
              {t("auth.emailConfirmedDesc")}
            </ThemedText>
            <ThemedButton
              variant="brand"
              style={[styles.button, { borderRadius: tokens.radius.pill }]}
              onPress={handleContinue}
            >
              <ThemedText variant="inverted">{t("auth.continue")}</ThemedText>
            </ThemedButton>
          </>
        )}

        {confirmationState === "error" && (
          <>
            <MI
              name="close"
              size={hp(8)}
              lightColor={errorColor}
              darkColor={errorColor}
            />
            <ThemedText style={styles.title}>
              {!tokenIsValid
                ? t("auth.invalidLink")
                : t("auth.confirmationFailed")}
            </ThemedText>
            <ThemedText style={[styles.description, styles.errorText]}>
              {!tokenIsValid
                ? t("auth.invalidLinkDesc")
                : error || t("auth.confirmationFailedDesc")}
            </ThemedText>
            <ThemedButton
              variant="outline"
              style={[styles.button, { borderRadius: tokens.radius.pill }]}
              onPress={handleContinue}
            >
              <ThemedText>{t("auth.continue")}</ThemedText>
            </ThemedButton>
          </>
        )}

        {IS_DEBUG && (
          <View style={styles.debugPanel}>
            <ThemedText style={styles.debugLabel}>
              debug · state:{" "}
              <ThemedText style={[styles.debugLabel, { color: accentColor }]}>
                [{confirmationState}]
              </ThemedText>
            </ThemedText>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.debugRow}
            >
              {DEBUG_STATES.map((s) => (
                <Pressable
                  key={s}
                  style={[
                    styles.debugPill,
                    confirmationState === s && {
                      backgroundColor: accentColor,
                    },
                  ]}
                  onPress={() => {
                    if (s === "error") setError(DEBUG_FAKE_ERROR);
                    setConfirmationState(s);
                  }}
                >
                  <ThemedText
                    style={[
                      styles.debugPillText,
                      confirmationState === s && styles.debugPillTextActive,
                    ]}
                  >
                    {s}
                  </ThemedText>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}
      </ThemedSurface>
    </ThemedSafeView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: wp(6),
  },
  content: {
    width: "100%",
    maxWidth: 400,
    alignItems: "center",
    gap: hp(2),
    paddingHorizontal: wp(6),
    paddingVertical: hp(3),
  },
  title: {
    fontSize: hp(3),
    fontFamily: Fonts.bold,
    textAlign: "center",
  },
  description: {
    fontSize: hp(2),
    textAlign: "center",
    opacity: 0.85,
    lineHeight: hp(2.8),
  },
  errorText: {
    opacity: 1,
  },
  button: {
    marginTop: hp(2),
    width: "100%",
  },
  debugPanel: {
    width: "100%",
    marginTop: hp(2),
    paddingTop: hp(1.5),
    borderTopWidth: 1,
    borderTopColor: "rgba(128,128,128,0.25)",
    gap: hp(1),
    alignItems: "center",
  },
  debugLabel: {
    fontSize: hp(1.5),
    fontFamily: Fonts.bold,
    opacity: 0.6,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  debugRow: {
    flexDirection: "row",
    gap: wp(2),
    paddingHorizontal: wp(1),
  },
  debugPill: {
    paddingHorizontal: wp(3),
    paddingVertical: hp(0.6),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(128,128,128,0.35)",
  },
  debugPillText: {
    fontSize: hp(1.6),
    opacity: 0.7,
  },
  debugPillTextActive: {
    opacity: 1,
    color: "#fff",
    fontFamily: Fonts.bold,
  },
});

export default ConfirmEmail;
