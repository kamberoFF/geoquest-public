import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import {
    useAccentColor,
    useBorderColor,
    useEffectColor,
    useForegroundColor,
    useStateColor,
    useTextColor,
} from "@/hooks/use-theme-color";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { TripImageWithUrl } from "@/types/Gallery";
import { withAlpha } from "@/utils/colors";
import { Image } from "expo-image";
import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import {
    heightPercentageToDP as hp,
    widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { ThemedButton } from "../button";
import { ThemedText } from "../themed-text";

export const getThumbnailSize = (
  containerWidthPct: number,
  paddingHorizontalPct: number,
  gapPct: number,
  columns = 3,
) => {
  const availableWidth =
    wp(`${containerWidthPct}%`) - wp(`${paddingHorizontalPct}%`);
  const totalGapWidth = wp(`${gapPct}%`) * (columns - 1);
  return (availableWidth - totalGapWidth) / columns;
};

type ThumbnailLoadState = "loading" | "loaded" | "error";

function ThumbnailOverlay({
  state,
  overlayColor,
  indicatorColor,
  iconColor,
  borderRadius,
  onRetry,
}: {
  state: ThumbnailLoadState;
  overlayColor: string;
  indicatorColor: string;
  iconColor: string;
  borderRadius: number;
  onRetry?: () => void;
}) {
  const { t } = useTranslation();
  if (state === "loading") {
    return (
      <View
        style={[
          styles.overlay,
          { backgroundColor: overlayColor, borderRadius },
        ]}
      >
        <ActivityIndicator size="small" color={indicatorColor} />
      </View>
    );
  }

  if (state === "error") {
    return (
      <Pressable
        onPress={onRetry}
        style={[
          styles.overlay,
          styles.errorGap,
          { backgroundColor: overlayColor, borderRadius },
        ]}
        accessibilityRole="button"
        accessibilityLabel="Retry loading image"
        accessibilityHint="Tapping will attempt to load the image again"
      >
        <MI
          name="broken-image"
          size={hp("2.5%")}
          lightColor={iconColor}
          darkColor={iconColor}
        />
        <ThemedText
          type="littleText"
          variant="secondary"
          style={styles.errorText}
        >
          {t("gallery.imageThumbnail.failed")}
        </ThemedText>
        <ThemedText
          type="littleText"
          variant="secondary"
          style={styles.retryText}
        >
          {"Tap to retry"}
        </ThemedText>
      </Pressable>
    );
  }

  return null;
}

function useThumbnailLoadState(image: TripImageWithUrl) {
  const [state, setState] = useState<ThumbnailLoadState>("loaded");
  const [imageKey, setImageKey] = useState(0);

  useEffect(() => {
    setState("loaded");
    setImageKey(0);
  }, [image.id]);

  const handleLoadStart = useCallback(() => {
    setState("loading");
  }, []);

  const handleLoad = useCallback(() => {
    setState("loaded");
  }, []);

  const handleDisplay = useCallback(() => {
    setState("loaded");
  }, []);

  const handleError = useCallback(() => {
    setState("error");
  }, []);

  const handleRetry = useCallback(() => {
    setState("loading");
    setImageKey((k) => k + 1);
  }, []);

  return {
    state,
    imageKey,
    handleLoadStart,
    handleLoad,
    handleDisplay,
    handleError,
    handleRetry,
  };
}

type ImageThumbnailProps = {
  image: TripImageWithUrl;
  size: number;
  onPress: () => void;
};

export const ImageThumbnail = React.memo(function ImageThumbnail({
  image,
  size,
  onPress,
}: ImageThumbnailProps) {
  const tokens = useUiTokens();
  const { t } = useTranslation();
  const accentColor = useAccentColor();
  const borderColor = useBorderColor("subtle");
  const thumbSurface = useForegroundColor("secondary");
  const overlaySurface = useStateColor("pressed");
  const secondaryTextColor = useTextColor("secondary");
  const {
    state,
    imageKey,
    handleLoadStart,
    handleLoad,
    handleDisplay,
    handleError,
    handleRetry,
  } = useThumbnailLoadState(image);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.thumb,
        {
          width: size,
          height: size,
          borderRadius: tokens.radius.md,
          backgroundColor: thumbSurface,
          borderColor,
        },
        pressed && styles.pressed,
      ]}
      accessibilityLabel={t("gallery.imageThumbnail.viewImage")}
      accessibilityRole="button"
      accessibilityHint="Opens the full-screen image viewer"
      testID={`gallery-image-${image.id}`}
    >
      <ThumbnailOverlay
        state={state}
        overlayColor={overlaySurface}
        indicatorColor={accentColor}
        iconColor={secondaryTextColor}
        borderRadius={tokens.radius.md}
        onRetry={handleRetry}
      />
      <Image
        key={imageKey}
        source={{ uri: image.displayUrl, cacheKey: image.url }}
        style={styles.image}
        contentFit="cover"
        cachePolicy="memory-disk"
        transition={200}
        recyclingKey={image.id}
        onLoadStart={handleLoadStart}
        onLoad={handleLoad}
        onDisplay={handleDisplay}
        onError={handleError}
      />
    </Pressable>
  );
});

