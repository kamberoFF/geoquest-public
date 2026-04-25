import { type TFunction } from "i18next";

export function getAuthErrorMessage(
  error: unknown,
  fallback: string,
  t: TFunction,
): string {
  const rawMessage =
    error instanceof Error
      ? error.message
      : typeof error === "string"
      ? error
      : "";

  const message = rawMessage.trim();
  const normalized = message.toLowerCase();

  if (
    normalized.includes("invalid login credentials") ||
    normalized.includes("invalid_credentials") ||
    normalized.includes("invalid_grant")
  ) {
    return t("errors.auth.invalidCredentials");
  }

  if (normalized.includes("email not confirmed")) {
    return t("errors.auth.emailNotConfirmed");
  }

  if (
    normalized.includes("too many requests") ||
    normalized.includes("rate limit") ||
    normalized.includes("rate_limit")
  ) {
    return t("errors.auth.tooManyRequests");
  }

  if (normalized.includes("timeout") || normalized.includes("timed out")) {
    return t("errors.auth.requestTimeout");
  }

  if (
    normalized.includes("network failed") ||
    normalized.includes("network request failed")
  ) {
    return t("errors.auth.networkFailed");
  }
  if (
    normalized.includes("same_password") ||
    normalized.includes("should be different from the old password") ||
    normalized.includes("different from your current password")
  ) {
    return t("errors.auth.samePassword");
  }
  return message || fallback;
}
