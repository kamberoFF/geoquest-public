// ============================================================================
// TYPES
// ============================================================================

import { FullTripInsert, FullTripUpdate } from "@/database.types";

export type TripTransport = "plane" | "train" | "car" | "bus" | "unknown";

export type ContextAddTrip = FullTripInsert;
export type ContextUpdateTrip = FullTripUpdate;
