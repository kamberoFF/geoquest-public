import { EMAIL_REGEX } from "@/constants/regex";
import { type TFunction } from "i18next";

export function getEmailRules(t: TFunction) {
  return {
    required: t("validation.emailRequired"),
    pattern: {
      value: EMAIL_REGEX,
      message: t("validation.emailInvalid"),
    },
  };
}

export function getPasswordRules(t: TFunction) {
  return {
    required: t("validation.passwordRequired"),
    minLength: {
      value: 6,
      message: t("validation.passwordMinLength"),
    },
  };
}

export function normalizeEmailForAuth(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizePasswordForAuth(password: string): string {
  return password.trim();
}
