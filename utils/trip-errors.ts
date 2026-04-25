import { type TFunction } from "i18next";

/**
 * Converts raw trip mutation errors into user-friendly messages.
 */
export function getFriendlyTripMutationErrorMessage(
  error: unknown,
  t: TFunction,
): string {
  const raw = error instanceof Error ? error.message : "";
  const msg = raw.toLowerCase();

  if (
    msg.includes("user_countries") &&
    (msg.includes("does not exist") || msg.includes("relation"))
  ) {
    return t("errors.trip.syncNotSetUp");
  }

  if (msg.includes("row-level security") || msg.includes("rls")) {
    return t("errors.trip.noPermission");
  }

  if (msg.includes("network") || msg.includes("fetch failed")) {
    return t("errors.trip.networkFailed");
  }

  if (msg.includes("timeout") || msg.includes("timed out")) {
    return t("errors.trip.requestTimeout");
  }

  return raw || t("errors.trip.defaultFallback");
}
