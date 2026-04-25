import { ThemedButton } from "@/components/button";
import { LoadingScreen } from "@/components/loading-screen";
import { ThemedInput } from "@/components/themed-input";
import { ThemedSafeView } from "@/components/themed-safe-view";
import { ThemedSurface } from "@/components/themed-surface";
import { ThemedText } from "@/components/themed-text";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import { Colors, Fonts } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import {
  useAccentColor,
  useInfoColor,
  useStateColor,
} from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { getAuthErrorMessage } from "@/utils/auth-errors";
import { createLogger } from "@/utils/logger";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useKeyboardHandler } from "react-native-keyboard-controller";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";

type ResetPasswordState =
  | "idle" // Initial state, waiting for params
  | "validating" // Validating token
  | "verified" // Token verified, show form
  | "resetting" // Submitting new password
  | "success" // Password changed successfully
  | "error"; // Token validation failed

const PADDING_BOTTOM = 0;
const MAX_TOKEN_LENGTH = 2048;
const logger = createLogger("ResetPassword");

const useGradualAnimation = () => {
  const height = useSharedValue(PADDING_BOTTOM);

  useKeyboardHandler(
    {
      onMove: (event) => {
        "worklet";
        height.value = Math.max(PADDING_BOTTOM, event.height);
      },
    },
    [],
  );

  return { height };
};
const DEBUG_MODE = false; // Set to true to enable debug panel for testing states without deep-linking
const IS_DEBUG =
  __DEV__ &&
  DEBUG_MODE; /* Ensure debug mode is only enabled in development builds */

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

const DEBUG_STATES: ResetPasswordState[] = [
  "idle",
  "validating",
  "verified",
  "resetting",
  "success",
  "error",
];
const DEBUG_FAKE_ERROR = "[debug] Simulated token validation failure.";

