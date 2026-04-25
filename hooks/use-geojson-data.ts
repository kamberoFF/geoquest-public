import { useRegionPreferences } from "@/context/RegionPreferencesContext";
import type {
    Feature,
    FeatureCollection,
    GeoJsonProperties,
    Geometry,
} from "geojson";
import { useMemo } from "react";

// Static imports for all GeoJSON files
import baseCountries from "@/assets/geodata/countries.json";
import china from "@/assets/geodata/Disputed/china.json";
import chinaNoTaiwan from "@/assets/geodata/Disputed/china_no_taiwan.json";
import israel from "@/assets/geodata/Disputed/israel.json";
import israelNoPalestine from "@/assets/geodata/Disputed/israel_no_palestine.json";
import palestine from "@/assets/geodata/Disputed/palestine.json";
import russia from "@/assets/geodata/Disputed/russia.json";
import russiaNoCrimea from "@/assets/geodata/Disputed/russia_no_crimea.json";
import taiwan from "@/assets/geodata/Disputed/taiwan.json";
import ukraine from "@/assets/geodata/Disputed/ukraine.json";
import ukraineNoCrimea from "@/assets/geodata/Disputed/ukraine_no_crimea.json";
import ukUnified from "@/assets/geodata/uk.json";
import ukSplit from "@/assets/geodata/uk_split.json";

type GeoFeature = Feature<Geometry, GeoJsonProperties>;

type GeoCountryIdentity = {
  name: string;
  iso_a2?: string | null;
  iso_a3?: string | null;
};

const PROBLEMATIC_MICROSTATES = ["VA", "SM"]; // Vatican, San Marino

function applyStyles(
  features: GeoFeature[],
  determineStrokeColor: (country: GeoCountryIdentity) => string,
  determineFillColor: (country: GeoCountryIdentity) => string,
  determineStrokeWidth: (country: GeoCountryIdentity) => number,
) {
  return features.map((feature) => {
    const country = {
      name: feature.properties?.name?.en ?? "",
      iso_a2: feature.properties?.iso_a2 ?? null,
      iso_a3: feature.properties?.iso_a3 ?? null,
    };

    return {
      ...feature,
      properties: {
        ...feature.properties,
        stroke: determineStrokeColor(country),
        fill: determineFillColor(country),
        "stroke-width": determineStrokeWidth(country),
      },
    };
  });
}

export function useGeoJsonData(
  determineStrokeColor: (country: GeoCountryIdentity) => string,
  determineFillColor: (country: GeoCountryIdentity) => string,
  determineStrokeWidth: (country: GeoCountryIdentity) => number,
) {
  const { preferences } = useRegionPreferences();

  const combinedFeatures = useMemo(() => {
    const features: GeoFeature[] = [
      ...(baseCountries as FeatureCollection).features,
    ];

    // UK: unified or split
    if (preferences.ukMode === "split") {
      features.push(...(ukSplit as FeatureCollection).features);
    } else {
      features.push(...(ukUnified as FeatureCollection).features);
    }

    // Crimea
    const crmPref = preferences.disputedTerritories.CRM;
    if (crmPref === "UKR") {
      features.push(
        ...(ukraine as FeatureCollection).features,
        ...(russiaNoCrimea as FeatureCollection).features,
      );
    } else {
      features.push(
        ...(russia as FeatureCollection).features,
        ...(ukraineNoCrimea as FeatureCollection).features,
      );
    }

    // Palestine
    const psePref = preferences.disputedTerritories.PSE;
    if (psePref === "PSE") {
      features.push(
        ...(palestine as FeatureCollection).features,
        ...(israelNoPalestine as FeatureCollection).features,
      );
    } else {
      features.push(...(israel as FeatureCollection).features);
    }

    // Taiwan
    const twnPref = preferences.disputedTerritories.TWN;
    if (twnPref === "TWN") {
      features.push(
        ...(taiwan as FeatureCollection).features,
        ...(chinaNoTaiwan as FeatureCollection).features,
      );
    } else {
      features.push(...(china as FeatureCollection).features);
    }

    return features;
  }, [preferences.ukMode, preferences.disputedTerritories]);

  const geoJsonData = useMemo(() => {
    const countryFeatures = combinedFeatures.filter((feature) => {
      const iso_a2 = feature.properties?.iso_a2;
      const name = feature.properties?.name?.en;
      return iso_a2 && name && !PROBLEMATIC_MICROSTATES.includes(iso_a2);
    });

    return {
      type: "FeatureCollection" as const,
      features: applyStyles(
        countryFeatures,
        determineStrokeColor,
        determineFillColor,
        determineStrokeWidth,
      ),
    };
  }, [
    combinedFeatures,
    determineStrokeColor,
    determineFillColor,
    determineStrokeWidth,
  ]);

  const microstatesGeoJsonData = useMemo(() => {
    const microstateFeatures = combinedFeatures.filter((feature) =>
      PROBLEMATIC_MICROSTATES.includes(feature.properties?.iso_a2),
    );

    return {
      type: "FeatureCollection" as const,
      features: applyStyles(
        microstateFeatures,
        determineStrokeColor,
        determineFillColor,
        determineStrokeWidth,
      ),
    };
  }, [
    combinedFeatures,
    determineStrokeColor,
    determineFillColor,
    determineStrokeWidth,
  ]);

  return { geoJsonData, microstatesGeoJsonData };
}
