import { IconSymbol as FA6 } from "@/components/ui/fa6-icon.symbol";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import {
    useAccentColor,
    useBackgroundColor,
    useTextColor,
} from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { Tabs } from "expo-router";
import React from "react";
import { useTranslation } from "react-i18next";

export default function CoreLayout() {
  const tokens = useUiTokens();
  const { t } = useTranslation();
  const activeColor = useAccentColor();
  const inactiveColor = useTextColor("secondary");
  const textColor = useTextColor();
  const backgroundColor = useBackgroundColor();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: activeColor,
        tabBarInactiveTintColor: inactiveColor,
        tabBarStyle: { backgroundColor },
        headerStyle: { backgroundColor },
        headerTintColor: textColor,
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="map"
        options={{
          headerShown: false,
          title: t("tabs.map"),
          tabBarIcon: ({ color }) => (
            <MI
              name="map"
              size={tokens.size.tabIcon}
              lightColor={color}
              darkColor={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="trips"
        options={{
          title: t("tabs.trips"),
          tabBarIcon: ({ color }) => (
            <MI
              name="plane"
              size={tokens.size.tabIcon}
              lightColor={color}
              darkColor={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="passport"
        options={{
          title: t("tabs.passport"),
          tabBarIcon: ({ color }) => (
            <FA6
              name="passport"
              size={tokens.size.tabIcon}
              lightColor={color}
              darkColor={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="gallery"
        options={{
          title: t("tabs.gallery"),
          tabBarIcon: ({ color }) => (
            <MI
              name="image"
              size={tokens.size.tabIcon}
              lightColor={color}
              darkColor={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t("tabs.settings"),
          tabBarIcon: ({ color }) => (
            <MI
              name="settings"
              size={tokens.size.tabIcon}
              lightColor={color}
              darkColor={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
