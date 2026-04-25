import { type TFunction } from "i18next";

type CountryErrorSeverity = "warning" | "error";

type CountryErrorDetails = {
  message: string;
  severity: CountryErrorSeverity;
};

function getCountryErrorCause(error: unknown): string {
  if (!(error instanceof Error) || typeof error.cause !== "string") {
    return "";
  }

  return error.cause.toLowerCase();
}

function getCountryErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message.trim();
  }

  if (typeof error === "string") {
    return error.trim();
  }

  return "";
}

export function getFriendlyCountryMutationErrorDetails(
  error: unknown,
  fallback: string,
  t: TFunction,
): CountryErrorDetails {
  const cause = getCountryErrorCause(error);
  const rawMessage = getCountryErrorMessage(error);
  const message = rawMessage.toLowerCase();

  if (cause === "has_trip" || cause === "has_trip(s)") {
    return {
      message: t("errors.country.hasTripLinked"),
      severity: "warning",
    };
  }

  if (message.includes("row-level security") || message.includes("rls")) {
    return {
      message: t("errors.country.noPermission"),
      severity: "error",
    };
  }

  if (message.includes("timeout") || message.includes("timed out")) {
    return {
      message: t("errors.country.requestTimeout"),
      severity: "error",
    };
  }

  if (
    message.includes("network failed") ||
    message.includes("network request failed")
  ) {
    return {
      message: t("errors.country.networkFailed"),
      severity: "error",
    };
  }

  if (cause === "invalid_country_update") {
    return {
      message: t("errors.country.invalidData"),
      severity: "error",
    };
  }

  return {
    message: fallback || t("errors.country.defaultFallback"),
    severity: "error",
  };
}
