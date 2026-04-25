/** Commonly recognised sovereign states (UN members + observers). */
export const TOTAL_COUNTRIES = 196;

/** UK split mode adds ENG, SCT, WLS, NIR and removes GBR (net +3). */
export const TOTAL_COUNTRIES_UK_SPLIT = TOTAL_COUNTRIES + 3;

export const DEFAULT_MAP_REGION = {
  // Center on Bulgaria initially
  latitude: 42.5,
  longitude: 25.0,
  // Zoom level (higher = more zoomed out)
  latitudeDelta: 8,
  longitudeDelta: 8,
};

export const DEFAULT_MAP_CAMERA = {
  latitude: 42.5,
  longitude: 25.0,
  zoom: 6,
};
