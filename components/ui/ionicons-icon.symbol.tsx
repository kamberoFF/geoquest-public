// Fallback for using IonIcons on Android and web.

import { useTextColor } from "@/hooks/use-theme-color";
import IonIcons from "@expo/vector-icons/Ionicons";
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
  "shield-checkmark": "shield-checkmark",
  moon: "moon",
  "help-circle": "help-circle",
  "document-text": "document-text",
  "swap-horizontal": "swap-horizontal",
  "arrow-back": "arrow-back",
  "logo-apple-appstore": "logo-apple-appstore",
  "logo-google-playstore": "logo-google-playstore",
};

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */

export function IconSymbol({
  name,
  size = hp(3),
  lightColor,
  darkColor,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  lightColor?: string;
  darkColor?: string;
  style?: StyleProp<TextStyle>;
}) {
  const color = useTextColor("primary", { light: lightColor, dark: darkColor });

  return (
    <IonIcons
      color={color}
      size={size}
      name={MAPPING[name] as ComponentProps<typeof IonIcons>["name"]}
      style={style}
    />
  );
}
