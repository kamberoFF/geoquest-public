import tinycolor from "tinycolor2";

/**
 * Returns a tinted (lightened) or shaded (darkened) version of the color
 * depending on its perceived lightness. `strength` is 0–1 (default 12%).
 */
export function getHighlightColor(color: string, strength = 0.12): string {
  const tc = tinycolor(color);
  if (!tc.isValid() || tc.getAlpha() === 0) return color;

  const amount = strength * 100;
  return (tc.isLight() ? tc.darken(amount) : tc.lighten(amount)).toHexString();
}

export function getTintedColor(color: string, strength = 0.12): string {
  const tc = tinycolor(color);
  if (!tc.isValid() || tc.getAlpha() === 0) return color;

  return tc.lighten(strength * 100).toHexString();
}

export function getShadedColor(color: string, strength = 0.12): string {
  const tc = tinycolor(color);
  if (!tc.isValid() || tc.getAlpha() === 0) return color;

  return tc.darken(strength * 100).toHexString();
}

/**
 * Returns the color as an rgba() string with the given alpha (0–1, default 12%).
 * Prefer semantic theme colors for component state fills so light and dark themes
 * can be tuned independently. Keep this for overlays, fades, media scrims, and
 * other cases where true transparency is the goal.
 */
export function withAlpha(color: string, alpha = 0.12): string {
  const tc = tinycolor(color);
  if (!tc.isValid() || tc.getAlpha() === 0) return color;

  return tc.setAlpha(Math.min(1, Math.max(0, alpha))).toRgbString();
}
