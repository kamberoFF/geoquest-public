import {
    darkGrayscaleStyle,
    lightGrayscaleStyle,
} from "@/constants/map-styles";
import { useColorScheme } from "@/hooks/use-color-scheme";
import React from "react";
import MapView, { MapViewProps } from "react-native-maps";

// ============================================================================
// THEMED MAP VIEW COMPONENT
// ============================================================================

export type ThemedMapViewProps = MapViewProps;

export const ThemedMapView = React.forwardRef<MapView, ThemedMapViewProps>(
  ({ customMapStyle, ...otherProps }, ref) => {
    const colorScheme = useColorScheme();

    // Use the appropriate grayscale style based on theme
    const mapStyle =
      customMapStyle ||
      (colorScheme === "dark" ? darkGrayscaleStyle : lightGrayscaleStyle);

    return (
      <MapView
        provider="google"
        ref={ref}
        customMapStyle={mapStyle}
        {...otherProps}
      />
    );
  },
);

ThemedMapView.displayName = "ThemedMapView";
