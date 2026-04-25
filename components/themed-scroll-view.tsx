import { Ref } from "react";
import { ScrollView, type ScrollViewProps } from "react-native";

import { useBackgroundColor, VariantMap } from "@/hooks/use-theme-color";

export type ThemedScrollViewProps = ScrollViewProps & {
  backgroundColors?: { light?: string; dark?: string };
  variant?: VariantMap["background"];
  ref?: Ref<ScrollView>;
};

export function ThemedScrollView({
  style,
  backgroundColors,
  variant = "primary",
  ref,
  ...otherProps
}: ThemedScrollViewProps) {
  const backgroundColor = useBackgroundColor(variant, backgroundColors);

  // Apply backgroundColor to the style so the whole scroll view is colored,
  // not just the immediate content container.
  return (
    <ScrollView
      ref={ref}
      style={[{ backgroundColor }, style]}
      {...otherProps}
    />
  );
}
