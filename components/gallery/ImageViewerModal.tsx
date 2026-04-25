import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import { useAccentColor, useEffectColor } from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { TripImageWithUrl } from "@/types/Gallery";
import { Image } from "expo-image";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  StyleSheet,
  View,
  ViewToken,
} from "react-native";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { ThemedButton } from "../button";
import { ThemedText } from "../themed-text";

const SCREEN_WIDTH = wp(100);
const SCREEN_HEIGHT = hp(100);

type ImageViewerModalProps = {
  visible: boolean;
  images: TripImageWithUrl[];
  initialIndex: number;
  onClose: () => void;
};

/**
 * Full-screen image viewer with horizontal swipe.
 * Dark backdrop, image counter, and a proper close button using MI icon.
 */
export function ImageViewerModal({
  visible,
  images,
  initialIndex,
  onClose,
}: ImageViewerModalProps) {
  const backdropColor = useEffectColor("overlayStrong");
  const counterBackgroundColor = useEffectColor("overlay");
  const overlayTextColor = useEffectColor("overlayText");
  const accentColor = useAccentColor();
  const tokens = useUiTokens();
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [loadingImages, setLoadingImages] = useState<Set<string>>(new Set());
  const flatListRef = useRef<FlatList<TripImageWithUrl>>(null);

  // Sync currentIndex and scroll position when the modal re-opens at a
  // different index (useState only captures the initial value on mount).
  useEffect(() => {
    if (visible) {
      setCurrentIndex(initialIndex);
      // Reset loading state on open
      setLoadingImages(new Set());
      // Scroll to the correct position after layout
      const timer = setTimeout(() => {
        flatListRef.current?.scrollToIndex({
          index: initialIndex,
          animated: false,
        });
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [visible, initialIndex]);

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken<TripImageWithUrl>[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index != null) {
        setCurrentIndex(viewableItems[0].index);
      }
    },
    [],
  );

  const viewabilityConfig = useRef({
    viewAreaCoveragePercentThreshold: 50,
  }).current;

  const handleImageLoadStart = useCallback((imageId: string) => {
    setLoadingImages((prev) => new Set(prev).add(imageId));
  }, []);

  const handleImageLoadEnd = useCallback((imageId: string) => {
    setLoadingImages((prev) => {
      const next = new Set(prev);
      next.delete(imageId);
      return next;
    });
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: TripImageWithUrl }) => {
      const isLoading = loadingImages.has(item.id);
      return (
        <View style={styles.imageContainer}>
          {isLoading && (
            <ActivityIndicator
              size="large"
              color={accentColor}
              style={styles.imageLoader}
            />
          )}
          <Image
            source={{ uri: item.displayUrl }}
            style={styles.image}
            contentFit="contain"
            cachePolicy="memory-disk"
            transition={200}
            onLoadStart={() => handleImageLoadStart(item.id)}
            onLoad={() => handleImageLoadEnd(item.id)}
            onError={() => handleImageLoadEnd(item.id)}
          />
        </View>
      );
    },
    [accentColor, loadingImages, handleImageLoadStart, handleImageLoadEnd],
  );

  const keyExtractor = useCallback((item: TripImageWithUrl) => item.id, []);

  const getItemLayout = useCallback(
    (_data: unknown, index: number) => ({
      length: SCREEN_WIDTH,
      offset: SCREEN_WIDTH * index,
      index,
    }),
    [],
  );

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <SafeAreaView
        style={[styles.backdrop, { backgroundColor: backdropColor }]}
      >
        {/* Horizontal image list */}
        <FlatList
          ref={flatListRef}
          data={images}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={initialIndex}
          getItemLayout={getItemLayout}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          decelerationRate="fast"
          bounces={false}
        />

        {/* Close button — top right, respects safe area */}
        <ThemedButton
          variant="unstyled"
          style={[
            styles.closeButton,
            {
              borderRadius: tokens.radius.round,
              top: insets.top + tokens.spacing.xs,
            },
          ]}
          onPress={onClose}
          pressRetentionOffset={16}
          hitSlop={16}
          accessibilityLabel="Close image viewer"
          accessibilityRole="button"
          accessibilityHint="Closes the full-screen photo viewer"
          testID="gallery-image-viewer-close"
        >
          <MI
            name="close"
            size={hp(2.5)}
            lightColor={overlayTextColor}
            darkColor={overlayTextColor}
          />
        </ThemedButton>

        {/* Image counter — top center, respects safe area */}
        <View style={[styles.counter, { top: insets.top + tokens.spacing.xs }]}>
          <ThemedText
            style={[
              styles.counterText,
              {
                color: overlayTextColor,
                backgroundColor: counterBackgroundColor,
                borderRadius: tokens.radius.xxl,
              },
            ]}
          >
            {currentIndex + 1} / {images.length}
          </ThemedText>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
  },
  closeButton: {
    position: "absolute",
    right: wp("4%"),
    zIndex: 21,
    elevation: 20,
    width: wp("12%"),
    height: wp("12%"),
    alignItems: "center",
    justifyContent: "center",
  },
  counter: {
    position: "absolute",
    left: 0,
    right: 0,
    zIndex: 20,
    elevation: 20,
    alignItems: "center",
  },
  counterText: {
    fontSize: hp("1.8%"),
    fontWeight: "600",
    paddingHorizontal: wp("4%"),
    paddingVertical: hp("0.5%"),
    overflow: "hidden",
  },
  imageContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.75,
  },
  imageLoader: {
    position: "absolute",
    zIndex: 1,
  },
});
