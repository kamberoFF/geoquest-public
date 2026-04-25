import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import React from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";
import { ThemedText } from "../themed-text";

/**
 * Empty state for the gallery — shown when no trips have images.
 */
export function EmptyGallery() {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <MI name="image" size={hp("5%")} />
      <ThemedText type="defaultSemiBold" style={styles.title}>
        {t("gallery.emptyTitle")}
      </ThemedText>
      <ThemedText type="littleText" variant="secondary" style={styles.subtitle}>
        {t("gallery.emptySubtext")}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: hp("8%"),
    alignItems: "center",
    gap: hp("0.5%"),
  },
  title: {
    marginTop: hp("1.5%"),
  },
  subtitle: {
    textAlign: "center",
    maxWidth: "70%",
  },
});
