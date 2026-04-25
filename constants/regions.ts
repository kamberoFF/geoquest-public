// ---------------------------------------------------------------------------
// Region & border preference types and placeholder data.
// Edit the records below to add/remove territories or change claimant lists.
// ---------------------------------------------------------------------------

// ── UK Mode ─────────────────────────────────────────────────────────────────

export type UkMode = "unified" | "split";

// ── Disputed Territories ────────────────────────────────────────────────────

export type DisputedTerritoryKey = "CRM" | "PSE" | "TWN";

export interface Claimant {
  iso3: string;
  iso2: string;
  name: string;
  name_bg: string;
}

export interface DisputedTerritory {
  name: string;
  name_bg: string;
  claimants: [Claimant, Claimant];
}

export const DISPUTED_TERRITORIES: Record<
  DisputedTerritoryKey,
  DisputedTerritory
> = {
  CRM: {
    name: "Crimea",
    name_bg: "Крим",
    claimants: [
      { iso3: "UKR", iso2: "UA", name: "Ukraine", name_bg: "Украйна" },
      { iso3: "RUS", iso2: "RU", name: "Russia", name_bg: "Русия" },
    ],
  },
  PSE: {
    name: "Palestine",
    name_bg: "Палестина",
    claimants: [
      { iso3: "PSE", iso2: "PS", name: "Palestine", name_bg: "Палестина" },
      { iso3: "ISR", iso2: "IL", name: "Israel", name_bg: "Израел" },
    ],
  },
  TWN: {
    name: "Taiwan",
    name_bg: "Тайван",
    claimants: [
      { iso3: "TWN", iso2: "TW", name: "Taiwan", name_bg: "Тайван" },
      { iso3: "CHN", iso2: "CN", name: "China", name_bg: "Китай" },
    ],
  },
};

// ── Transcontinental Countries ──────────────────────────────────────────────

export type TranscontinentalKey =
  | "AZE"
  | "CYP"
  | "EGY"
  | "GEO"
  | "KAZ"
  | "PAN"
  | "RUS"
  | "TUR";

export interface TranscontinentalCountry {
  name: string;
  name_bg: string;
  iso3: string;
  continents: string[];
  continents_bg: string[];
}

export const TRANSCONTINENTAL_COUNTRIES: Record<
  TranscontinentalKey,
  TranscontinentalCountry
> = {
  AZE: {
    name: "Azerbaijan",
    name_bg: "Азербайджан",
    iso3: "AZE",
    continents: ["Europe", "Asia", "Both"],
    continents_bg: ["Европа", "Азия", "И двата"],
  },
  CYP: {
    name: "Cyprus",
    name_bg: "Кипър",
    iso3: "CYP",
    continents: ["Europe", "Asia", "Both"],
    continents_bg: ["Европа", "Азия", "И двата"],
  },
  EGY: {
    name: "Egypt",
    name_bg: "Египет",
    iso3: "EGY",
    continents: ["Africa", "Asia", "Both"],
    continents_bg: ["Африка", "Азия", "И двата"],
  },
  GEO: {
    name: "Georgia",
    name_bg: "Грузия",
    iso3: "GEO",
    continents: ["Europe", "Asia", "Both"],
    continents_bg: ["Европа", "Азия", "И двата"],
  },
  KAZ: {
    name: "Kazakhstan",
    name_bg: "Казахстан",
    iso3: "KAZ",
    continents: ["Europe", "Asia", "Both"],
    continents_bg: ["Европа", "Азия", "И двата"],
  },
  PAN: {
    name: "Panama",
    name_bg: "Панама",
    iso3: "PAN",
    continents: ["North America", "South America", "Both"],
    continents_bg: ["Северна Америка", "Южна Америка", "И двата"],
  },
  RUS: {
    name: "Russia",
    name_bg: "Русия",
    iso3: "RUS",
    continents: ["Europe", "Asia", "Both"],
    continents_bg: ["Европа", "Азия", "И двата"],
  },
  TUR: {
    name: "Türkiye",
    name_bg: "Турция",
    iso3: "TUR",
    continents: ["Europe", "Asia", "Both"],
    continents_bg: ["Европа", "Азия", "И двата"],
  },
};

// ── Combined Preferences ────────────────────────────────────────────────────

export interface RegionPreferences {
  ukMode: UkMode;
  disputedTerritories: Record<DisputedTerritoryKey, string>;
  transcontinentalCountries: Record<TranscontinentalKey, string>;
}

export const DEFAULT_REGION_PREFERENCES: RegionPreferences = {
  ukMode: "unified",
  disputedTerritories: {
    CRM: DISPUTED_TERRITORIES.CRM.claimants[0].iso3,
    PSE: DISPUTED_TERRITORIES.PSE.claimants[0].iso3,
    TWN: DISPUTED_TERRITORIES.TWN.claimants[0].iso3,
  },
  transcontinentalCountries: {
    AZE: TRANSCONTINENTAL_COUNTRIES.AZE.continents[0],
    CYP: TRANSCONTINENTAL_COUNTRIES.CYP.continents[0],
    EGY: TRANSCONTINENTAL_COUNTRIES.EGY.continents[0],
    GEO: TRANSCONTINENTAL_COUNTRIES.GEO.continents[0],
    KAZ: TRANSCONTINENTAL_COUNTRIES.KAZ.continents[0],
    PAN: TRANSCONTINENTAL_COUNTRIES.PAN.continents[0],
    RUS: TRANSCONTINENTAL_COUNTRIES.RUS.continents[0],
    TUR: TRANSCONTINENTAL_COUNTRIES.TUR.continents[0],
  },
};
