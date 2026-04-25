/**
 * Theme color hooks for accessing the new nested color structure.
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Colors, ColorsType } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

export type VariantMap = {
  [K in keyof ColorsType]: keyof ColorsType[K];
};

export type ColorCategory = keyof ColorsType;

export type ColorVariant<C extends ColorCategory> = VariantMap[C];
export type ThemeColorsWithInfo = ColorsType & {
  info: typeof Colors.info;
};

/**
 * Get the current theme's colors object plus shared info colors
 */
export function useThemeColors(): ThemeColorsWithInfo {
  const theme = useColorScheme() ?? "light";
  return {
    ...Colors[theme],
    info: Colors.info,
  };
}

export function useCategoryColors<C extends ColorCategory>(
  category: C,
): ColorsType[C] {
  const theme = useColorScheme() ?? "light";
  return Colors[theme][category];
}

/**
 * Get a specific color from the theme with optional override
 * @param category - The color category (text, background, foreground, tint, gradient)
 * @param variant - The variant within the category (primary, secondary, tertiary, inverted, 100, 300, 500, 700, 900)
 * @param override - Optional override colors { light?: string, dark?: string }
 */
export function useThemeColor<
  C extends ColorCategory,
  V extends ColorVariant<C>,
  T = ColorsType[C][V],
>(category: C, variant: V, override?: { light?: T; dark?: T }): T {
  const theme = useColorScheme() ?? "light";

  if (override?.[theme]) {
    return override[theme] as T;
  }

  const categoryColors = Colors[theme][category];
  const value = categoryColors[variant];

  // Fall back to the first key in the category if the variant is missing
  return (value ??
    categoryColors[
      Object.keys(categoryColors)[0] as keyof typeof categoryColors
    ]) as T;
}

/**
 * Get text colors from the theme
 */
export function useTextColor(
  variant: VariantMap["text"] = "primary",
  override?: { light?: string; dark?: string },
) {
  return useThemeColor("text", variant, override);
}

/**
 * Get border colors from the theme
 */
export function useBorderColor(
  variant: VariantMap["border"] = "default",
  override?: { light?: string; dark?: string },
) {
  return useThemeColor("border", variant, override);
}

/**
 * Get semantic interaction and state colors from the theme
 */
export function useStateColor(
  variant: VariantMap["state"] = "pressed",
  override?: { light?: string; dark?: string },
) {
  return useThemeColor("state", variant, override);
}

/**
 * Get background colors from the theme
 */
export function useBackgroundColor(
  variant: VariantMap["background"] = "primary",
  override?: { light?: string; dark?: string },
) {
  return useThemeColor("background", variant, override);
}

/**
 * Get foreground colors from the theme (cards, containers)
 */
export function useForegroundColor(
  variant: VariantMap["foreground"] = "primary",
  override?: { light?: string; dark?: string },
) {
  return useThemeColor("foreground", variant, override);
}

/**
 * Get tint/accent colors from the theme
 */
export function useTintColor(
  variant: VariantMap["tint"] = 500,
  override?: { light?: string; dark?: string },
) {
  return useThemeColor("tint", variant, override);
}

/**
 * Get shade colors from the theme (borders, dividers, subtle backgrounds)
 */
export function useShadeColor(
  variant: VariantMap["shade"] = 500,
  override?: { light?: string; dark?: string },
) {
  return useThemeColor("shade", variant, override);
}

/**
 * Get map colors from the theme
 */
export function useMapColor(
  variant: VariantMap["map"],
  override?: { light?: string; dark?: string },
) {
  return useThemeColor("map", variant, override);
}

/**
 * Get gradient colors from the theme
 */
export function useGradientColors(
  variant: VariantMap["gradient"] = "primary",
  override?: { light?: string[]; dark?: string[] },
) {
  return useThemeColor("gradient", variant, override);
}

export function useEffectColor(
  variant: VariantMap["effect"] = "overlay",
  override?: { light?: string; dark?: string },
) {
  return useThemeColor("effect", variant, override);
}

/**
 * Get the primary accent color for each theme.
 * Use this instead of useTintColor(500) when the intent is "main interactive accent".
 */
export function useAccentColor(override?: { light?: string; dark?: string }) {
  return useTintColor(500, override);
}

/**
 * Get info/status colors (these are theme-independent)
 */
export function useInfoColor(type: keyof typeof Colors.info): string {
  return Colors.info[type];
}
