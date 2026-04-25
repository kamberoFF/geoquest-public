import {
  useBackgroundColor,
  useBorderColor,
  useEffectColor,
  useInfoColor,
} from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import React from "react";
import { Modal, StyleSheet, View } from "react-native";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemedButton } from "./button";
import { ThemedText } from "./themed-text";

export type AlertButton = {
  text: string;
  style?: "default" | "cancel" | "destructive";
  onPress?: () => void;
};

export type ThemedAlertProps = {
  visible: boolean;
  title: string;
  message?: string;
  buttons?: AlertButton[];
  onDismiss?: () => void;
};

export function ThemedAlert({
  visible,
  title,
  message,
  buttons = [{ text: "OK", style: "default" }],
  onDismiss,
}: ThemedAlertProps) {
  const tokens = useUiTokens();
  const bgColor = useBackgroundColor();
  const borderColor = useBorderColor("subtle");
  const overlayColor = useEffectColor("overlay");
  const destructiveColor = useInfoColor("destructive");
  const actionColor = useInfoColor("action");

  const handleButtonPress = (button: AlertButton) => {
    button.onPress?.();
    onDismiss?.();
  };

  const getButtonTextStyle = (style?: AlertButton["style"]) => {
    switch (style) {
      case "destructive":
        return { color: destructiveColor };
      case "cancel":
        return { fontWeight: 600 as const };
      default:
        return { color: actionColor };
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      presentationStyle="overFullScreen"
      statusBarTranslucent
      onRequestClose={onDismiss}
      style={styles.overlay}
    >
      <SafeAreaView style={[styles.overlay, { backgroundColor: overlayColor }]}>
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
          <View style={styles.content}>
            <ThemedText style={styles.title}>{title}</ThemedText>

            {message && (
              <ThemedText style={styles.message}>{message}</ThemedText>
            )}
          </View>

          <View
            style={[styles.buttonContainer, { borderTopColor: borderColor }]}
          >
            {buttons.map((button, index) => (
              <ThemedButton
                key={index}
                variant="ghost"
                style={[
                  styles.button,
                  index === buttons.length - 1
                    ? {}
                    : {
                        borderRightWidth: 1,
                        borderRightColor: borderColor,
                        borderTopRightRadius: 0,
                        borderBottomRightRadius: 0,
                      },
                ]}
                onPress={() => handleButtonPress(button)}
              >
                <ThemedText
                  style={[styles.buttonText, getButtonTextStyle(button.style)]}
                >
                  {button.text}
                </ThemedText>
              </ThemedButton>
            ))}
          </View>
        </View>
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
  container: {
    width: wp("70%"),
    maxWidth: 270,
    overflow: "hidden",
  },
  content: {
    paddingTop: hp("2%"),
    paddingHorizontal: wp("4%"),
    paddingBottom: hp("1.5%"),
  },
  title: {
    fontSize: hp("1.9%"),
    fontWeight: "600",
    textAlign: "center",
  },
  message: {
    fontSize: hp("1.5%"),
    textAlign: "center",
    marginTop: hp("0.5%"),
    opacity: 0.85,
  },
  buttonContainer: {
    flexDirection: "row",
    borderTopWidth: 1,
  },
  button: {
    flex: 1,
    paddingVertical: hp("1.3%"),
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    fontSize: hp("1.8%"),
  },
});
