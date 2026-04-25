// --- Types ---

export const MIN_SEARCH_LENGTH = 3;
export const PAGE_SIZE = 15;

export type Continent =
  | "Africa"
  | "Antarctica"
  | "Asia"
  | "Europe"
  | "North America"
  | "Oceania"
  | "South America"
  | "Unknown";
export type PlaceType = "city" | "country" | "unknown";

export interface PlaceInfo {
  id: string;
  place_type: PlaceType;
  iso_a2: string;
  iso_a3: string;
  country_name: string;
  country_name_en: string;
  continent: string;
  continent_en: string;
  city_name: string | null;
  city_name_en: string | null;
  admin: string | null;
  lat: number | null;
  lng: number | null;
  population?: number;
  territory_key?: string | null;
}
