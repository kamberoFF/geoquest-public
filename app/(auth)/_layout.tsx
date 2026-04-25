import { Fonts } from "@/constants/theme";
import { useTextColor } from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { Stack } from "expo-router";
import React from "react";
import { useTranslation } from "react-i18next";

const Layout = () => {
  const tokens = useUiTokens();
  const tintColor = useTextColor();
  const { t } = useTranslation();

  return (
    <Stack
      screenOptions={{
        headerTransparent: true,
        headerTintColor: tintColor,
        headerTitleStyle: {
          fontFamily: Fonts.bold,
          fontSize: tokens.typography.header,
          fontWeight: "700",
        },
      }}
    >
      <Stack.Screen
        name="signup"
        options={{
          title: t("auth.signUpHeader"),
        }}
      />
      <Stack.Screen
        name="login"
        options={{
          title: t("auth.logInHeader"),
        }}
      />
      {/* <Stack.Screen
        name="confirm-email"
        options={{
          title: "Confirm Email",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="reset-password"
        options={{
          title: "Reset Password",
          headerShown: false,
        }}
      /> */}
    </Stack>
  );
};

export default Layout;
