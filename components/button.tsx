import {
    useAccentColor,
    useBorderColor,
    useForegroundColor,
    useInfoColor,
    useStateColor,
    VariantMap,
} from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { getHighlightColor } from "@/utils/colors";
import { Ref } from "react";
import { Pressable, PressableProps, View, ViewStyle } from "react-native";
import { widthPercentageToDP as wp } from "react-native-responsive-screen";

type Props = {
  buttonColors?: { light?: string; dark?: string };
  borderColors?: { light?: string; dark?: string };
  buttonColor?: VariantMap["foreground"];
  borderVariant?: VariantMap["border"];
  variant?:
    | "solid"
    | "outline"
    | "ghost"
    | "destructive"
    | "unstyled"
    | "brand"
    | "success";
  feedback?: boolean;
  conditionallyDisabled?: boolean;
  ref?: Ref<View>;
} & PressableProps;

type ButtonVariant = NonNullable<Props["variant"]>;

export function ThemedButton({
  style,
  buttonColors,
  borderColors,
  buttonColor = "primary",
  borderVariant = "default",
  variant = "solid",
  feedback = true,
  disabled,
  conditionallyDisabled = false,
  children,
  ref,
  accessibilityRole,
  accessible,
  ...pressableProps
}: Props) {
  const tokens = useUiTokens();
  const backgroundColor = useForegroundColor(buttonColor, buttonColors);
  const borderColor = useBorderColor(borderVariant, borderColors);
  const pressedColor = useStateColor("pressed");
  const pressedStrongColor = useStateColor("pressedStrong");
  const brandColor = useAccentColor();
  const successColor = useInfoColor("success");
  const destructiveColor = useInfoColor("destructive");
  const sharedStyle: ViewStyle = {
    flexDirection: "row",
    width: Math.min(wp("33%"), 200),
    height: tokens.size.controlHeight,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.sm,
    padding: tokens.spacing.sm,
    gap: tokens.spacing.controlGap,
  };

  const variantStyles: Record<ButtonVariant, ViewStyle> = {
    brand: { backgroundColor: brandColor },
    success: { backgroundColor: successColor },
    solid: { backgroundColor },
    outline: {
      backgroundColor: "transparent",
      borderColor,
      borderWidth: 1,
    },
    ghost: { backgroundColor: "transparent" },
    destructive: { backgroundColor: destructiveColor },
    unstyled: {},
  };

  const pressedStyles: Record<ButtonVariant, ViewStyle> = {
    unstyled: { opacity: 0.75 },
    ghost: { backgroundColor: pressedColor },
    outline: { backgroundColor: pressedStrongColor },
    destructive: {
      backgroundColor: getHighlightColor(destructiveColor),
    },
    brand: { backgroundColor: getHighlightColor(brandColor) },
    success: { backgroundColor: getHighlightColor(successColor, 0.05) },
    solid: { backgroundColor: getHighlightColor(backgroundColor) },
  };

  const baseAndVariantStyles: ViewStyle[] = [
    ...(variant === "unstyled" ? [] : [sharedStyle]),
    variantStyles[variant],
  ];

  const disabledStyle: ViewStyle = disabled
    ? { opacity: conditionallyDisabled ? 1 : 0.5, pointerEvents: "none" }
    : {};

  const getPressedStyle = (pressed: boolean): ViewStyle => {
    if (disabled || !feedback || !pressed) {
      return {};
    }

    return pressedStyles[variant];
  };

  return (
    <Pressable
      ref={ref}
      accessible={accessible ?? true}
      accessibilityRole={accessibilityRole ?? "button"}
      accessibilityState={{ disabled: !!disabled }}
      style={(state) => [
        ...baseAndVariantStyles,
        getPressedStyle(state.pressed),
        typeof style === "function" ? style(state) : style,
        disabledStyle,
      ]}
      disabled={disabled}
      {...pressableProps}
    >
      {children}
    </Pressable>
  );
}
