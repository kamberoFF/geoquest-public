import { EMAIL_REGEX } from "@/constants/regex";
import { Colors } from "@/constants/theme";
import {
    useBackgroundColor,
    useBorderColor,
    useEffectColor,
    useInfoColor,
    useStateColor,
    useTextColor,
} from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import {
    normalizeEmailForAuth,
    normalizePasswordForAuth,
} from "@/utils/auth-form";
import React, { useEffect, useState } from "react";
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

export type LinkAccountModalProps = {
  visible: boolean;
  onSave: (data: { email: string; password: string }) => Promise<void>;
  onDismiss: () => void;
};

export function LinkAccountModal({
  visible,
  onSave,
  onDismiss,
}: LinkAccountModalProps) {
  const tokens = useUiTokens();
  const bgColor = useBackgroundColor();
  const borderColor = useBorderColor("subtle");
  const overlayColor = useEffectColor("overlay");
  const errorSurface = useStateColor("destructiveSubtle");
  const secondaryTextColor = useTextColor("secondary");
  const actionColor = useInfoColor("action");
  const errorColor = useInfoColor("error");
  const [isSaving, setIsSaving] = useState(false);
  const { height } = useGradualAnimation();
  const { t } = useTranslation();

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
    watch,
    formState: { isValid, errors },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const password = watch("password");

  // Reset form when modal opens
  useEffect(() => {
    if (visible) {
      reset({ email: "", password: "", confirmPassword: "" });
      setIsSaving(false);
    }
  }, [visible, reset]);

  const handleSave = async (data: {
    email: string;
    password: string;
    confirmPassword: string;
  }) => {
    try {
      setIsSaving(true);
      const normalizedData = {
        email: normalizeEmailForAuth(data.email),
        password: normalizePasswordForAuth(data.password),
      };
      await onSave(normalizedData);
      // Only dismiss on success — caller should throw on failure.
      onDismiss();
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "An error occurred";
      if (
        msg.toLowerCase().includes("email") ||
        msg.toLowerCase().includes("user")
      ) {
        setError("email", {
          type: "manual",
          message: msg || t("validation.emailAlreadyInUse"),
        });
      } else {
        setError("root", { type: "manual", message: msg });
      }
    } finally {
      setIsSaving(false);
    }
  };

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
                  <ThemedText type="defaultSemiBold" style={styles.title}>
                    {t("auth.linkAccount")}
                  </ThemedText>
                  <ThemedText
                    type="littleText"
                    variant="tertiary"
                    style={styles.subtitle}
                  >
                    {t("auth.linkAccountDesc")}
                  </ThemedText>
                </View>

                {errors.root?.message ? (
                  <View
                    style={[
                      styles.errorBanner,
                      { backgroundColor: errorSurface },
                    ]}
                  >
                    <ThemedText
                      type="littleText"
                      style={[styles.errorText, { color: errorColor }]}
                    >
                      {errors.root.message}
                    </ThemedText>
                  </View>
                ) : null}

                <View style={styles.inputContainer}>
                  <ThemedInput
                    control={control}
                    name="email"
                    backgroundColors={{
                      dark: Colors.dark.foreground.secondary,
                    }}
                    placeholder={t("auth.email")}
                    autoFocus
                    accessibilityLabel={t("auth.email")}
                    testID="link-account-email"
                    containerStyle={styles.inputField}
                    rules={{
                      required: t("validation.emailRequired"),
                      pattern: {
                        value: EMAIL_REGEX,
                        message: t("validation.emailInvalid"),
                      },
                    }}
                  />
                  <ThemedInput
                    control={control}
                    name="password"
                    backgroundColors={{
                      dark: Colors.dark.foreground.secondary,
                    }}
                    placeholder={t("auth.password")}
                    secureTextEntry
                    accessibilityLabel={t("auth.password")}
                    testID="link-account-password"
                    containerStyle={styles.inputField}
                    rules={{
                      required: t("validation.passwordRequired"),
                      minLength: {
                        value: 6,
                        message: t("validation.passwordMinLength"),
                      },
                    }}
                  />
                  <ThemedInput
                    control={control}
                    name="confirmPassword"
                    backgroundColors={{
                      dark: Colors.dark.foreground.secondary,
                    }}
                    placeholder={t("auth.confirmPassword")}
                    secureTextEntry
                    accessibilityLabel={t("auth.confirmPassword")}
                    testID="link-account-confirm-password"
                    containerStyle={styles.inputField}
                    rules={{
                      required: t("validation.confirmPasswordRequired"),
                      validate: (val: string) => {
                        if (password !== val) {
                          return t("validation.passwordsDoNotMatch");
                        }
                      },
                    }}
                  />
                </View>

                <View
                  style={[
                    styles.buttonContainer,
                    { borderTopColor: borderColor },
                  ]}
                >
                  <ThemedButton
                    style={[
                      styles.button,
                      styles.buttonLeft,
                      { borderRightColor: borderColor },
                    ]}
                    onPress={onDismiss}
                    variant="ghost"
                    accessibilityLabel={t(
                      "auth.accessibility.cancelAccountLinking",
                    )}
                    accessibilityHint={t(
                      "auth.accessibility.cancelAccountLinkingHint",
                    )}
                    testID="link-account-cancel"
                  >
                    <ThemedText>{t("common.cancel")}</ThemedText>
                  </ThemedButton>
                  <ThemedButton
                    style={styles.button}
                    onPress={handleSubmit(handleSave)}
                    variant="ghost"
                    conditionallyDisabled
                    disabled={isSaving || !isValid}
                    accessibilityLabel={
                      isSaving
                        ? t("auth.linkingAccount")
                        : t("auth.accessibility.linkAccount")
                    }
                    accessibilityHint={t("auth.accessibility.linkAccountHint")}
                    testID="link-account-submit"
                  >
                    {isSaving ? (
                      <ActivityIndicator size="small" color={actionColor} />
                    ) : (
                      <ThemedText
                        style={{
                          color: !isValid ? secondaryTextColor : actionColor,
                          fontWeight: "600",
                        }}
                      >
                        {t("auth.link")}
                      </ThemedText>
                    )}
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
    justifyContent: "center",
    alignItems: "center",
  },
  overlayPressable: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: wp("80%"),
    maxWidth: 340,
    overflow: "hidden",
    alignItems: "center",
  },
  header: {
    paddingTop: hp("2.5%"),
    paddingBottom: hp("2%"),
    paddingHorizontal: wp("4%"),
    alignItems: "center",
  },
  title: {
    marginBottom: hp("0.5%"),
  },
  subtitle: {
    textAlign: "center",
  },
  errorBanner: {
    marginHorizontal: wp("4%"),
    marginBottom: hp("2%"),
    paddingVertical: hp("1%"),
    paddingHorizontal: wp("2%"),
    borderRadius: hp(1),
  },
  errorText: {
    textAlign: "center",
  },
  inputContainer: {
    width: "100%",
    paddingHorizontal: wp("4%"),
    marginBottom: hp("2%"),
    gap: hp(1),
    alignItems: "center",
  },
  inputField: {
    width: "100%",
    marginTop: 0,
  },
  buttonContainer: {
    flexDirection: "row",
    borderTopWidth: 1,
    width: "100%",
    height: hp("6%"),
  },
  button: {
    flex: 1,
    height: "100%",
    borderRadius: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonLeft: {
    borderRightWidth: 1,
  },
});
