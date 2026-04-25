import { useGradientColors, VariantMap } from "@/hooks/use-theme-color";
import { LinearGradient, LinearGradientProps } from "expo-linear-gradient";
import { Ref } from "react";
import { View } from "react-native";

type Props = {
  customGradientColors?: { light?: string[]; dark?: string[] };
  variant?: VariantMap["gradient"];
  ref?: Ref<View>;
} & Omit<LinearGradientProps, "colors">;

export function ThemedGradient({
  customGradientColors,
  variant = "primary",
  ref,
  ...otherProps
}: Props) {
  const themeGradientColors = useGradientColors(variant, customGradientColors);

  // Ensure we always pass at least two colors (LinearGradient requires a tuple with 2+ colors).
  function ensureAtLeastTwo(
    colors: string[] | undefined,
  ): [string, string, ...string[]] {
    if (!colors || colors.length === 0) {
      return ["transparent", "transparent"];
    }
    if (colors.length === 1) {
      return [colors[0], colors[0]];
    }
    return colors as [string, string, ...string[]];
  }

  const gradientColors = ensureAtLeastTwo(themeGradientColors);

  return (
    <LinearGradient ref={ref as any} colors={gradientColors} {...otherProps} />
  );
}