type EditableImageThumbnailProps = {
  image: TripImageWithUrl;
  size: number;
  onRemove: () => void;
};

export const EditableImageThumbnail = React.memo(
  function EditableImageThumbnail({
    image,
    size,
    onRemove,
  }: EditableImageThumbnailProps) {
    const tokens = useUiTokens();
    const shadowColor = useEffectColor("shadow");
    const overlayTextColor = useEffectColor("overlayText");
    const accentColor = useAccentColor();
    const borderColor = useBorderColor("subtle");
    const thumbSurface = useForegroundColor("secondary");
    const overlaySurface = useStateColor("pressed");
    const secondaryTextColor = useTextColor("secondary");
    const { state, handleLoadStart, handleLoad, handleDisplay, handleError } =
      useThumbnailLoadState(image);

    return (
      <View
        style={[
          styles.thumb,
          {
            width: size,
            height: size,
            borderRadius: tokens.radius.md,
            backgroundColor: thumbSurface,
            borderColor,
          },
        ]}
      >
        <ThumbnailOverlay
          state={state}
          overlayColor={overlaySurface}
          indicatorColor={accentColor}
          iconColor={secondaryTextColor}
          borderRadius={tokens.radius.md}
        />
        <Image
          source={{ uri: image.displayUrl, cacheKey: image.url }}
          style={styles.image}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
          recyclingKey={image.id}
          onLoadStart={handleLoadStart}
          onLoad={handleLoad}
          onDisplay={handleDisplay}
          onError={handleError}
        />
        <ThemedButton
          variant="unstyled"
          onPress={onRemove}
          style={[
            styles.deleteButton,
            {
              backgroundColor: withAlpha(shadowColor, 0.55),
              borderRadius: tokens.radius.round,
            },
          ]}
          hitSlop={8}
          accessibilityLabel="Remove image"
          accessibilityRole="button"
          accessibilityHint="Deletes this photo from the trip"
          testID={`gallery-remove-image-${image.id}`}
        >
          <MI
            name="close"
            size={hp("1.6%")}
            lightColor={overlayTextColor}
            darkColor={overlayTextColor}
          />
        </ThemedButton>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  thumb: {
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
  },
  pressed: {
    opacity: 0.75,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  errorGap: {
    gap: hp("0.3%"),
  },
  errorText: {
    fontSize: hp("1.1%"),
    textAlign: "center",
  },
  retryText: {
    fontSize: hp("1%"),
    textAlign: "center",
  },
  deleteButton: {
    position: "absolute",
    top: hp("0.5%"),
    right: wp("1%"),
    width: hp("2.8%"),
    height: hp("2.8%"),
    alignItems: "center",
    justifyContent: "center",
  },
});
