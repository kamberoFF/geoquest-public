import { ThemedButton } from "@/components/button";
import { LoadingScreen } from "@/components/loading-screen";
import { CountryBottomSheet } from "@/components/map/map-bottom-sheet";
import {
  MapViewMode,
  ViewSelectorSheet,
} from "@/components/map/view-selector-sheet";
import { ThemedMapView } from "@/components/themed-map-view";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import { useCountrySelection } from "@/hooks/use-country-selection";
import { useGeoJsonData } from "@/hooks/use-geojson-data";
import { useLocale } from "@/hooks/use-locale";
import { useCategoryColors, useEffectColor } from "@/hooks/use-theme-color";
import { useToast } from "@/hooks/use-toast";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { useUserLocation } from "@/hooks/use-user-location";
import { useToggleCountry } from "@/mutations/useCountryMutations";
import { useCountriesData } from "@/queries/useCountries";
import { AddCountry } from "@/types/Countries";
import { PlaceInfo } from "@/types/CountriesInfo";
import { getFriendlyCountryMutationErrorDetails } from "@/utils/country-errors";
import { createLogger } from "@/utils/logger";
import { useRouter } from "expo-router";
import type { FeatureCollection, GeoJsonProperties, Geometry } from "geojson";
import type { ComponentProps } from "react";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type MapView from "react-native-maps";
import { Geojson, Marker, PROVIDER_GOOGLE } from "react-native-maps";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const logger = createLogger("Map");

const STROKE_WIDTH = {
  visitedAndSelected: 4,
  active: 3,
  default: 1,
} as const;

type MapFeatureCollection = FeatureCollection<Geometry, GeoJsonProperties>;
type MapCountryIdentity = {
  name: string;
  iso_a2?: string | null;
  iso_a3?: string | null;
};

