import { ThemedButton } from "@/components/button";
import { FloatingActionFooter } from "@/components/floating-action-footer";
import { EmptyGallery } from "@/components/gallery/EmptyGallery";
import { GallerySectionCard } from "@/components/gallery/GallerySectionCard";
import { LoadingScreen } from "@/components/loading-screen";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import { Colors } from "@/constants/theme";
import { useAccentColor } from "@/hooks/use-theme-color";
import { useToast } from "@/hooks/use-toast";
import { useGallery } from "@/queries/useGallery";
import { GallerySection } from "@/types/Gallery";
import { LegendList } from "@legendapp/list";
import { useRouter } from "expo-router";
import React, { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import {
    heightPercentageToDP as hp,
    widthPercentageToDP as wp,
} from "react-native-responsive-screen";

export default function GalleryScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { showError } = useToast();
  const { sections, isLoading, isError, isRefetching, refetch } = useGallery();
  const tint = useAccentColor();

  const handleAddPhotos = useCallback(() => {
    router.navigate({
      pathname: "/gallery-edit",
      params: { mode: "add" },
    });
  }, [router]);

  const handleSectionPress = useCallback(
    (section: GallerySection) => {
      router.navigate({
        pathname: "/gallery-edit",
        params: { mode: "edit", tripId: section.tripId },
      });
    },
    [router],
  );

  const handleRetryFetch = useCallback(async () => {
    const errorMessage = t("gallery.failedRefresh");
    try {
      const result = await refetch();
      if (result.isError || result.error) {
        showError(errorMessage);
      }
    } catch {
      showError(errorMessage);
    }
  }, [refetch, showError, t]);

  const renderSection = useCallback(
    ({ item }: { item: GallerySection }) => (
      <GallerySectionCard
        section={item}
        onHeaderPress={() => handleSectionPress(item)}
      />
    ),
    [handleSectionPress],
  );

  const listData = useMemo(() => sections.slice(), [sections]);

  const keyExtractor = useCallback(
    (item: GallerySection) => `${item.tripId}:${item.images.length}`,
    [],
  );

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (isError) {
    return (
      <ThemedView style={[styles.container, styles.centerContent]}>
        <MI name="warning" size={hp("5%")} />
        <ThemedText type="defaultSemiBold" style={styles.errorTitle}>
          {t("gallery.failedLoad")}
        </ThemedText>
        <ThemedButton
          onPress={() => void handleRetryFetch()}
          style={styles.retryButton}
        >
          <ThemedText>{t("common.tryAgain")}</ThemedText>
        </ThemedButton>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <LegendList
        data={listData}
        keyExtractor={keyExtractor}
        renderItem={renderSection}
        ListEmptyComponent={EmptyGallery}
        contentContainerStyle={styles.listContent}
        drawDistance={250}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          isRefetching && !isLoading ? (
            <View style={styles.refetchIndicator}>
              <ActivityIndicator size="small" color={tint} />
            </View>
          ) : null
        }
      />

      <FloatingActionFooter
        label={t("gallery.addPhotos")}
        onPress={handleAddPhotos}
        accessibilityLabel={t("gallery.accessibility.addPhotos")}
        accessibilityHint={t("gallery.accessibility.addPhotosHint")}
        testID="gallery-add-photos-button"
        leadingContent={
          <MI
            name="add"
            size={hp("2.75%")}
            lightColor={Colors.light.text.inverted}
            darkColor={Colors.dark.text.inverted}
          />
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Math.min(wp("4%"), 24),
  },
  centerContent: {
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    paddingTop: hp("1%"),
    paddingBottom: hp("15%"),
  },
  refetchIndicator: {
    paddingVertical: hp("0.75%"),
    alignItems: "center",
  },
  errorTitle: {
    marginTop: hp("1.5%"),
  },
  retryButton: {
    marginTop: hp("2%"),
    paddingHorizontal: Math.min(wp("6%"), 40),
  },
});
