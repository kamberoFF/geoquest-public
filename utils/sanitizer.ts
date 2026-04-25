import { INTERNATIONAL_PLACE_COUNTRY_ALLOWED_CHARS_REGEX } from "@/constants/regex";

export type SanitizeOptions = {
  trim?: boolean;
  collapseWhitespace?: boolean;
  maxLength?: number;
  allowNewlines?: boolean;
  allowedChars?: RegExp; // whitelist
  removeControlChars?: boolean;
};

export const SEARCH_INPUT_DEFAULT_SANITIZE_OPTIONS: SanitizeOptions = {
  maxLength: 255,
  allowedChars: INTERNATIONAL_PLACE_COUNTRY_ALLOWED_CHARS_REGEX,
};

export const PLACE_COUNTRY_SEARCH_SANITIZE_OPTIONS: SanitizeOptions = {
  maxLength: 100,
  allowedChars: INTERNATIONAL_PLACE_COUNTRY_ALLOWED_CHARS_REGEX,
};

export const PLACE_NAME_ALLOWED_CHARS_REGEX =
  INTERNATIONAL_PLACE_COUNTRY_ALLOWED_CHARS_REGEX;

export const PLACE_NAME_SANITIZE_OPTIONS =
  SEARCH_INPUT_DEFAULT_SANITIZE_OPTIONS;

export function sanitizeText(
  input: string,
  options: SanitizeOptions = {},
): string {
  if (typeof input !== "string") return "";

  const {
    trim = true,
    collapseWhitespace = true,
    maxLength,
    allowNewlines = false,
    allowedChars,
    removeControlChars = true,
  } = options;

  let text = input;

  // Normalize Unicode (kills weird lookalike characters)
  text = text.normalize("NFKC");

  // Remove control characters (except newline if allowed)
  if (removeControlChars) {
    const controlChars = allowNewlines
      ? /[\u0000-\u0009\u000B\u000C\u000E-\u001F\u007F]/g
      : /[\u0000-\u001F\u007F]/g;
    text = text.replace(controlChars, "");
  }

  // Optional character whitelist
  if (allowedChars) {
    const sanitizedFlags = allowedChars.flags.replace(/[gy]/g, "");
    const whitelist = new RegExp(
      `^(?:${allowedChars.source})$`,
      sanitizedFlags,
    );

    text = text
      .split("")
      .filter((char) => whitelist.exec(char) !== null)
      .join("");
  }

  // Normalize whitespace
  if (collapseWhitespace) {
    const whitespaceRegex = allowNewlines ? /[ \t]+/g : /\s+/g;
    text = text.replace(whitespaceRegex, " ");
  }

  if (trim) {
    text = text.trim();
  }

  if (typeof maxLength === "number") {
    text = text.slice(0, maxLength);
  }

  return text;
}
