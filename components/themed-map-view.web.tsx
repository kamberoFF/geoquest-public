/**
 * Web stub for ThemedMapView.
 * react-native-maps uses native-only APIs that cannot bundle on web.
 * Expo Router's static web renderer pulls this file instead of the
 * native version, keeping the rest of the app (legal pages, etc.) web-safe.
 */
import React from "react";
import { View, ViewProps } from "react-native";

// Mirror the native props shape without importing react-native-maps.
export type ThemedMapViewProps = ViewProps & { customMapStyle?: unknown };

export const ThemedMapView = React.forwardRef<View, ThemedMapViewProps>(
  ({ style }, ref) => {
    // Map is not supported on web; render nothing.
    return <View ref={ref} style={style} />;
  },
);

ThemedMapView.displayName = "ThemedMapView";
