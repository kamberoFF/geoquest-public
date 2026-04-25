import {
  index,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

// ---------------------------------------------------------------------------
// countries
// ---------------------------------------------------------------------------
export const countries = sqliteTable(
  "countries",
  {
    id: text("id").primaryKey().notNull(),
    iso_a2: text("iso_a2"),
    iso_a3: text("iso_a3"),
    parent_sovereign_id: text("parent_sovereign_id"),
    name_en: text("name_en"),
    name_bg: text("name_bg"),
    continent_en: text("continent_en"),
    continent_bg: text("continent_bg"),
    continents_en: text("continents_en"),
    continents_bg: text("continents_bg"),
    area: real("area"),
    independent: integer("independent"),
    un_member: integer("un_member"),
    status: text("status"),
  },
  (table) => ({
    isoA2Idx: index("idx_countries_iso_a2").on(table.iso_a2),
    isoA3Idx: index("idx_countries_iso_a3").on(table.iso_a3),
    parentSovereignIdx: index("idx_countries_parent_sovereign_id").on(
      table.parent_sovereign_id,
    ),
  }),
);

// ---------------------------------------------------------------------------
// cities
// ---------------------------------------------------------------------------
export const cities = sqliteTable(
  "cities",
  {
    id: text("id").primaryKey().notNull(),
    name_en: text("name_en"),
    name_bg: text("name_bg"),
    lat: real("lat"),
    lng: real("lng"),
    country_iso2: text("country_iso2"),
    country_iso3: text("country_iso3"),
    parent_sovereign_id: text("parent_sovereign_id"),
    population: integer("population"),
    admin1_name_en: text("admin1_name_en"),
    admin1_name_bg: text("admin1_name_bg"),
  },
  (table) => ({
    countryIso2Idx: index("idx_cities_country_iso2").on(table.country_iso2),
    countryIso3Idx: index("idx_cities_country_iso3").on(table.country_iso3),
    parentSovereignIdx: index("idx_cities_parent_sovereign_id").on(
      table.parent_sovereign_id,
    ),
    populationIdx: index("idx_cities_population").on(table.population),
  }),
);

// ---------------------------------------------------------------------------
// disputed_territories
// ---------------------------------------------------------------------------
export const disputedTerritories = sqliteTable("disputed_territories", {
  territory_key: text("territory_key").primaryKey().notNull(),
  name_en: text("name_en"),
  name_bg: text("name_bg"),
  claimants: text("claimants"),
});

// ---------------------------------------------------------------------------
// disputed_cities
// ---------------------------------------------------------------------------
export const disputedCities = sqliteTable(
  "disputed_cities",
  {
    id: text("id").notNull(),
    claimant_iso3: text("claimant_iso3").notNull(),
    territory_key: text("territory_key"),
    name_en: text("name_en"),
    name_bg: text("name_bg"),
    lat: real("lat"),
    lng: real("lng"),
    population: integer("population"),
    admin1_name_en: text("admin1_name_en"),
    admin1_name_bg: text("admin1_name_bg"),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.id, table.claimant_iso3] }),
    territoryClaimantIdx: index("idx_disputed_cities_territory_claimant").on(
      table.territory_key,
      table.claimant_iso3,
    ),
  }),
);

// ---------------------------------------------------------------------------
// FTS5 virtual tables (read-only — created externally in bundled SQLite DB)
// ---------------------------------------------------------------------------
export const countriesFts = sqliteTable("countries_fts", {
  rowid: integer("rowid"),
  name_en: text("name_en"),
  name_bg: text("name_bg"),
});

export const citiesFts = sqliteTable("cities_fts", {
  rowid: integer("rowid"),
  name_en: text("name_en"),
  name_bg: text("name_bg"),
  admin1_name_en: text("admin1_name_en"),
  admin1_name_bg: text("admin1_name_bg"),
});

export const disputedCitiesFts = sqliteTable("disputed_cities_fts", {
  rowid: integer("rowid"),
  name_en: text("name_en"),
  name_bg: text("name_bg"),
  admin1_name_en: text("admin1_name_en"),
  admin1_name_bg: text("admin1_name_bg"),
});

// ---------------------------------------------------------------------------
// Inferred select types
// ---------------------------------------------------------------------------
export type DbCountry = typeof countries.$inferSelect;
export type DbCity = typeof cities.$inferSelect;
export type DbDisputedTerritory = typeof disputedTerritories.$inferSelect;
export type DbDisputedCity = typeof disputedCities.$inferSelect;
