import type { Href } from "expo-router";

/**
 * Public-mirror-safe URL and contact constants.
 * These placeholders keep the public repo free of private store/build links.
 */
export const WEB_BASE_URL =
  process.env.EXPO_PUBLIC_WEB_URL ?? "https://example.com";

export const LEGAL_ROUTES = {
  termsOfService: "/legal/terms-of-service",
  privacyPolicy: "/legal/privacy-policy",
  contact: "/legal/contact",
} as const;

export const STORE_LINKS = {
  appStore: process.env.EXPO_PUBLIC_APP_STORE_URL ?? "#",
  playStore: process.env.EXPO_PUBLIC_PLAY_STORE_URL ?? "#",
} as const;

export const SUPPORT_EMAIL =
  process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? "support@example.com";
export const SUPPORT_EMAIL_SUBJECT = "[GeoQuest Support] Help Request";
export const SUPPORT_EMAIL_MAILTO_URL: Href & string =
  `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
    SUPPORT_EMAIL_SUBJECT,
  )}` as Href & string;
