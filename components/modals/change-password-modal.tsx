import { Colors } from "@/constants/theme";
import {
    useBackgroundColor,
    useBorderColor,
    useEffectColor,
    useInfoColor,
    useTextColor,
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

type PasswordFormValues = {
  newPassword: string;
  confirmPassword: string;
};

export type ChangePasswordModalProps = {
  visible: boolean;
  onSave: (newPassword: string) => Promise<void>;
  onDismiss: () => void;
};

/**
 * Modal for changing the user's password.
 * Handles form validation, keyboard avoidance, and inline error display.
 */
export function ChangePasswordModal({
  visible,
  onSave,
  onDismiss,
}: ChangePasswordModalProps) {
  const tokens = useUiTokens();
  const bgColor = useBackgroundColor();
  const borderColor = useBorderColor("subtle");
  const overlayColor = useEffectColor("overlay");
  const secondaryText = useTextColor("secondary");
  const actionColor = useInfoColor("action");
  const { height } = useGradualAnimation();
  const [isSaving, setIsSaving] = React.useState(false);
  const { t } = useTranslation();

  const animatedStyle = useAnimatedStyle(() => {
    return { transform: [{ translateY: -height.value / 2 }] };
  }, []);

  const {
    control,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { isValid },
  } = useForm<PasswordFormValues>({
    mode: "onChange",
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  useEffect(() => {
    if (visible) {
      reset({ newPassword: "", confirmPassword: "" });
      setIsSaving(false);
    }
  }, [visible, reset]);

  const handleSave = async (data: PasswordFormValues) => {
    if (data.newPassword !== data.confirmPassword) {
      setError("confirmPassword", {
        type: "validate",
        message: t("validation.passwordsDoNotMatch"),
      });
      return;
    }

    try {
      setIsSaving(true);
      const trimmedPassword = data.newPassword.trim();
      await onSave(trimmedPassword);
      onDismiss();
    } catch (error: unknown) {
      setError("newPassword", {
        type: "manual",
        message:
          error instanceof Error ? error.message : "Failed to update password",
      });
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
                    {t("components.changePassword.title")}
                  </ThemedText>
                  <ThemedText
                    type="littleText"
                    variant="tertiary"
                    style={styles.subtitle}
                  >
                    {t("components.changePassword.subtitle")}
                  </ThemedText>
                </View>

                <View style={styles.body}>
                  <ThemedInput
                    control={control}
                    name="newPassword"
                    backgroundColors={{
                      dark: Colors.dark.foreground.secondary,
                    }}
                    placeholder={t("components.changePassword.newPassword")}
                    secureTextEntry
                    accessibilityLabel={t(
                      "components.changePassword.newPassword",
                    )}
                    testID="change-password-new-password"
                    containerStyle={styles.inputContainer}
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
                    placeholder={t("components.changePassword.confirmPassword")}
                    secureTextEntry
                    accessibilityLabel={t(
                      "components.changePassword.confirmPassword",
                    )}
                    testID="change-password-confirm-password"
                    containerStyle={styles.inputContainer}
                    rules={{
                      required: t("validation.confirmPasswordRequired"),
                      validate: (value: string) =>
                        value === watch("newPassword") ||
                        t("validation.passwordsDoNotMatch"),
                    }}
                  />
                </View>

                <View style={[styles.buttons, { borderTopColor: borderColor }]}>
                  <ThemedButton
                    style={[
                      styles.button,
                      styles.buttonLeft,
                      { borderRightColor: borderColor },
                    ]}
                    onPress={onDismiss}
                    variant="ghost"
                    accessibilityLabel={t(
                      "components.changePassword.accessibility.cancelLabel",
                    )}
                    accessibilityHint={t(
                      "components.changePassword.accessibility.cancelHint",
                    )}
                    testID="change-password-cancel"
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
                        ? "Saving password"
                        : t("components.changePassword.accessibility.saveLabel")
                    }
                    accessibilityHint={t(
                      "components.changePassword.accessibility.saveHint",
                    )}
                    testID="change-password-save"
                  >
                    {isSaving ? (
                      <ActivityIndicator size="small" color={actionColor} />
                    ) : (
                      <ThemedText
                        style={{
                          color: !isValid ? secondaryText : actionColor,
                          fontWeight: "600",
                        }}
                      >
                        {t("common.save")}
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
  },
  overlayPressable: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: wp("80%"),
    maxWidth: 340,
    overflow: "hidden",
    paddingTop: hp("2.5%"),
  },
  header: {
    paddingHorizontal: wp("5%"),
    marginBottom: hp("1%"),
  },
  title: {
    textAlign: "center",
    marginBottom: hp("0.5%"),
  },
  subtitle: {
    textAlign: "center",
  },
  body: {
    paddingHorizontal: wp("5%"),
    marginBottom: hp("1.5%"),
  },
  inputContainer: {
    width: "100%",
    marginTop: 0,
    marginBottom: hp("1%"),
  },
  buttons: {
    flexDirection: "row",
    borderTopWidth: 1,
  },
  button: {
    flex: 1,
    borderRadius: 0,
    height: hp("5.5%"),
    width: "auto",
  },
  buttonLeft: {
    borderRightWidth: 1,
  },
});