export default function ResetPasswordScreen() {
  const tokens = useUiTokens();
  const router = useRouter();
  const { height } = useGradualAnimation();
  const fakeView = useAnimatedStyle(() => ({
    height: Math.abs(height.value),
  }));
  const { token, type } = useLocalSearchParams<{
    token: string;
    type: string;
  }>();

  const { confirmPasswordReset, updatePassword, user } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const errorColor = useInfoColor("destructive");
  const successColor = useInfoColor("success");
  const errorSurface = useStateColor("destructiveSubtle");
  const accentColor = useAccentColor();

  const [resetState, setResetState] = useState<ResetPasswordState>("idle");
  const hasAttemptedValidation = useRef(false);
  const { t } = useTranslation();

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  // Validate token on mount and when params change
  useEffect(() => {
    // In debug mode skip all API logic — the panel drives state manually.
    if (IS_DEBUG) return;
    // Return early (without setting the guard) so the effect re-runs
    // if Expo Router hasn't propagated the deep-link params yet.
    if (!token) return;
    if (hasAttemptedValidation.current) return;
    hasAttemptedValidation.current = true;

    logger.log(
      `Token: present, type: ${type || "none (defaulting to recovery)"}`,
    );

    if (!isTokenValid(token)) {
      setError(t("validation.resetLinkExpired"));
      setResetState("error");
      return;
    }

    const validateToken = async () => {
      logger.log("Validating token");
      setResetState("validating");
      setError(null);

      try {
        await confirmPasswordReset(token, "recovery");
        logger.log("Token validated successfully");
        setResetState("verified");
      } catch (error) {
        // Hardening: If validation fails but user is already authenticated,
        // it likely means the first attempt succeeded and this is a race condition
        // (e.g. React Strict Mode remount). Proceed to form if we have a user.
        if (user) {
          logger.warn(
            "Validation call failed but user session exists — proceeding to reset form",
            error,
          );
          setResetState("verified");
          return;
        }

        logger.error("Token validation failed", error);
        setError(
          getAuthErrorMessage(error, t("validation.resetLinkExpired"), t),
        );
        setResetState("error");
      }
    };

    validateToken();
  }, [token, type, confirmPasswordReset, t, user]);

  const onSubmit = async (data: {
    newPassword: string;
    confirmPassword: string;
  }) => {
    if (data.newPassword !== data.confirmPassword) {
      return; // Form validation will show error
    }

    // In debug mode skip the network call and jump straight to success.
    if (IS_DEBUG) {
      setResetState("success");
      return;
    }

    setError(null);
    setResetState("resetting");

    try {
      await updatePassword(data.newPassword);
      logger.log("Password updated successfully");
      setResetState("success");
    } catch (error) {
      logger.error("Password update failed", error);
      setError(
        getAuthErrorMessage(error, t("auth.toasts.failedUpdatePassword"), t),
      );
      setResetState("verified"); // Go back to form with error
    }
  };

  const handleContinue = () => {
    router.replace(user ? "/map" : "/login");
  };

  return (
    <ThemedSafeView style={styles.container} edges={["top", "bottom"]}>
      <ThemedSurface
        style={[styles.content, { borderRadius: tokens.radius.xl }]}
      >
        {/* Initial loading - waiting for params */}
        {resetState === "idle" && (
          <LoadingScreen message={t("common.loading")} fullScreen={false} />
        )}

        {/* Validating token */}
        {resetState === "validating" && (
          <LoadingScreen
            message={t("auth.verifyingLink")}
            description={t("auth.verifyingLinkDesc")}
            fullScreen={false}
          />
        )}

        {/* Token verified - show password form */}
        {resetState === "verified" && (
          <>
            <ThemedText style={styles.icon}>🔒</ThemedText>
            <ThemedText style={styles.title}>
              {t("auth.resetPassword")}
            </ThemedText>
            <ThemedText style={styles.description}>
              {t("auth.resetPasswordDesc")}
            </ThemedText>

            <View style={styles.form}>
              <ThemedInput
                control={control}
                name="newPassword"
                backgroundColors={{
                  dark: Colors.dark.foreground.secondary,
                }}
                placeholder={t("auth.newPassword")}
                secureTextEntry
                autoFocus
                rules={{
                  required: t("validation.passwordRequired"),
                  minLength: {
                    value: 6,
                    message: t("validation.mustBeSixChars"),
                  },
                }}
              />

              <ThemedInput
                control={control}
                name="confirmPassword"
                backgroundColors={{
                  dark: Colors.dark.foreground.secondary,
                }}
                placeholder={t("auth.confirmNewPassword")}
                secureTextEntry
                rules={{
                  required: t("validation.confirmPasswordRequired"),
                  validate: (value: string) =>
                    value === watch("newPassword") ||
                    t("validation.passwordsDoNotMatch"),
                }}
              />

              {error && (
                <View style={styles.inlineError}>
                  <ThemedText
                    style={[
                      {
                        paddingVertical: hp(1),
                        fontSize: hp(1.8),
                        backgroundColor: errorSurface,
                        color: errorColor,
                        borderRadius: tokens.radius.md,
                      },
                    ]}
                  >
                    {error}
                  </ThemedText>
                </View>
              )}

              <ThemedButton
                variant="brand"
                style={[styles.button, { borderRadius: tokens.radius.pill }]}
                onPress={handleSubmit(onSubmit)}
                disabled={Object.keys(errors).length > 0 || isSubmitting}
              >
                <ThemedText variant="inverted">
                  {t("auth.updatePassword")}
                </ThemedText>
              </ThemedButton>
            </View>
          </>
        )}

        {/* Resetting password */}
        {resetState === "resetting" && (
          <LoadingScreen
            message={t("auth.updatingPassword")}
            description={t("auth.updatingPasswordDesc")}
            fullScreen={false}
          />
        )}

        {/* Success */}
        {resetState === "success" && (
          <>
            <MI
              name="check"
              size={hp(8)}
              lightColor={successColor}
              darkColor={successColor}
            />
            <ThemedText style={styles.title}>
              {t("auth.passwordUpdated")}
            </ThemedText>
            <ThemedText style={styles.description}>
              {t("auth.passwordUpdatedDesc")}
            </ThemedText>
            <ThemedButton
              variant="brand"
              style={[styles.button, { borderRadius: tokens.radius.pill }]}
              onPress={handleContinue}
            >
              <ThemedText variant="inverted">
                {t("auth.continueToLogin")}
              </ThemedText>
            </ThemedButton>
          </>
        )}

        {/* Error */}
        {resetState === "error" && (
          <>
            <MI
              name="close"
              size={hp(8)}
              lightColor={errorColor}
              darkColor={errorColor}
            />
            <ThemedText style={styles.title}>
              {t("auth.verificationFailed")}
            </ThemedText>
            <ThemedText style={[styles.description]}>
              {error || t("auth.verificationFailedDesc")}
            </ThemedText>
            <ThemedButton
              variant="outline"
              style={[styles.button, { borderRadius: tokens.radius.pill }]}
              onPress={handleContinue}
            >
              <ThemedText>{t("auth.backToLogin")}</ThemedText>
            </ThemedButton>
          </>
        )}

        {IS_DEBUG && (
          <View style={styles.debugPanel}>
            <ThemedText style={styles.debugLabel}>
              debug · state:{" "}
              <ThemedText style={[styles.debugLabel, { color: accentColor }]}>
                [{resetState}]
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
                    resetState === s && { backgroundColor: accentColor },
                  ]}
                  onPress={() => {
                    if (s === "error") setError(DEBUG_FAKE_ERROR);
                    setResetState(s);
                  }}
                >
                  <ThemedText
                    style={[
                      styles.debugPillText,
                      resetState === s && styles.debugPillTextActive,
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
      <Animated.View style={fakeView} />
    </ThemedSafeView>
  );
}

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
    justifyContent: "center",
    gap: hp(2),
    paddingHorizontal: wp(6),
    paddingVertical: hp(3),
  },
  icon: {
    fontSize: hp(8),
    lineHeight: hp(10),
    fontFamily: Fonts.bold,
    marginBottom: hp(1),
  },
  errorIcon: {
    fontSize: hp(8),
    marginBottom: hp(1),
  },
  title: {
    fontSize: hp(3),
    fontFamily: Fonts.bold,
  },
  description: {
    fontSize: hp(2),
    textAlign: "center",
    opacity: 0.85,
    lineHeight: hp(2.8),
  },
  form: {
    width: "100%",
    marginTop: hp(1),
    alignItems: "center",
  },
  inlineError: {
    width: "95%",
    paddingHorizontal: wp(2),
    marginTop: hp(1),
    overflow: "hidden",
  },
  button: {
    marginTop: hp(2),
    width: "85%",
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
