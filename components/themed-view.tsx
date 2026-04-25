import { useBackgroundColor, VariantMap } from "@/hooks/use-theme-color";
import { Ref } from "react";
import { View, type ViewProps } from "react-native";

export type ThemedViewProps = ViewProps & {
  backgroundColors?: { light?: string; dark?: string };
  variant?: VariantMap["background"];
  ref?: Ref<View>;
};

export function ThemedView({
  style,
  backgroundColors,
  variant = "primary",
  ref,
  ...otherProps
}: ThemedViewProps) {
  const backgroundColor = useBackgroundColor(variant, backgroundColors);

  return (
    <View ref={ref} style={[{ backgroundColor }, style]} {...otherProps} />
  );
}
