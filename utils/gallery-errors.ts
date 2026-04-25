import { type TFunction } from "i18next";

function getGalleryErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message.trim();
  }

  if (typeof error === "string") {
    return error.trim();
  }

  return "";
}

export function getFriendlyGalleryErrorMessage(
  error: unknown,
  fallback: string,
  t: TFunction,
): string {
  const rawMessage = getGalleryErrorMessage(error);
  const message = rawMessage.toLowerCase();

  if (error instanceof Error && error.name === "AbortError") {
    return t("errors.gallery.uploadCancelled");
  }

  if (message.includes("row-level security") || message.includes("rls")) {
    return t("errors.gallery.noPermission");
  }

  if (message.includes("timeout") || message.includes("timed out")) {
    return t("errors.gallery.requestTimeout");
  }

  if (
    message.includes("network failed") ||
    message.includes("network request failed")
  ) {
    return t("errors.gallery.networkFailed");
  }

  if (message.includes("no data")) {
    return t("errors.gallery.noData");
  }

  return rawMessage || fallback || t("errors.gallery.defaultFallback");
}
