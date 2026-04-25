import { Fonts } from "@/constants/theme";
import {
    useAccentColor,
    useBorderColor,
    useEffectColor,
} from "@/hooks/use-theme-color";
import { GallerySection, TripImageWithUrl } from "@/types/Gallery";
import { withAlpha } from "@/utils/colors";
import React, { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";
import {
    heightPercentageToDP as hp,
    widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { ThemedSurface } from "../themed-surface";
import { ThemedText } from "../themed-text";
import { GallerySectionHeader } from "./GallerySectionHeader";
import { ImageThumbnail } from "./ImageThumbnail";
import { ImageViewerModal } from "./ImageViewerModal";

/** Max images shown in the preview grid (2 rows × 3 cols). */
const MAX_PREVIEW_IMAGES = 6;
const GRID_GAP = Math.min(wp("1.5%"), 12);

type GallerySectionCardProps = {
  section: GallerySection;
  onHeaderPress: () => void;
};

/**
 * A card displaying a trip's header + image grid (max 6 preview) + "and X more".
 * Tapping an image opens the full-screen viewer at that index.
 */
export const GallerySectionCard = React.memo(function GallerySectionCard({
  section,
  onHeaderPress,
}: GallerySectionCardProps) {
  const borderColor = useBorderColor("subtle");
  const shadowColor = useEffectColor("shadow");
  const tint = useAccentColor();
  const { t } = useTranslation();

  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [gridWidth, setGridWidth] = useState(0);

  const openViewer = useCallback((index: number) => {
    setViewerIndex(index);
    setViewerVisible(true);
  }, []);

  const closeViewer = useCallback(() => {
    setViewerVisible(false);
  }, []);

  const previewImages = useMemo(
    () => section.images.slice(0, MAX_PREVIEW_IMAGES),
    [section.images],
  );

  const extraCount = section.images.length - MAX_PREVIEW_IMAGES;
  const thumbSize = useMemo(() => {
    if (gridWidth <= 0) return 0;
    return (gridWidth - GRID_GAP * 2) / 3;
  }, [gridWidth]);

  const renderThumbnail = useCallback(
    (image: TripImageWithUrl, index: number) => (
      <ImageThumbnail
        key={image.id}
        image={image}
        size={thumbSize}
        onPress={() => openViewer(index)}
      />
    ),
    [openViewer, thumbSize],
  );

  return (
    <ThemedSurface
      style={[styles.card, { borderColor, shadowColor }]}
      radius="xxl"
    >
      <GallerySectionHeader section={section} onPress={onHeaderPress} />
      <View
        style={styles.grid}
        onLayout={(event) => setGridWidth(event.nativeEvent.layout.width)}
      >
        {thumbSize > 0 &&
          previewImages.map((image, index) => renderThumbnail(image, index))}
      </View>

      {extraCount > 0 && (
        <Pressable
          onPress={onHeaderPress}
          style={({ pressed }) => [
            styles.moreRow,
            pressed && styles.morePressed,
          ]}
        >
          <ThemedText
            type="littleText"
            style={[styles.moreText, { color: withAlpha(tint, 0.85) }]}
          >
            {t("gallery.sectionCard.andMore", { count: extraCount })}
          </ThemedText>
        </Pressable>
      )}
      <ImageViewerModal
        visible={viewerVisible}
        images={section.images}
        initialIndex={viewerIndex}
        onClose={closeViewer}
      />
    </ThemedSurface>
  );
});

const styles = StyleSheet.create({
  card: {
    paddingTop: hp("0.5%"),
    paddingBottom: hp("1%"),
    paddingHorizontal: Math.min(wp("3%"), 24),
    marginBottom: hp("2%"),
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 2,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingTop: hp("0.5%"),
    gap: GRID_GAP,
  },
  moreRow: {
    paddingVertical: hp("0.5%"),
    paddingHorizontal: 0,
    marginLeft: Math.min(wp("3%"), 24),
    alignSelf: "flex-start",
  },
  morePressed: {
    opacity: 0.85,
  },
  moreText: {
    fontFamily: Fonts.semiBold,
    textAlign: "left",
  },
});
