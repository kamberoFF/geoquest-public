import { DEFAULT_MAP_CAMERA, DEFAULT_MAP_REGION } from "@/constants/map";
import { withTimeout } from "@/utils/errors";
import { createLogger } from "@/utils/logger";
import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";

const logger = createLogger("UserLocation");

const LOCATION_TIMEOUT_MS = 4000;

/** Zoom level when centering on the user's current location. */
const USER_LOCATION_ZOOM = 6;

type UserLocationState = {
  /** Whether permission was granted. */
  granted: boolean;
  /** Whether the initial location fetch is still in progress. */
  isLoading: boolean;
  /** The user's coordinates, or `null` if unavailable. */
  coords: { latitude: number; longitude: number } | null;
  /** Whether location permission was explicitly denied by the user. */
  permissionDenied: boolean;
};

/**
 * Requests foreground location permission and fetches the fastest available position.
 *
 * Returns:
 * - `initialRegion` — for `<MapView initialRegion={…}>`.
 *   Falls back to `DEFAULT_MAP_REGION` if permission denied or unavailable.
 * - `initialCamera` — for `useCountrySelection(mapRef, initialCamera)`.
 *   Falls back to `DEFAULT_MAP_CAMERA` if unavailable.
 * - `granted` — whether permission was granted.
 * - `isLoading` — whether the location fetch is still pending.
 */
export function useUserLocation() {
  const [state, setState] = useState<UserLocationState>({
    granted: false,
    isLoading: true,
    coords: null,
    permissionDenied: false,
  });

  const hasRequested = useRef(false);

  useEffect(() => {
    if (hasRequested.current) return;
    hasRequested.current = true;

    let cancelled = false;

    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== "granted") {
          logger.log("Location permission denied — using fallback region");
          if (!cancelled) {
            setState({
              granted: false,
              isLoading: false,
              coords: null,
              permissionDenied: true,
            });
          }
          return;
        }

        const lastKnownLocation = await Location.getLastKnownPositionAsync();

        if (lastKnownLocation?.coords && !cancelled) {
          logger.log(
            `Using cached location: ${lastKnownLocation.coords.latitude.toFixed(
              4,
            )}, ${lastKnownLocation.coords.longitude.toFixed(4)}`,
          );

          setState({
            granted: true,
            isLoading: false,
            coords: {
              latitude: lastKnownLocation.coords.latitude,
              longitude: lastKnownLocation.coords.longitude,
            },
            permissionDenied: false,
          });
          return;
        }

        const location = await withTimeout(
          Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          }),
          LOCATION_TIMEOUT_MS,
          "Getting current location",
        );

        if (cancelled) {
          return;
        }

        logger.log(
          `Location acquired: ${location.coords.latitude.toFixed(
            4,
          )}, ${location.coords.longitude.toFixed(4)}`,
        );

        setState({
          granted: true,
          isLoading: false,
          coords: {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          },
          permissionDenied: false,
        });
      } catch (error) {
        if (cancelled) {
          return;
        }

        logger.error("Failed to get location", error);
        setState({
          granted: false,
          isLoading: false,
          coords: null,
          permissionDenied: false,
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const initialRegion = state.coords
    ? {
        latitude: state.coords.latitude,
        longitude: state.coords.longitude,
        latitudeDelta: 4,
        longitudeDelta: 4,
      }
    : DEFAULT_MAP_REGION;

  const initialCamera = state.coords
    ? {
        latitude: state.coords.latitude,
        longitude: state.coords.longitude,
        zoom: USER_LOCATION_ZOOM,
      }
    : DEFAULT_MAP_CAMERA;

  return {
    ...state,
    initialRegion,
    initialCamera,
  };
}
