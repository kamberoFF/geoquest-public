/**
 * Centralized regular expressions for validation and sanitization.
 */

/**
 * Standard email validation regex.
 */
export const EMAIL_REGEX = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

/**
 * Regex for characters allowed in international place names and country names.
 * Supports Unicode letters (\p{L}), marks (\p{M}), numbers (\p{N}), spaces,
 * and common punctuation (dots, apostrophes, hyphens).
 */
export const INTERNATIONAL_PLACE_COUNTRY_ALLOWED_CHARS_REGEX =
  /[\p{L}\p{M}\p{N}\s.'’´`ʻ-]/u;

/**
 * Standard URL validation regex.
 */
export const URL_REGEX =
  /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/;

/**
 * Regex for typical alphanumeric usernames/IDs.
 */
export const ALPHANUMERIC_REGEX = /^[a-zA-Z0-9]*$/;