export default function MapScreen() {
  const tokens = useUiTokens();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t } = useTranslation();
  const { locale } = useLocale();
  const mapColors = useCategoryColors("map");
  const shadowColor = useEffectColor("shadow");
  const { showError, showWarning } = useToast();
  const mapRef = useRef<MapView>(null);
  const [error, setError] = useState<Error | null>(null);

  const [mapViewMode, setMapViewMode] = useState<MapViewMode>("world");
  const [viewSelectorVisible, setViewSelectorVisible] = useState(false);

  const { isVisited, uniquePlacesQuery, normalizedPlaces } = useCountriesData();
  const toggleCountryMutation = useToggleCountry();

  const [isMapReady, setIsMapReady] = useState(false);
  const [hasCompletedInitialPaint, setHasCompletedInitialPaint] =
    useState(false);

  const cityMarkers = useMemo(
    () =>
      normalizedPlaces.filter(
        (p) => p.city != null && p.lat != null && p.lng != null,
      ),
    [normalizedPlaces],
  );

  const {
    initialRegion,
    initialCamera,
    isLoading: locationLoading,
    permissionDenied,
  } = useUserLocation();

  const {
    selectedCountryCode,
    selectedCountryIso3,
    selectedCountryName,
    selectedCountryNameEn,
    selectedCountryContinent,
    bottomSheetVisible,
    selectCountry,
    isSelected,
    closeBottomSheet,
    recenterMap,
  } = useCountrySelection(mapRef, initialCamera);

  const determineStrokeColor = useCallback(
    ({ name, iso_a2, iso_a3 }: MapCountryIdentity) => {
      const visited = isVisited(name, iso_a3, iso_a2);
      const selected = isSelected(iso_a3 ?? "");

      if (visited && selected) {
        return mapColors.stroke.visitedAndSelected;
      }
      if (visited) {
        return mapColors.stroke.visited;
      }
      if (selected) {
        return mapColors.stroke.selected;
      }
      return "transparent";
    },
    [isVisited, isSelected, mapColors],
  );

  const determineStrokeWidth = useCallback(
    ({ name, iso_a2, iso_a3 }: MapCountryIdentity) => {
      const visited = isVisited(name, iso_a3, iso_a2);
      const selected = isSelected(iso_a3 ?? "");

      if (visited && selected) {
        return STROKE_WIDTH.visitedAndSelected;
      }
      if (visited || selected) {
        return STROKE_WIDTH.active;
      }
      return STROKE_WIDTH.default;
    },
    [isVisited, isSelected],
  );

  const determineFillColor = useCallback(
    ({ name, iso_a2, iso_a3 }: MapCountryIdentity) => {
      const visited = isVisited(name, iso_a3, iso_a2);
      const selected = isSelected(iso_a3 ?? "");

      if (visited && selected) {
        return mapColors.fill.visitedAndSelected;
      }
      if (visited) {
        return mapColors.fill.visited;
      }
      if (selected) {
        return mapColors.fill.selected;
      }
      return "transparent";
    },
    [isVisited, isSelected, mapColors],
  );

  const { geoJsonData, microstatesGeoJsonData } = useGeoJsonData(
    determineStrokeColor,
    determineFillColor,
    determineStrokeWidth,
  );

  const hasInitialData =
    !uniquePlacesQuery.isLoading && !uniquePlacesQuery.isError;

  useEffect(() => {
    if (
      hasCompletedInitialPaint ||
      !isMapReady ||
      (!hasInitialData && !uniquePlacesQuery.isError)
    ) {
      return;
    }

    const timer = setTimeout(() => {
      setHasCompletedInitialPaint(true);
    }, 300);

    return () => clearTimeout(timer);
  }, [
    hasCompletedInitialPaint,
    isMapReady,
    hasInitialData,
    uniquePlacesQuery.isError,
  ]);

  const showInitialLoadingOverlay = !hasCompletedInitialPaint;

  type GeojsonOnPress = NonNullable<ComponentProps<typeof Geojson>["onPress"]>;

  const handleGeojsonPress = useCallback<GeojsonOnPress>(
    (fc) => {
      const props = fc?.feature?.properties;
      const id = props?.id as string;
      const iso_a2 = props?.iso_a2 as string;
      const iso_a3 = props?.iso_a3 as string;
      const name = (props?.name?.[locale] ?? props?.name?.en) as string;
      const nameEn = (props?.name?.en ?? name) as string;
      const continent = (props?.continents?.en as string[])?.[0] ?? "Unknown";
      const rawCoords = fc?.coordinates;
      const coordinates = Array.isArray(rawCoords) ? rawCoords : undefined;

      if (iso_a3 && name) {
        logger.log(`Selected country: ${name} (${iso_a3}), id: ${id}`);
        setViewSelectorVisible(false);
        selectCountry({
          countryId: id,
          countryCode: iso_a2,
          countryIso3: iso_a3,
          countryName: name,
          countryNameEn: nameEn,
          countryContinent: continent,
          coordinates,
        });
      }
    },
    [selectCountry, locale],
  );

  const toggleVisited = useCallback(
    async (country: AddCountry) => {
      try {
        await toggleCountryMutation.mutateAsync({
          type: "country",
          iso_a2: country.iso_a2,
          iso_a3: country.iso_a3,
          name: country.name,
          continent: country.continent,
          is_manual: true,
        });
      } catch (error) {
        setError(
          error instanceof Error
            ? error
            : new Error("Failed to toggle visited status.", {
                cause: "unknown",
              }),
        );
      }
    },
    [toggleCountryMutation],
  );

  useEffect(() => {
    if (error) {
      const details = getFriendlyCountryMutationErrorDetails(
        error,
        t("errors.country.defaultFallback"),
        t,
      );

      if (details.severity === "warning") {
        showWarning(details.message);
      } else {
        showError(details.message);
      }
      setError(null);
    }
  }, [error, showError, showWarning, t]);

  const bottomSheetCountry = useMemo(
    () => ({
      iso_a2: selectedCountryCode || "",
      iso_a3: selectedCountryIso3 || "",
      name: selectedCountryName || "",
    }),
    [selectedCountryCode, selectedCountryIso3, selectedCountryName],
  );

  const handleToggleCityVisited = useCallback(
    async (city: PlaceInfo) => {
      try {
        await toggleCountryMutation.mutateAsync({
          type: "city",
          iso_a2: city.iso_a2 ?? selectedCountryCode ?? "",
          iso_a3: city.iso_a3 ?? selectedCountryIso3 ?? "",
          name:
            city.country_name_en ??
            city.country_name ??
            selectedCountryNameEn ??
            selectedCountryName ??
            "",
          continent: city.continent_en ?? selectedCountryContinent ?? "Unknown",
          city: city.city_name_en ?? city.city_name ?? "",
          city_id: city.id ?? null,
          lat: city.lat,
          lng: city.lng,
          is_manual: true,
          disputed_territory_id: city.territory_key ?? null,
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err
            : new Error("Failed to toggle city.", { cause: "unknown" }),
        );
      }
    },
    [
      selectedCountryContinent,
      selectedCountryCode,
      selectedCountryIso3,
      selectedCountryNameEn,
      selectedCountryName,
      toggleCountryMutation,
    ],
  );

  return (
    <View style={{ flex: 1 }}>
      {!locationLoading && (
        <ThemedMapView
          ref={mapRef}
          style={{ flex: 1 }}
          provider={PROVIDER_GOOGLE}
          initialRegion={initialRegion}
          onMapReady={() => setIsMapReady(true)}
          onPress={() => {
            closeBottomSheet();
            setViewSelectorVisible(false);
          }}
          showsUserLocation
          showsMyLocationButton={false}
          showsCompass={false}
          zoomControlEnabled={false}
          mapType="standard"
          rotateEnabled={false}
          pitchEnabled={false}
          toolbarEnabled={false}
        >
          {hasInitialData && (
            <>
              <Geojson
                geojson={geoJsonData as MapFeatureCollection}
                tappable={true}
                zIndex={0}
                onPress={handleGeojsonPress}
              />

              <Geojson
                geojson={microstatesGeoJsonData as MapFeatureCollection}
                tappable={true}
                zIndex={1}
                onPress={handleGeojsonPress}
              />
            </>
          )}

          {mapViewMode === "cities" &&
            cityMarkers.map((city) => (
              <Marker
                key={
                  city.city_id
                    ? String(city.city_id)
                    : `${city.iso_a2}-${city.city}`
                }
                coordinate={{
                  latitude: city.lat!,
                  longitude: city.lng!,
                }}
                title={city.city ?? undefined}
                pinColor={mapColors.stroke.visited}
              />
            ))}
        </ThemedMapView>
      )}

      {showInitialLoadingOverlay && (
        <View style={styles.initialLoadingOverlay} pointerEvents="auto">
          <LoadingScreen />
        </View>
      )}

      {uniquePlacesQuery.isError && !showInitialLoadingOverlay && (
        <ThemedView style={styles.dataErrorOverlay}>
          <MI name="error-outline" size={hp(5)} />
          <ThemedText type="defaultBold" style={styles.dataErrorText}>
            {t("map.loadError")}
          </ThemedText>
          <ThemedButton
            variant="outline"
            onPress={() => void uniquePlacesQuery.refetch()}
            accessibilityLabel={t("common.tryAgain")}
            style={styles.dataErrorRetry}
          >
            <ThemedText type="defaultBold">{t("common.tryAgain")}</ThemedText>
          </ThemedButton>
        </ThemedView>
      )}

      {permissionDenied &&
        !locationLoading &&
        !uniquePlacesQuery.isError &&
        !showInitialLoadingOverlay && (
          <ThemedView style={styles.locationBanner}>
            <MI name="info" size={hp(2.25)} />
            <ThemedText style={styles.locationBannerText}>
              {t("map.locationPermissionDenied")}
            </ThemedText>
          </ThemedView>
        )}

      {!showInitialLoadingOverlay && !uniquePlacesQuery.isError && (
        <View style={[styles.topRightButtons, { top: insets.top }]}>
          <ThemedButton
            style={[
              styles.iconButton,
              {
                width: tokens.size.floatingControl,
                height: tokens.size.floatingControl,
                borderRadius: tokens.radius.lg,
                shadowColor,
              },
            ]}
            onPress={recenterMap}
            accessibilityLabel="Recenter map"
            accessibilityHint="Moves the map back to the default position"
            testID="map-recenter-button"
          >
            <MI name="navigation" size={hp(2.75)} />
          </ThemedButton>
        </View>
      )}

      {!showInitialLoadingOverlay && !uniquePlacesQuery.isError && (
        <ThemedButton
          style={[
            styles.bottomCardButton,
            { borderRadius: tokens.radius.pill, shadowColor },
          ]}
          accessibilityLabel="Change map view"
          accessibilityHint="Opens options for switching between world and city views"
          testID="map-view-mode-button"
          onPress={() => {
            closeBottomSheet();
            setViewSelectorVisible(true);
          }}
        >
          <MI
            name={mapViewMode === "cities" ? "location-city" : "language"}
            size={hp(3.5)}
          />
          <ThemedText type="defaultBold" style={{ fontSize: hp(2.25) }}>
            {mapViewMode === "cities"
              ? t("map.citiesButtonLabel")
              : t("map.worldButtonLabel")}
          </ThemedText>
        </ThemedButton>
      )}

      {!showInitialLoadingOverlay && !uniquePlacesQuery.isError && (
        <ThemedButton
          style={[
            styles.addButton,
            {
              width: tokens.size.floatingAction,
              height: tokens.size.floatingAction,
              borderRadius: tokens.radius.round,
              shadowColor,
            },
          ]}
          onPress={() => router.navigate("/track")}
          accessibilityLabel="Open visited places tracker"
          accessibilityHint="Navigates to the tracker for managing visited places"
          testID="map-track-button"
        >
          <MI name="add" size={hp(4)} />
        </ThemedButton>
      )}

      {!showInitialLoadingOverlay && !uniquePlacesQuery.isError && (
        <CountryBottomSheet
          visible={bottomSheetVisible}
          country={bottomSheetCountry}
          isVisited={isVisited(
            selectedCountryName || "",
            selectedCountryIso3,
            selectedCountryCode,
          )}
          mapViewMode={mapViewMode}
          onClose={closeBottomSheet}
          onCountryMetricsPress={() => {
            closeBottomSheet();
            router.push({
              pathname: "/(core)/country-metrics",
              params: {
                countryCode: selectedCountryIso3 || "",
                countryName: selectedCountryName || "",
                continent: selectedCountryContinent ?? "Unknown",
              },
            });
          }}
          onToggleCityVisited={handleToggleCityVisited}
          onToggleVisited={() =>
            toggleVisited({
              type: "country",
              iso_a2: selectedCountryCode || "",
              iso_a3: selectedCountryIso3 || "",
              name: selectedCountryNameEn || selectedCountryName || "",
              continent: selectedCountryContinent ?? "Unknown",
              is_manual: true,
            })
          }
        />
      )}

      {!showInitialLoadingOverlay && !uniquePlacesQuery.isError && (
        <ViewSelectorSheet
          visible={viewSelectorVisible}
          currentMode={mapViewMode}
          onSelectMode={setMapViewMode}
          onClose={() => setViewSelectorVisible(false)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  topRightButtons: {
    position: "absolute",
    right: wp(3),
  },
  iconButton: {
    elevation: 3,
  },
  bottomCardButton: {
    position: "absolute",
    width: wp(35.5),
    height: hp(6.25),
    bottom: hp(1),
    left: wp(2),
    elevation: 3,
  },
  addButton: {
    position: "absolute",
    bottom: hp(1),
    right: wp(2),
    elevation: 8,
  },
  initialLoadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 21,
  },
  dataErrorOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 20,
    alignItems: "center",
    justifyContent: "center",
    gap: hp(1.5),
    paddingHorizontal: wp(8),
  },
  dataErrorText: {
    textAlign: "center",
  },
  dataErrorRetry: {
    marginTop: hp(0.5),
    paddingHorizontal: wp(6),
  },
  locationBanner: {
    position: "absolute",
    bottom: hp(8),
    left: wp(2),
    right: wp(2),
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: wp(2),
    paddingVertical: hp(1),
    paddingHorizontal: wp(3),
    borderRadius: 8,
  },
  locationBannerText: {
    flex: 1,
    fontSize: hp(1.6),
  },
});
