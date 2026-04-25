import { Fonts } from "@/constants/theme";
import { useBackgroundColor, useTextColor } from "@/hooks/use-theme-color";
import { Stack } from "expo-router";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";

export default function TrackLayout() {
  const textColor = useTextColor();
  const bgColor = useBackgroundColor();
  // const router = useRouter();

  const commonHeaderOptions = {
    headerShown: true,
    headerStyle: { backgroundColor: bgColor },
    headerShadowVisible: false,
    headerTintColor: textColor,
  };

  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          ...commonHeaderOptions,
          title: "Track",
          headerTitleStyle: {
            fontFamily: Fonts.extraBold,
            fontSize: hp(2.2),
            fontWeight: "800",
          },
          // headerLeft: () => (
          //   <ThemedButton
          //     variant="ghost"
          //     style={{
          //       width: hp(5),
          //       height: hp(5),
          //       marginRight: wp(3),
          //       borderRadius: hp(2.5),
          //     }}
          //     onPress={() => router.back()}
          //     hitSlop={12}
          //     accessibilityRole="button"
          //     accessibilityLabel="Go back"
          //   >
          //     <MI
          //       name="arrow-back"
          //       lightColor={textColor}
          //       darkColor={textColor}
          //     />
          //   </ThemedButton>
          // ),
        }}
      />
      <Stack.Screen
        name="[countryName]"
        options={{
          ...commonHeaderOptions,
          title: "",
          headerTitleStyle: {
            fontFamily: Fonts.bold,
            fontSize: hp(2.2),
            fontWeight: "700",
          },
        }}
      />
    </Stack>
  );
}
