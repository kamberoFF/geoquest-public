import { useBackgroundColor, VariantMap } from "@/hooks/use-theme-color";
import { Ref } from "react";
import { View } from "react-native";
import {
    SafeAreaView,
    SafeAreaViewProps,
} from "react-native-safe-area-context";

export type ThemedSafeViewProps = SafeAreaViewProps & {
  backgroundColors?: { light?: string; dark?: string };
  variant?: VariantMap["background"];
  ref?: Ref<View>;
};

export function ThemedSafeView({
  style,
  backgroundColors,
  variant = "primary",
  ref,
  ...otherProps
}: ThemedSafeViewProps) {
  const backgroundColor = useBackgroundColor(variant, backgroundColors);

  return (
    <SafeAreaView
      ref={ref as any}
      edges={otherProps.edges}
      style={[{ backgroundColor }, style]}
      {...otherProps}
    />
  );
}
