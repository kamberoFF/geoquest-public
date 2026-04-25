/**
 * Utility for mapping Supabase Storage error codes to user-friendly messages.
 */

export function getFriendlyStorageErrorMessage(
  error: unknown,
  fallback = "Storage operation failed. Please try again.",
): string {
  if (!error) return "";

  let message = "";
  if (error instanceof Error) {
    message = error.message.toLowerCase();
  } else if (typeof error === "string") {
    message = error.toLowerCase();
  } else {
    return fallback;
  }

  // Common Supabase Storage error strings/codes
  if (message.includes("timeout") || message.includes("timed out")) {
    return "The upload timed out. Please check your connection and try again.";
  }

  if (message.includes("payload too large") || message.includes("413")) {
    return "The image is too large. Please choose a smaller file.";
  }

  if (message.includes("not found") || message.includes("404")) {
    return "The requested file could not be found.";
  }

  if (message.includes("new row violates row-level security") || message.includes("row-level security") || message.includes("403")) {
    return "You do not have permission to perform this storage action. Please sign in again.";
  }

  if (message.includes("quota exceeded") || message.includes("storage limit")) {
    return "Storage limit exceeded. Please contact support or clear some space.";
  }

  if (message.includes("network request failed") || message.includes("failed to fetch")) {
    return "Network error. Please check your internet connection and try again.";
  }

  // Return the raw error message if it's already somewhat friendly, or fallback
  return error instanceof Error ? error.message : fallback;
}
