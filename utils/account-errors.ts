export function getAccountDeletionErrorMessage(
  error: unknown,
  fallback: string,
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
    normalized.includes("too many requests") ||
    normalized.includes("rate limit") ||
    normalized.includes("rate_limit")
  ) {
    return "Too many requests. Please wait a moment and try again.";
  }

  if (normalized.includes("timeout") || normalized.includes("timed out")) {
    return "Request timed out. Please check your connection and try again.";
  }

  if (
    normalized.includes("network failed") ||
    normalized.includes("network request failed")
  ) {
    return "Network error. Please check your connection and try again.";
  }

  if (normalized.includes("not authenticated")) {
    return "Your session has expired. Please sign in and try again.";
  }

  return message || fallback;
}
