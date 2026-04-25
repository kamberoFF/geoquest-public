import { useAccentColor } from "@/hooks/use-theme-color";
import React, { Ref } from "react";
import {
    ActivityIndicator,
    ActivityIndicatorProps,
    StyleProp,
    StyleSheet,
    TextStyle,
    View,
    ViewStyle,
} from "react-native";
import {
    heightPercentageToDP as hp,
    widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { ThemedText } from "./themed-text";
import { ThemedView } from "./themed-view";

type LoadingScreenProps = {
  message?: string;
  description?: string;
  size?: ActivityIndicatorProps["size"];
  indicatorColor?: { light?: string; dark?: string };
  fullScreen?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  messageStyle?: StyleProp<TextStyle>;
  descriptionStyle?: StyleProp<TextStyle>;
  ref?: Ref<View>;
};

export const LoadingScreen = ({
  message,
  description,
  size = "large",
  indicatorColor,
  fullScreen = true,
  containerStyle,
  messageStyle,
  descriptionStyle,
  ref,
}: LoadingScreenProps) => {
  const color = useAccentColor(indicatorColor);

  return (
    <ThemedView
      ref={ref}
      style={[
        styles.container,
        fullScreen ? styles.fullScreen : styles.inline,
        containerStyle,
      ]}
    >
      <ActivityIndicator size={size} color={color} />
      {message ? (
        <ThemedText style={[styles.message, messageStyle]}>
          {message}
        </ThemedText>
      ) : null}
      {description ? (
        <ThemedText style={[styles.description, descriptionStyle]}>
          {description}
        </ThemedText>
      ) : null}
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
    gap: hp(1.2),
  },
  fullScreen: {
    flex: 1,
  },
  inline: {
    width: "100%",
    backgroundColor: "transparent",
  },
  message: {
    textAlign: "center",
    fontSize: hp(2.25),
    lineHeight: hp(2.75),
    fontWeight: "600",
    paddingHorizontal: Math.min(wp(4), 24),
  },
  description: {
    textAlign: "center",
    fontSize: hp(2),
    lineHeight: hp(2.5),
    opacity: 0.75,
    paddingHorizontal: Math.min(wp(4), 24),
  },
});
