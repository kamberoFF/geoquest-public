import { ThemedButton } from "@/components/button";
import { ThemedText } from "@/components/themed-text";
import {
    useAccentColor,
    useBackgroundColor,
    useEffectColor,
    useTextColor,
} from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { withAlpha } from "@/utils/colors";
import { LinearGradient } from "expo-linear-gradient";
import { ReactNode } from "react";
import {
    ActivityIndicator,
    StyleProp,
    StyleSheet,
    ViewStyle,
} from "react-native";
import {
    heightPercentageToDP as hp,
    widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type FloatingActionFooterProps = {
  label: string;
  onPress: () => void;
  leadingContent?: ReactNode;
  isLoading?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
  buttonStyle?: StyleProp<ViewStyle>;
  disabled?: boolean;
};

export function FloatingActionFooter({
  label,
  onPress,
  leadingContent,
  isLoading = false,
  accessibilityLabel,
  accessibilityHint,
  testID,
  buttonStyle,
  disabled = false,
}: FloatingActionFooterProps) {
  const tokens = useUiTokens();
  const insets = useSafeAreaInsets();
  const bgColor = useBackgroundColor();
  const accentColor = useAccentColor();
  const shadowColor = useEffectColor("shadow");
  const textInvertedColor = useTextColor("inverted");
  const footerHeight = hp("15.5%") + insets.bottom;
  const footerBottomPadding = Math.max(insets.bottom, hp("1.6%"));
  const buttonColor = disabled ? withAlpha(accentColor, 0.78) : accentColor;

  return (
    <LinearGradient
      colors={[
        withAlpha(bgColor, 0),
        withAlpha(bgColor, 0.88),
        bgColor,
        bgColor,
      ]}
      locations={[0, 0.42, 0.76, 1]}
      style={[
        styles.gradient,
        { height: footerHeight, paddingBottom: footerBottomPadding },
      ]}
      pointerEvents="box-none"
    >
      <ThemedButton
        style={[
          styles.button,
          {
            borderRadius: tokens.radius.xxl,
            backgroundColor: buttonColor,
            shadowColor,
            shadowOpacity: disabled ? 0 : 0.18,
            elevation: disabled ? 0 : 5,
          },
          buttonStyle,
        ]}
        onPress={onPress}
        variant="solid"
        buttonColors={{ light: buttonColor, dark: buttonColor }}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint}
        testID={testID}
        disabled={disabled}
        conditionallyDisabled={true}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color={textInvertedColor} />
        ) : (
          leadingContent
        )}
        <ThemedText type="defaultSemiBold" variant="inverted">
          {label}
        </ThemedText>
      </ThemedButton>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  button: {
    width: Math.min(wp("90%"), 400),
    height: hp("6.5%"),
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 0,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
  },
});
