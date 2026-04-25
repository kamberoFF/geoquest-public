import { Colors } from "@/constants/theme";
import {
    useBackgroundColor,
    useBorderColor,
    useEffectColor,
    useInfoColor,
    useTextColor,
} from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import React from "react";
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

export type ThemedInputModalProps = {
  visible: boolean;
  title: string;
  subtitle?: string;
  initialValue?: string;
  placeholder?: string;
  onSave: (value: string) => Promise<void> | void;
  onDismiss: () => void;
};

export function ThemedInputModal({
  visible,
  title,
  subtitle,
  initialValue = "",
  placeholder = "",
  onSave,
  onDismiss,
}: ThemedInputModalProps) {
  const tokens = useUiTokens();
  const bgColor = useBackgroundColor();
  const borderColor = useBorderColor("subtle");
  const overlayColor = useEffectColor("overlay");
  const secondaryText = useTextColor("secondary");
  const actionColor = useInfoColor("action");
  const [isSaving, setIsSaving] = React.useState(false);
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
    formState: { isValid },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      value: initialValue,
    },
  });

  // Reset form when modal opens/closes or initialValue changes
  React.useEffect(() => {
    if (visible) {
      reset({ value: initialValue });
      setIsSaving(false);
    }
  }, [visible, initialValue, reset]);

  const handleSave = async (data: { value: string }) => {
    try {
      setIsSaving(true);
      await onSave(data.value);
      onDismiss();
    } catch (error: unknown) {
      setError("value", {
        type: "manual",
        message: error instanceof Error ? error.message : "An error occurred",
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
              {/* Inner Pressable to stop propagation so clicking modal doesn't close it */}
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
                    {title}
                  </ThemedText>
                  {subtitle ? (
                    <ThemedText
                      type="littleText"
                      variant="tertiary"
                      style={styles.subtitle}
                    >
                      {subtitle}
                    </ThemedText>
                  ) : null}
                </View>

                <View style={styles.inputContainer}>
                  <ThemedInput
                    control={control}
                    name="value"
                    backgroundColors={{
                      dark: Colors.dark.foreground.secondary,
                    }}
                    placeholder={placeholder}
                    autoFocus
                    accessibilityLabel={title}
                    testID="input-modal-value-input"
                    containerStyle={styles.inputField}
                    rules={{ required: t("validation.fieldRequired") }}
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
                    accessibilityLabel={t("common.cancel")}
                    accessibilityHint={t(
                      "components.inputModal.accessibility.cancelHint",
                    )}
                    testID="input-modal-cancel"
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
                        ? t("components.inputModal.accessibility.saving")
                        : t("common.save")
                    }
                    accessibilityHint={t(
                      "components.inputModal.accessibility.saveHint",
                    )}
                    testID="input-modal-save"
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
  inputContainer: {
    marginBottom: hp("1.5%"),
    paddingHorizontal: wp("5%"),
  },
  inputField: {
    width: "100%",
    marginTop: 0,
    marginBottom: hp("0.5%"),
  },
  buttonContainer: {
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
