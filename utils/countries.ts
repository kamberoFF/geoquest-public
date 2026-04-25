import {
    TRANSCONTINENTAL_COUNTRIES,
    type TranscontinentalKey,
} from "@/constants/regions";
import type { Locale } from "@/lib/locale-preference";

/**
 * Resolves which continent(s) a country belongs to, respecting transcontinental preferences.
 * For transcontinental countries, returns the user's preferred continent.
 * For "Both", returns all continents.
 * For non-transcontinental countries, returns the continent(s) as-is.
 *
 * When locale is "bg" and continents_bg data is available, returns Bulgarian labels.
 * Preference resolution always uses the English arrays to match stored preference strings.
 */
export function resolveContinent(
  iso_a3: string,
  continents_en: string | string[],
  transcontinentalPrefs: Record<TranscontinentalKey, string>,
  locale?: Locale,
): string[] {
  let enContinents: string[];
  try {
    enContinents =
      typeof continents_en === "string"
        ? (JSON.parse(continents_en) as string[])
        : continents_en;
    if (!Array.isArray(enContinents)) enContinents = [];
  } catch {
    enContinents = [];
  }

  if (enContinents.length === 0) return [];

  if (locale === "bg") {
    const bgRaw =
      TRANSCONTINENTAL_COUNTRIES[iso_a3 as TranscontinentalKey]?.continents_bg;
    if (bgRaw && bgRaw.length > 0) {
      // Filter out the "И двата" / "Both" sentinel value
      const bgContinents = bgRaw.filter((c) => c !== "И двата");

      if (bgContinents.length <= 1) return bgContinents;

      const pref = transcontinentalPrefs[iso_a3 as TranscontinentalKey];
      if (!pref || pref === "Both") return bgContinents;

      // Resolve preference by matching pref against English array, then select
      // the same-index entry from the Bulgarian array.
      const prefIndex = enContinents.indexOf(pref);
      if (prefIndex >= 0 && prefIndex < bgContinents.length) {
        return [bgContinents[prefIndex]];
      }
      // Out-of-bounds guard: return full Bulgarian array
      return bgContinents;
    }
  }

  // English (or bg-fallback when continents_bg is absent) path
  if (enContinents.length <= 1) return enContinents;

  const pref = transcontinentalPrefs[iso_a3 as TranscontinentalKey];
  if (!pref || pref === "Both") return enContinents;
  return [pref];
}
