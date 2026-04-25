// ============================================================================
// Gallery Types
// ============================================================================

import { TripImage, TripImageInsert } from "@/database.types";

// Runtime constants live in @/constants/gallery — re-exported for compatibility.
export {
    MAX_IMAGES_PER_TRIP,
    SIGNED_URL_EXPIRY_SECONDS,
    TRIP_IMAGES_BUCKET
} from "@/constants/gallery";

/** Insert payload without user_id (injected by service). */
export type AddTripImage = Omit<TripImageInsert, "user_id">;

/** A trip image row with a resolved display URL (signed URL). */
export type TripImageWithUrl = TripImage & {
  displayUrl: string;
};

/** Gallery section — a trip with its images, used on the gallery index. */
export type GallerySection = {
  tripId: string;
  countryCode: string;
  countryName: string;
  cityName: string | null;
  /** Stable SQLite city identity — used for locale-aware city name resolution. */
  cityId: string | null;
  startDate: string;
  endDate: string;
  transport: string;
  images: TripImageWithUrl[];
};
