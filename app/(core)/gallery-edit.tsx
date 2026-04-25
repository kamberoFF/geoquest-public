import { ThemedAlert } from "@/components/alert";
import { ThemedButton } from "@/components/button";
import { FloatingActionFooter } from "@/components/floating-action-footer";
import {
    EditableImageThumbnail,
    getThumbnailSize,
} from "@/components/gallery/ImageThumbnail";
import { TripSelector } from "@/components/gallery/TripSelector";
import { LoadingScreen } from "@/components/loading-screen";
import { ThemedSafeView } from "@/components/themed-safe-view";
import { ThemedSurface } from "@/components/themed-surface";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import { Colors } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { FullTrip } from "@/database.types";
import { useLocale } from "@/hooks/use-locale";
import {
    useAccentColor,
    useBorderColor,
    useStateColor,
} from "@/hooks/use-theme-color";
import { useToast } from "@/hooks/use-toast";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import {
    useAddImages,
    useRemoveAllTripImages,
    useRemoveImage,
} from "@/mutations/useGalleryMutations";
import { useCountriesData } from "@/queries/useCountries";
import { useTripImages } from "@/queries/useGallery";
import { useTrips } from "@/queries/useTrips";
import { MAX_IMAGES_PER_TRIP, TripImageWithUrl } from "@/types/Gallery";
import { formatTripDateRange, inclusiveDurationDays } from "@/utils/dates";
import { getFriendlyGalleryErrorMessage } from "@/utils/gallery-errors";
import { getFlag4x3 } from "@/utils/getFlag";
import { createLogger } from "@/utils/logger";
import { getTransportIcon } from "@/utils/transport";
import type { NavigationAction } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import React, {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { useTranslation } from "react-i18next";
import {
    ActivityIndicator,
    Linking,
    ScrollView,
    StyleSheet,
    View,
} from "react-native";
import {
    heightPercentageToDP as hp,
    widthPercentageToDP as wp,
} from "react-native-responsive-screen";

// =============================================================================
// TYPES
// =============================================================================

type GalleryEditParams = {
  mode: "add" | "edit";
  tripId?: string;
};

const logger = createLogger("GalleryEdit");

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export default function GalleryEditScreen() {
  const tokens = useUiTokens();
  const { spacing, size, radius } = tokens;
  const { t } = useTranslation();
  const { locale } = useLocale();

  // -- Responsive sizes derived from tokens --
  const GRID_GAP = spacing.controlGap;
  const EDIT_HEADER_FLAG_WIDTH = size.floatingControl * 1.08;
  const EDIT_HEADER_GAP = spacing.sm;

  // -- Dynamic styles using tokens --
  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          paddingHorizontal: spacing.pageXWide,
        },
        scrollView: {
          flex: 1,
        },
        scrollContent: {
          paddingTop: spacing.sm, // Consistent with trip-details
          paddingBottom: hp("12%"), // Consistent with trip-details
        },
        // -- Trip header --
        tripHeader: {
          alignItems: "stretch",
          gap: spacing.xs,
          paddingVertical: spacing.sm,
          paddingHorizontal: spacing.sm,
          borderWidth: 1,
          marginBottom: spacing.lg,
          borderRadius: radius.xl,
        },
        tripHeaderTopRow: {
          flexDirection: "row",
          alignItems: "center",
          gap: EDIT_HEADER_GAP,
        },
        flag: {
          width: EDIT_HEADER_FLAG_WIDTH,
          aspectRatio: 4.5 / 3,
          overflow: "hidden",
          borderWidth: StyleSheet.hairlineWidth,
        },
        tripHeaderInfo: {
          flex: 1,
          minWidth: 0,
          gap: 1, // Reduced substantially from spacing.xxs
        },
        tripName: {
          fontSize: hp("1.75%"),
          textAlign: "left",
        },
        countryName: {
          textAlign: "left",
        },
        tripMeta: {
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.sm,
          flexWrap: "wrap",
        },
        metaChip: {
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.sm,
          paddingVertical: spacing.xxs,
          paddingHorizontal: spacing.sm,
        },
        chipText: {
          fontWeight: "600",
          fontSize: hp("1.25%"),
        },
        // -- Count row --
        countRow: {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: spacing.md,
        },
        sectionLabel: {
          fontSize: hp("1.75%"),
        },
        countBadge: {
          paddingHorizontal: spacing.sm,
          paddingVertical: spacing.xs,
          fontWeight: "700",
          fontSize: hp("1.5%"),
          overflow: "hidden",
        },
        // -- Grid --
        grid: {
          flexDirection: "row",
          flexWrap: "wrap",
          gap: GRID_GAP,
        },
        // -- States --
        emptyImages: {
          paddingVertical: spacing.xl,
          alignItems: "center",
          gap: spacing.sm,
        },
        emptyText: {
          textAlign: "center",
          maxWidth: wp("60%"),
        },
        inlineError: {
          alignItems: "center",
          paddingVertical: spacing.lg,
          gap: spacing.sm,
        },
        inlineRetry: {
          paddingHorizontal: spacing.lg,
          marginTop: spacing.xs,
        },
        // -- Footer --
        addButtonDisabled: {
          opacity: 0.5,
        },
        headerDeleteBtn: {
          padding: 0,
        },
      }),
    [spacing, radius.xl, GRID_GAP, EDIT_HEADER_FLAG_WIDTH, EDIT_HEADER_GAP],
  );

  const router = useRouter();
  const navigation = useNavigation();
  const params = useLocalSearchParams<GalleryEditParams>();
  const { user } = useAuth();
  const { showError, showSuccess } = useToast();

  const isEditMode = params.mode === "edit" && !!params.tripId;
  const [selectedTripId, setSelectedTripId] = useState<string | null>(
    params.tripId ?? null,
  );

  // Alert states
  const [showDeleteAllAlert, setShowDeleteAllAlert] = useState(false);
  const [showPermissionAlert, setShowPermissionAlert] = useState(false);
  const [imageToDelete, setImageToDelete] = useState<TripImageWithUrl | null>(
    null,
  );

  // Upload progress feedback
  const [isUploading, setIsUploading] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [showCancelAlert, setShowCancelAlert] = useState(false);
  const [gridWidth, setGridWidth] = useState(0);

  /** Abort controller for the current upload batch. */
  const uploadAbortRef = useRef<AbortController | null>(null);
  /** Stashed nav action to replay after cancel finishes. */
  const pendingNavActionRef = useRef<NavigationAction | null>(null);

  // ---------------------------------------------------------------------------
  // Theme
  // ---------------------------------------------------------------------------
  const tintColor = useAccentColor();
  const borderColor = useBorderColor("subtle");
  const accentSubtle = useStateColor("accentSubtle");
  const accentMuted = useStateColor("accentMuted");

  // ---------------------------------------------------------------------------
  // Data hooks
  // ---------------------------------------------------------------------------
  const {
    trips,
    isLoading: tripsLoading,
    isError: tripsError,
    refetch: refetchTrips,
  } = useTrips();
  const {
    images,
    isLoading: imagesLoading,
    isError: imagesError,
    refetch: refetchImages,
  } = useTripImages(selectedTripId ?? "");

  // ---------------------------------------------------------------------------
  // Mutations
  // ---------------------------------------------------------------------------
  const addImagesMutation = useAddImages();
  const removeImageMutation = useRemoveImage();
  const removeAllMutation = useRemoveAllTripImages();

  const isMutating =
    addImagesMutation.isPending ||
    removeImageMutation.isPending ||
    removeAllMutation.isPending;

  // ---------------------------------------------------------------------------
  // Computed
  // ---------------------------------------------------------------------------

  const currentCount = images.length;
  const canAddMore = currentCount < MAX_IMAGES_PER_TRIP;
  const remainingSlots = MAX_IMAGES_PER_TRIP - currentCount;

  const selectedTrip = useMemo(() => {
    if (!selectedTripId) return null;
    return trips.find((t) => t.id === selectedTripId) ?? null;
  }, [selectedTripId, trips]);

  const { normalizedPlaces } = useCountriesData();

  // Locale-aware names for the selected trip header — resolved live from the
  // SQLite-backed lookup so they update when the user switches language.
  const selectedTripLocaleNames = useMemo(() => {
    if (!selectedTrip) return null;
    const match = selectedTrip.country.city_id
      ? normalizedPlaces.find((p) => p.city_id === selectedTrip.country.city_id)
      : normalizedPlaces.find(
          (p) => p.iso_a3 === selectedTrip.country.iso_a3 && !p.city_id,
        );
    return {
      name: match?.name ?? selectedTrip.country.name,
      city: match?.city ?? selectedTrip.country.city ?? null,
    };
  }, [normalizedPlaces, selectedTrip]);

  const FlagComponent = useMemo(() => {
    if (!selectedTrip?.country.iso_a3) return null;
    return getFlag4x3(selectedTrip.country.iso_a3);
  }, [selectedTrip?.country.iso_a3]);

  const tripDateRange = useMemo(() => {
    if (!selectedTrip) return "";
    return formatTripDateRange(
      selectedTrip.start_date,
      selectedTrip.end_date,
      locale,
    );
  }, [selectedTrip, locale]);

  const tripDays = useMemo(() => {
    if (!selectedTrip) return 0;
    return inclusiveDurationDays(
      selectedTrip.start_date,
      selectedTrip.end_date,
    );
  }, [selectedTrip]);

  // ---------------------------------------------------------------------------
  // Header
  // ---------------------------------------------------------------------------
  const handleDeleteAll = useCallback(() => {
    if (isMutating || !selectedTripId || currentCount === 0) return;
    setShowDeleteAllAlert(true);
  }, [isMutating, selectedTripId, currentCount]);

  useEffect(() => {
    navigation.setOptions({
      title: isEditMode
        ? t("gallery.edit.titleEdit")
        : t("gallery.edit.titleAdd"),
      // Disable swipe-back gesture while uploading
      gestureEnabled: !isUploading,
      headerRight:
        isEditMode && selectedTripId && currentCount > 0
          ? () => (
              <ThemedButton
                variant="ghost"
                style={[
                  styles.headerDeleteBtn,
                  {
                    width: tokens.size.floatingControl,
                    height: tokens.size.floatingControl,
                    borderRadius: tokens.radius.round,
                  },
                ]}
                disabled={isMutating}
                onPress={handleDeleteAll}
                accessibilityLabel={t("gallery.edit.deleteAllLabel")}
                accessibilityHint={t("gallery.edit.deleteAllHint")}
                testID="gallery-delete-all"
              >
                <MI
                  name="delete"
                  size={hp("2.5%")}
                  lightColor={Colors.info.destructive}
                  darkColor={Colors.info.destructive}
                />
              </ThemedButton>
            )
          : undefined,
    });
  }, [
    isEditMode,
    selectedTripId,
    currentCount,
    isUploading,
    isMutating,
    handleDeleteAll,
    tokens,
    styles.headerDeleteBtn,
    navigation,
  ]);

  // ---------------------------------------------------------------------------
  // Back-nav interception: block while uploading, show cancel confirmation
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (!isUploading) return;

    const unsubscribe = navigation.addListener("beforeRemove", (e) => {
      e.preventDefault();
      pendingNavActionRef.current = e.data.action;
      setShowCancelAlert(true);
    });

    return unsubscribe;
  }, [navigation, isUploading]);

  // Auto-navigate away once upload stops (after cancel finished)
  useEffect(() => {
    if (!isUploading && pendingNavActionRef.current) {
      const action = pendingNavActionRef.current;
      pendingNavActionRef.current = null;
      navigation.dispatch(action);
    }
  }, [isUploading, navigation]);

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------
  const handleTripSelect = useCallback((trip: FullTrip) => {
    setSelectedTripId(trip.id);
  }, []);

  const handlePickImages = useCallback(async () => {
    if (!selectedTripId || !user?.id || !canAddMore) return;

    try {
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        setShowPermissionAlert(true);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        quality: 0.8,
        base64: true,
        selectionLimit: remainingSlots,
        orderedSelection: true,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      const picked = result.assets
        .filter((a) => !!a.base64)
        .map((asset) => ({
          uri: asset.uri,
          base64: asset.base64!,
          fileExtension: asset.uri.split(".").pop()?.toLowerCase() ?? "jpg",
        }));

      if (picked.length === 0) {
        showError(t("gallery.edit.couldNotReadImages"));
        return;
      }

      // Create an abort controller for this upload batch
      const controller = new AbortController();
      uploadAbortRef.current = controller;

      setIsUploading(true);
      setIsCancelling(false);

      await addImagesMutation.mutateAsync({
        tripId: selectedTripId,
        userId: user.id,
        images: picked,
        currentCount,
        signal: controller.signal,
      });

      showSuccess(t("gallery.edit.addedPhotos", { count: picked.length }));
    } catch (error: unknown) {
      // Don't show error toast if it was an intentional abort
      const isAbort = error instanceof Error && error.name === "AbortError";
      if (!isAbort) {
        logger.error("Image pick/upload failed", error);
        showError(
          getFriendlyGalleryErrorMessage(
            error,
            t("errors.gallery.defaultFallback"),
            t,
          ),
        );
      }
    } finally {
      uploadAbortRef.current = null;
      setIsUploading(false);
      setIsCancelling(false);
    }
  }, [
    selectedTripId,
    user?.id,
    canAddMore,
    remainingSlots,
    currentCount,
    addImagesMutation,
    showError,
    showSuccess,
    t,
  ]);

  /** Show confirmation before deleting a single image. */
  const handleRemoveImageRequest = useCallback(
    (image: TripImageWithUrl) => {
      if (!selectedTripId || isMutating) return;
      setImageToDelete(image);
    },
    [selectedTripId, isMutating],
  );

  /** Actually delete the single image after confirmation. */
  const handleConfirmRemoveImage = useCallback(async () => {
    if (!imageToDelete || !selectedTripId) return;
    const img = imageToDelete;
    setImageToDelete(null);

    try {
      await removeImageMutation.mutateAsync({
        imageId: img.id,
        storagePath: img.url,
        tripId: selectedTripId,
      });
    } catch (error) {
      showError(
        getFriendlyGalleryErrorMessage(
          error,
          t("errors.gallery.defaultFallback"),
          t,
        ),
      );
    }
  }, [imageToDelete, selectedTripId, removeImageMutation, showError, t]);

  const handleConfirmDeleteAll = useCallback(async () => {
    if (!selectedTripId) return;
    setShowDeleteAllAlert(false);

    try {
      await removeAllMutation.mutateAsync({ tripId: selectedTripId });
      showSuccess(t("gallery.edit.allPhotosRemoved"));
      router.back();
    } catch (error) {
      showError(
        getFriendlyGalleryErrorMessage(
          error,
          t("errors.gallery.defaultFallback"),
          t,
        ),
      );
    }
  }, [selectedTripId, removeAllMutation, showSuccess, showError, router, t]);

  const handleRetryTrips = useCallback(async () => {
    try {
      await refetchTrips();
    } catch {
      showError(t("gallery.edit.failedLoadTrips"));
    }
  }, [refetchTrips, showError, t]);

  // -- Dynamic styles using tokens --
  const thumbSize = useMemo(() => {
    if (gridWidth <= 0) {
      return getThumbnailSize(100, 8, 1.5);
    }
    return (gridWidth - GRID_GAP * 2) / 3;
  }, [gridWidth, GRID_GAP]);

  // ---------------------------------------------------------------------------
  // Render: Loading
  // ---------------------------------------------------------------------------
  if ((isEditMode || selectedTripId) && imagesLoading) {
    return <LoadingScreen />;
  }

  // ---------------------------------------------------------------------------
  // Render: Trip selector (add mode, no trip selected)
  // ---------------------------------------------------------------------------
  if (!selectedTripId) {
    return (
      <ThemedView style={styles.container}>
        <TripSelector
          trips={trips}
          onSelect={handleTripSelect}
          isLoading={tripsLoading}
          isError={tripsError}
          onRetry={() => void handleRetryTrips()}
        />
      </ThemedView>
    );
  }

  // ---------------------------------------------------------------------------
  // Render: Image management
  // ---------------------------------------------------------------------------
  if (!selectedTrip) {
    return <LoadingScreen />;
  }

  const transportIcon = getTransportIcon(selectedTrip.transport);

  return (
    <ThemedSafeView edges={["bottom"]} style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <ThemedSurface style={[styles.tripHeader, { borderColor }]}>
          <View style={styles.tripHeaderTopRow}>
            {FlagComponent && (
              <View
                style={[
                  styles.flag,
                  { borderColor, borderRadius: tokens.radius.sm },
                ]}
              >
                <FlagComponent
                  width="100%"
                  height="100%"
                  preserveAspectRatio="none"
                />
              </View>
            )}

            <View style={styles.tripHeaderInfo}>
              <ThemedText
                type="defaultSemiBold"
                numberOfLines={1}
                style={styles.tripName}
              >
                {selectedTripLocaleNames?.city ??
                  selectedTripLocaleNames?.name ??
                  ""}
              </ThemedText>
              {selectedTripLocaleNames?.city && (
                <ThemedText
                  style={styles.countryName}
                  type="littleText"
                  variant="secondary"
                  numberOfLines={1}
                >
                  {selectedTripLocaleNames.name}
                </ThemedText>
              )}
            </View>
          </View>

          <View style={styles.tripMeta}>
            <View
              style={[
                styles.metaChip,
                {
                  backgroundColor: accentSubtle,
                  borderRadius: tokens.radius.sm,
                },
              ]}
            >
              <MI
                name={transportIcon}
                size={hp("1.25%")}
                lightColor={tintColor}
                darkColor={tintColor}
              />
              <ThemedText
                type="littleText"
                style={[styles.chipText, { color: tintColor }]}
              >
                {tripDateRange}
              </ThemedText>
            </View>
            <ThemedText type="littleText" variant="secondary">
              {t("gallery.edit.daysCount", { count: tripDays })}
            </ThemedText>
          </View>
        </ThemedSurface>

        {/* ── Photo count row ──────────────────────────────────── */}
        <View style={styles.countRow}>
          <ThemedText type="defaultSemiBold" style={styles.sectionLabel}>
            {t("gallery.edit.photosLabel")}
          </ThemedText>
          <ThemedText
            type="littleText"
            style={[
              styles.countBadge,
              {
                backgroundColor: accentMuted,
                color: tintColor,
                borderRadius: tokens.radius.md,
              },
            ]}
          >
            {currentCount} / {MAX_IMAGES_PER_TRIP}
          </ThemedText>
        </View>

        {/* ── Error state ──────────────────────────────────────── */}
        {imagesError && (
          <View style={styles.inlineError}>
            <MI name="warning" size={hp("3%")} />
            <ThemedText type="littleText" variant="secondary">
              {t("gallery.edit.failedLoadPhotos")}
            </ThemedText>
            <ThemedButton
              variant="outline"
              onPress={() => void refetchImages()}
              style={styles.inlineRetry}
              accessibilityLabel={t("gallery.edit.retryLabel")}
              accessibilityHint={t("gallery.edit.retryHint")}
              testID="gallery-retry-load"
            >
              <ThemedText type="littleText">
                {t("gallery.edit.retry")}
              </ThemedText>
            </ThemedButton>
          </View>
        )}

        {/* ── Image grid ───────────────────────────────────────── */}
        {images.length > 0 ? (
          <View
            style={styles.grid}
            onLayout={(event) => setGridWidth(event.nativeEvent.layout.width)}
          >
            {thumbSize > 0 &&
              images.map((image) => (
                <EditableImageThumbnail
                  key={image.id}
                  image={image}
                  size={thumbSize}
                  onRemove={() => handleRemoveImageRequest(image)}
                />
              ))}
          </View>
        ) : (
          !imagesError && (
            <View style={styles.emptyImages}>
              <MI name="image" size={hp("4%")} />
              <ThemedText
                type="littleText"
                variant="secondary"
                style={styles.emptyText}
              >
                {t("gallery.edit.noPhotosYet")}
              </ThemedText>
            </View>
          )
        )}
      </ScrollView>

      {/* ── Footer: uploading overlay OR add button ──────────── */}
      {isUploading ? (
        <FloatingActionFooter
          label={
            isCancelling
              ? t("gallery.edit.cancellingUpload")
              : t("gallery.edit.uploadingPhotos")
          }
          onPress={() => {}}
          disabled
          buttonStyle={{ marginBottom: hp("3.5%") }}
          leadingContent={
            <ActivityIndicator
              size="small"
              color={Colors.light.text.inverted}
            />
          }
        />
      ) : (
        <FloatingActionFooter
          label={
            canAddMore
              ? t("gallery.edit.addPhotosRemaining", { count: remainingSlots })
              : t("gallery.edit.limitReached")
          }
          onPress={() => void handlePickImages()}
          disabled={!canAddMore || isMutating}
          accessibilityLabel={
            canAddMore
              ? t("gallery.edit.addPhotosLabel")
              : t("gallery.edit.limitReachedLabel")
          }
          accessibilityHint={t("gallery.edit.addPhotosHint")}
          testID="gallery-add-photos"
          buttonStyle={[
            !canAddMore ? styles.addButtonDisabled : undefined,
            { marginBottom: hp("3.5%") },
          ]}
          leadingContent={
            isMutating ? (
              <ActivityIndicator
                size="small"
                color={Colors.light.text.inverted}
              />
            ) : (
              <MI
                name="add"
                size={hp("2.5%")}
                lightColor={Colors.light.text.inverted}
                darkColor={Colors.dark.text.inverted}
              />
            )
          }
        />
      )}

      {/* ── Permission denied — actionable Settings link ─────── */}
      <ThemedAlert
        visible={showPermissionAlert}
        title={t("gallery.edit.permissionAlertTitle")}
        message={t("gallery.edit.permissionRequired")}
        buttons={[
          { text: t("common.cancel"), style: "cancel" },
          {
            text: t("gallery.edit.permissionOpenSettings"),
            style: "default",
            onPress: () => void Linking.openSettings(),
          },
        ]}
        onDismiss={() => setShowPermissionAlert(false)}
      />

      {/* ── Cancel upload confirmation ───────────────────────── */}
      <ThemedAlert
        visible={showCancelAlert}
        title={t("gallery.edit.cancelUploadTitle")}
        message={t("gallery.edit.cancelUploadMessage")}
        buttons={[
          {
            text: t("gallery.edit.keepUploading"),
            style: "cancel",
          },
          {
            text: t("gallery.edit.cancelUpload"),
            style: "destructive",
            onPress: () => {
              setIsCancelling(true);
              uploadAbortRef.current?.abort();
            },
          },
        ]}
        onDismiss={() => {
          setShowCancelAlert(false);
          // If user dismissed without cancelling, clear the pending nav
          if (!isCancelling) {
            pendingNavActionRef.current = null;
          }
        }}
      />

      {/* ── Delete single image confirmation ─────────────────── */}
      <ThemedAlert
        visible={!!imageToDelete}
        title={t("gallery.edit.removePhotoTitle")}
        message={t("gallery.edit.removePhotoMessage")}
        buttons={[
          { text: t("common.cancel"), style: "cancel" },
          {
            text: t("gallery.edit.remove"),
            style: "destructive",
            onPress: () => void handleConfirmRemoveImage(),
          },
        ]}
        onDismiss={() => setImageToDelete(null)}
      />

      {/* ── Delete all confirmation ──────────────────────────── */}
      <ThemedAlert
        visible={showDeleteAllAlert}
        title={t("gallery.edit.removeAllTitle")}
        message={t("gallery.edit.removeAllMessage", { count: currentCount })}
        buttons={[
          { text: t("common.cancel"), style: "cancel" },
          {
            text: t("gallery.edit.removeAll"),
            style: "destructive",
            onPress: () => void handleConfirmDeleteAll(),
          },
        ]}
        onDismiss={() => setShowDeleteAllAlert(false)}
      />
    </ThemedSafeView>
  );
}
