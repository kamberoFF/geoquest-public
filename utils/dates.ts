// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Extract a `yyyy-mm-dd` date-only string from any date representation.
 *
 * Handles:
 *  - date-only strings    "2026-02-15"           → "2026-02-15"
 *  - ISO timestamps       "2026-02-15T00:00:00+00:00" → local date
 *  - full ISO with Z      "2026-02-15T23:30:00Z" → local date
 *
 * The conversion respects the device's local timezone so that a trip stored
 * at UTC midnight always shows the correct calendar date for the user.
 */
export function toDateOnly(value: string): string {
  // Already date-only — fast path
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

  // Contains a time component — parse and re-format in local tz
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value; // unparseable, return as-is
  return formatISODateLocal(d);
}

export function isValidISODate(value: string): boolean {
  const dateOnly = toDateOnly(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) return false;
  const date = new Date(`${dateOnly}T00:00:00Z`);
  return !Number.isNaN(date.getTime());
}

export function inclusiveDurationDays(
  startDate: string,
  endDate: string,
): number {
  const start = new Date(`${toDateOnly(startDate)}T00:00:00Z`).getTime();
  const end = new Date(`${toDateOnly(endDate)}T00:00:00Z`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  const diffDays = Math.floor((end - start) / (1000 * 60 * 60 * 24));
  return diffDays >= 0 ? diffDays + 1 : 0;
}

export function formatISODateLocal(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function parseISODateLocal(value: string): Date {
  const dateOnly = toDateOnly(value);
  const [yyyy, mm, dd] = dateOnly.split("-").map((p) => Number(p));
  if (!yyyy || !mm || !dd) return new Date();
  return new Date(yyyy, mm - 1, dd);
}

const MONTH_ABBR: Record<string, string[]> = {
  en: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ],
  bg: [
    "яну",
    "фев",
    "мар",
    "апр",
    "май",
    "юни",
    "юли",
    "авг",
    "сеп",
    "окт",
    "ное",
    "дек",
  ],
};

export function getMonthAbbr(
  monthIndex: number,
  locale: string = "en",
): string {
  const months = MONTH_ABBR[locale] ?? MONTH_ABBR.en;
  return months[monthIndex] ?? "";
}

export function formatTripDateRange(
  startDate: string,
  endDate: string,
  locale: string = "en",
): string {
  const s = toDateOnly(startDate);
  const e = toDateOnly(endDate);
  const isISO = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);
  if (!isISO(s) || !isISO(e)) return `${startDate} - ${endDate}`;

  const start = new Date(`${s}T00:00:00Z`);
  const end = new Date(`${e}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()))
    return `${startDate} - ${endDate}`;

  const sm = getMonthAbbr(start.getUTCMonth(), locale);
  const em = getMonthAbbr(end.getUTCMonth(), locale);
  const sd = start.getUTCDate();
  const ed = end.getUTCDate();
  const sy = start.getUTCFullYear();
  const ey = end.getUTCFullYear();

  if (sy !== ey) {
    return `${sm} ${sd}, ${sy} - ${em} ${ed}, ${ey}`;
  }

  if (start.getUTCMonth() === end.getUTCMonth()) {
    return `${sm} ${sd} - ${ed}`;
  }

  return `${sm} ${sd} - ${em} ${ed}`;
}
