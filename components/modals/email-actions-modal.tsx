import { Colors } from "@/constants/theme";
import {
    useBackgroundColor,
    useBorderColor,
    useEffectColor,
    useInfoColor,
} from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
    ActivityIndicator,
    Modal,
    Pressable,
    StyleSheet,
    View,
} from "react-native";
import { useKeyboardHandler } from "react-native-keyboard-controller";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
} from "react-native-reanimated";
import {
    heightPercentageToDP as hp,
    widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { SafeAreaView } from "react-native-safe-area-context";
import { getAuthErrorMessage } from "../../utils/auth-errors";
import { getEmailRules, normalizeEmailForAuth } from "../../utils/auth-form";
import { ThemedButton } from "../button";
import { ThemedInput } from "../themed-input";
import { ThemedText } from "../themed-text";

const useGradualAnimation = () => {
  const height = useSharedValue(0);

  useKeyboardHandler(
    {
      onMove: (event) => {
        "worklet";
        height.value = Math.max(0, event.height);
      },
    },
    [],
  );

  return { height };
};

export type EmailActionsModalProps = {
  visible: boolean;
  title: string;
  initialEmail?: string;
  onPasswordReset: (email: string) => Promise<void> | void;
  onVerificationResend: (email: string) => Promise<void> | void;
  onDismiss: () => void;
};

type EmailActionsFormValues = {
  email: string;
};

export function EmailActionsModal({
  visible,
  title,
  initialEmail = "",
  onPasswordReset,
  onVerificationResend,
  onDismiss,
}: EmailActionsModalProps) {
  const tokens = useUiTokens();
  const bgColor = useBackgroundColor();
  const borderColor = useBorderColor("subtle");
  const overlayColor = useEffectColor("overlay");
  const actionColor = useInfoColor("action");
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = React.useState<
    null | "password_reset" | "verification"
  >(null);
  const [cooldownSecs, setCooldownSecs] = React.useState<{
    password_reset: number;
    verification: number;
  }>({ password_reset: 0, verification: 0 });
  const cooldownRefs = React.useRef<{
    password_reset: ReturnType<typeof setInterval> | null;
    verification: ReturnType<typeof setInterval> | null;
  }>({ password_reset: null, verification: null });
  const { height } = useGradualAnimation();

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: -height.value / 2 }],
    };
  }, []);

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { isValid },
  } = useForm<EmailActionsFormValues>({
    mode: "onChange",
    defaultValues: {
      email: initialEmail,
    },
  });

  useEffect(() => {
    if (visible) {
      reset({ email: initialEmail });
      setIsSubmitting(null);
    }
  }, [visible, initialEmail, reset]);

  useEffect(() => {
    const refs = cooldownRefs.current;
    return () => {
      if (refs.password_reset) clearInterval(refs.password_reset);
      if (refs.verification) clearInterval(refs.verification);
    };
  }, []);

  const startCooldown = (kind: "password_reset" | "verification") => {
    if (cooldownRefs.current[kind]) clearInterval(cooldownRefs.current[kind]!);
    setCooldownSecs((prev) => ({ ...prev, [kind]: 60 }));
    cooldownRefs.current[kind] = setInterval(() => {
      setCooldownSecs((prev) => {
        const next = prev[kind] - 1;
        if (next <= 0) {
          clearInterval(cooldownRefs.current[kind]!);
          cooldownRefs.current[kind] = null;
          return { ...prev, [kind]: 0 };
        }
        return { ...prev, [kind]: next };
      });
    }, 1000);
  };

  const withEmail = (
    fn: (email: string) => Promise<void> | void,
    kind: "password_reset" | "verification",
  ) =>
    handleSubmit(async ({ email }: EmailActionsFormValues) => {
      try {
        setIsSubmitting(kind);
        await fn(normalizeEmailForAuth(email));
        startCooldown(kind);
        onDismiss();
      } catch (error: unknown) {
        setError("email", {
          type: "manual",
          message: getAuthErrorMessage(
            error,
            t("auth.toasts.requestFailed"),
            t,
          ),
        });
      } finally {
        setIsSubmitting(null);
      }
    });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <SafeAreaView style={[styles.overlay, { backgroundColor: overlayColor }]}>
        <Pressable
          style={styles.overlayPressable}
          onPress={onDismiss}
          accessible={false}
        >
          <Animated.View style={animatedStyle}>
            <Pressable accessible={false}>
              <View
                style={[
                  styles.container,
                  {
                    backgroundColor: bgColor,
                    borderColor,
                    borderWidth: 1,
                    borderRadius: tokens.radius.xl,
                  },
                ]}
              >
                <View style={styles.header}>
                  <ThemedText style={styles.title}>{title}</ThemedText>
                </View>

                <View style={styles.inputContainer}>
                  <ThemedInput
                    control={control}
                    name="email"
                    backgroundColors={{
                      dark: Colors.dark.foreground.secondary,
                    }}
                    placeholder={t("auth.email")}
                    containerStyle={{ width: "100%" }}
                    accessibilityLabel={t("auth.emailAddress")}
                    testID="email-actions-email"
                    rules={getEmailRules(t)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    textContentType="emailAddress"
                    autoComplete="email"
                  />
                </View>

                <View style={styles.actions}>
                  <ThemedButton
                    variant="outline"
                    style={[
                      styles.actionButton,
                      { borderRadius: tokens.radius.pill },
                    ]}
                    onPress={withEmail(onPasswordReset, "password_reset")}
                    disabled={
                      !isValid ||
                      isSubmitting !== null ||
                      cooldownSecs.password_reset > 0
                    }
                    accessibilityLabel={t("auth.sendPasswordReset")}
                    accessibilityHint={t(
                      "auth.accessibility.sendPasswordResetHint",
                    )}
                    testID="email-actions-password-reset"
                  >
                    {isSubmitting === "password_reset" ? (
                      <ActivityIndicator size="small" color={actionColor} />
                    ) : cooldownSecs.password_reset > 0 ? (
                      <ThemedText>{cooldownSecs.password_reset}s</ThemedText>
                    ) : (
                      <ThemedText>{t("auth.sendPasswordReset")}</ThemedText>
                    )}
                  </ThemedButton>

                  <ThemedButton
                    variant="outline"
                    style={[
                      styles.actionButton,
                      { borderRadius: tokens.radius.pill },
                    ]}
                    onPress={withEmail(onVerificationResend, "verification")}
                    disabled={
                      !isValid ||
                      isSubmitting !== null ||
                      cooldownSecs.verification > 0
                    }
                    accessibilityLabel={t("auth.resendVerification")}
                    accessibilityHint={t(
                      "auth.accessibility.resendVerificationHint",
                    )}
                    testID="email-actions-verification"
                  >
                    {isSubmitting === "verification" ? (
                      <ActivityIndicator size="small" color={actionColor} />
                    ) : cooldownSecs.verification > 0 ? (
                      <ThemedText>{cooldownSecs.verification}s</ThemedText>
                    ) : (
                      <ThemedText>{t("auth.resendVerification")}</ThemedText>
                    )}
                  </ThemedButton>
                </View>

                <View style={[styles.footer, { borderTopColor: borderColor }]}>
                  <ThemedButton
                    style={styles.footerButton}
                    onPress={onDismiss}
                    variant="ghost"
                    accessibilityLabel={t(
                      "auth.accessibility.closeAccountHelp",
                    )}
                    accessibilityHint={t(
                      "auth.accessibility.closeAccountHelpHint",
                    )}
                    testID="email-actions-close"
                  >
                    <ThemedText>{t("common.close")}</ThemedText>
                  </ThemedButton>
                </View>
              </View>
            </Pressable>
          </Animated.View>
        </Pressable>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  overlayPressable: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: wp("85%"),
    overflow: "hidden",
    paddingTop: hp("2%"),
  },
  header: {
    marginBottom: hp("1.5%"),
    paddingHorizontal: wp("4%"),
  },
  title: {
    fontSize: hp("2%"),
    fontWeight: "600",
    textAlign: "center",
  },
  inputContainer: {
    marginBottom: hp("1%"),
    paddingHorizontal: wp("4%"),
  },
  actions: {
    paddingHorizontal: wp("4%"),
    paddingBottom: hp("2%"),
    gap: hp("1%"),
  },
  actionButton: {
    width: "100%",
    height: hp("6%"),
  },
  footer: {
    borderTopWidth: 1,
  },
  footerButton: {
    width: "100%",
    borderRadius: 0,
    height: hp("6%"),
  },
});
