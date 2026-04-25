/**
 * Get display name for a place (city or country)
 */
export function getPlaceDisplayName(
  countryName?: string | null,
  cityName?: string | null,
): string | null {
  if (cityName) {
    return cityName;
  }
  if (countryName) {
    return countryName;
  }
  return null;
}
