import {
    VariantMap,
    useBorderColor,
    useForegroundColor,
} from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { Ref } from "react";
import { View, ViewProps } from "react-native";

type RadiusKey = keyof ReturnType<typeof useUiTokens>["radius"];

export type ThemedSurfaceProps = ViewProps & {
  surfaceColors?: { light?: string; dark?: string };
  borderColors?: { light?: string; dark?: string };
  variant?: VariantMap["foreground"];
  borderVariant?: VariantMap["border"];
  radius?: RadiusKey;
  bordered?: boolean;
  ref?: Ref<View>;
};

export function ThemedSurface({
  style,
  surfaceColors,
  borderColors,
  variant = "primary",
  borderVariant = "subtle",
  radius = "lg",
  bordered = true,
  ref,
  ...otherProps
}: ThemedSurfaceProps) {
  const tokens = useUiTokens();
  const backgroundColor = useForegroundColor(variant, surfaceColors);
  const borderColor = useBorderColor(borderVariant, borderColors);

  return (
    <View
      ref={ref}
      style={[
        {
          backgroundColor,
          borderRadius: tokens.radius[radius],
          borderColor,
          borderWidth: bordered ? 1 : 0,
        },
        style,
      ]}
      {...otherProps}
    />
  );
}
