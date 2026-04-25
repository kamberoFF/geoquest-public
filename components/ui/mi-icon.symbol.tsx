// Fallback for using MaterialIcons on Android and web.

import { useTextColor } from "@/hooks/use-theme-color";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolWeight } from "expo-symbols";
import { ComponentProps } from "react";
import { type StyleProp, type TextStyle } from "react-native";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";

// type IconMapping = Record<SymbolViewProps['name'], ComponentProps<typeof FontAwesome>['name']>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */

const MAPPING = {
  map: "map",
  passport: "passport",
  plane: "airplanemode-active",
  people: "people",
  settings: "settings",
  palette: "palette",
  navigation: "navigation",
  "assistant-navigation": "assistant-navigation",
  language: "language",
  add: "add",
  close: "close",
  "insert-chart-outlined": "insert-chart-outlined",
  "outlined-flag": "outlined-flag",
  check: "check",
  checkmark: "check",
  "chevron-right": "chevron-right",
  "person-outline": "person-outline",
  person: "person",
  password: "password",
  notifications: "notifications",
  straighten: "straighten",
  lock: "lock",
  link: "link",
  info: "info",
  search: "search",
  calendar: "calendar-today",
  train: "train",
  car: "directions-car",
  bus: "directions-bus",
  delete: "delete-outline",
  "location-city": "location-city",
  "radio-button-checked": "radio-button-checked",
  "radio-button-unchecked": "radio-button-unchecked",
  place: "place",
  warning: "warning",
  "arrow-back": "arrow-back",
  "keyboard-arrow-down": "keyboard-arrow-down",
  "keyboard-arrow-up": "keyboard-arrow-up",
  "my-location": "my-location",
  "drag-handle": "drag-handle",
  "flight-takeoff": "flight-takeoff",
  "calendar-today": "calendar-today",
  explore: "explore",
  "error-outline": "error-outline",
  public: "public",
  "call-split": "call-split",
  "swap-horiz": "swap-horiz",
  image: "image",
  "broken-image": "broken-image",
  "photo-camera": "photo-camera",
};

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */

export function IconSymbol({
  name,
  size = hp("3%"),
  lightColor,
  darkColor,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  lightColor?: string;
  darkColor?: string;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  const color = useTextColor("primary", { light: lightColor, dark: darkColor });

  return (
    <MaterialIcons
      color={color}
      size={size}
      name={MAPPING[name] as ComponentProps<typeof MaterialIcons>["name"]}
      style={style}
    />
  );
}
