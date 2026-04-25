import { DEFAULT_MAP_CAMERA } from "@/constants/map";
import { useCallback, useState } from "react";
import type MapView from "react-native-maps";
import type { LatLng } from "react-native-maps";

type InitialCamera = {
  latitude: number;
  longitude: number;
  zoom: number;
};

type SelectionState = {
  selectedCountryId: string | null;
  selectedCountryCode: string | null;
  selectedCountryIso3: string | null;
  selectedCountryName: string | null;
  selectedCountryNameEn: string | null;
  selectedCountryContinent: string | null;
  bottomSheetVisible: boolean;
};

type SelectCountryInput = {
  countryId: string;
  countryCode: string;
  countryIso3: string;
  countryName: string;
  countryNameEn: string;
  countryContinent: string | null;
  coordinates?: LatLng[];
};

const INITIAL_STATE: SelectionState = {
  selectedCountryId: null,
  selectedCountryCode: null,
  selectedCountryIso3: null,
  selectedCountryName: null,
  selectedCountryNameEn: null,
  selectedCountryContinent: null,
  bottomSheetVisible: false,
};

const ZOOM_ANIMATION_DURATION = 600;

function calculateBoundingRegion(coordinates: LatLng[]): {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
} {
  let minLat = coordinates[0].latitude;
  let maxLat = coordinates[0].latitude;
  let minLng = coordinates[0].longitude;
  let maxLng = coordinates[0].longitude;

  for (const coord of coordinates) {
    minLat = Math.min(minLat, coord.latitude);
    maxLat = Math.max(maxLat, coord.latitude);
    minLng = Math.min(minLng, coord.longitude);
    maxLng = Math.max(maxLng, coord.longitude);
  }

  const latitudeDelta = (maxLat - minLat) * 1.3; // Add 30% padding
  const longitudeDelta = (maxLng - minLng) * 1.3;

  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max(latitudeDelta, 0.5), // Minimum zoom level
    longitudeDelta: Math.max(longitudeDelta, 0.5),
  };
}

export function useCountrySelection(
  mapRef: React.RefObject<MapView | null>,
  initialCamera: InitialCamera = DEFAULT_MAP_CAMERA,
) {
  const [state, setState] = useState<SelectionState>(INITIAL_STATE);

  const selectCountry = useCallback(
    (input: SelectCountryInput) => {
      setState((prev) => {
        if (prev.selectedCountryIso3 === input.countryIso3) {
          return INITIAL_STATE;
        }
        return {
          selectedCountryId: input.countryId,
          selectedCountryCode: input.countryCode,
          selectedCountryIso3: input.countryIso3,
          selectedCountryName: input.countryName,
          selectedCountryNameEn: input.countryNameEn,
          selectedCountryContinent: input.countryContinent,
          bottomSheetVisible: true,
        };
      });

      if (input.coordinates && input.coordinates.length > 0 && mapRef.current) {
        const region = calculateBoundingRegion(input.coordinates);
        mapRef.current.animateToRegion(region, ZOOM_ANIMATION_DURATION);
      }
    },
    [mapRef],
  );

  const isSelected = useCallback(
    (iso3: string) => {
      return state.selectedCountryIso3 === iso3;
    },
    [state.selectedCountryIso3],
  );

  const closeBottomSheet = useCallback(() => {
    setState(INITIAL_STATE);
  }, []);

  const recenterMap = useCallback(() => {
    closeBottomSheet();
    if (!mapRef.current) return;

    mapRef.current.animateCamera(
      {
        center: {
          latitude: initialCamera.latitude,
          longitude: initialCamera.longitude,
        },
        heading: 0,
        pitch: 0,
        zoom: initialCamera.zoom,
      },
      { duration: 500 },
    );
  }, [
    closeBottomSheet,
    initialCamera.latitude,
    initialCamera.longitude,
    initialCamera.zoom,
    mapRef,
  ]);

  return {
    selectedCountryCode: state.selectedCountryCode,
    selectedCountryIso3: state.selectedCountryIso3,
    selectedCountryName: state.selectedCountryName,
    selectedCountryNameEn: state.selectedCountryNameEn,
    selectedCountryContinent: state.selectedCountryContinent,
    bottomSheetVisible: state.bottomSheetVisible,
    selectCountry,
    isSelected,
    closeBottomSheet,
    recenterMap,
  };
}
