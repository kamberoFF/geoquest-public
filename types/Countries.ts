// ============================================================================
// TYPES
// ============================================================================
import { CountryInsert, CountryUpdate } from "@/database.types";

export type AddCountry = Omit<CountryInsert, "user_id">;
export type UpdateCountry = Omit<CountryUpdate, "user_id">;
