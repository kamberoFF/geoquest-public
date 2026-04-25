import { ThemedAlert } from "@/components/alert";
import { ThemedButton } from "@/components/button";
import { ThemedTextInput } from "@/components/themed-input";
import { ThemedSafeView } from "@/components/themed-safe-view";
import { ThemedSurface } from "@/components/themed-surface";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import { Colors, Fonts } from "@/constants/theme";
import { useRegionPreferences } from "@/context/RegionPreferencesContext";
import { useLocale } from "@/hooks/use-locale";
import {
  useAccentColor,
  useBorderColor,
  useEffectColor,
  useForegroundColor,
  useStateColor,
  useTextColor,
} from "@/hooks/use-theme-color";
import { useToast } from "@/hooks/use-toast";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import {
  useAddTrip,
  useRemoveTrip,
  useUpdateTrip,
} from "@/mutations/useTripMutations";
import { useCountriesData } from "@/queries/useCountries";
import { useGetTripNote } from "@/queries/useTrips";
import { Continent } from "@/types/CountriesInfo";
import {
  ContextAddTrip,
  ContextUpdateTrip,
  TripTransport,
} from "@/types/Trips";
import {
  formatISODateLocal,
  getMonthAbbr,
  inclusiveDurationDays,
  isValidISODate,
  parseISODateLocal,
} from "@/utils/dates";
import { getFlag4x3 } from "@/utils/getFlag";
import { createLogger } from "@/utils/logger";
import { getPlaceDisplayName } from "@/utils/places";
import { sanitizeText } from "@/utils/sanitizer";
import { getFriendlyTripMutationErrorMessage } from "@/utils/trip-errors";
import {
  isUkConstituentIso3,
  UK_SOVEREIGN_NAME,
} from "@/utils/uk-normalization";
import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { type TFunction } from "i18next";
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
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useKeyboardHandler } from "react-native-keyboard-controller";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";

const logger = createLogger("TripDetails");

// =============================================================================
// TYPES
// =============================================================================

export type TripDetailsScreenParams = {
  id: string;
  countryId: string;
  countryCode: string;
  iso_a3: string;
  countryName: string;
  countryNameEn?: string;
  countryContinent: string;
  continentEn?: string;
  cityName?: string;
  cityNameEn?: string;
  cityId?: string;
  territoryKey?: string;
  lat?: string;
  lng?: string;
  transport: string;
  startDate: string;
  endDate: string;
  locationChanged?: "true" | "false";
};

// =============================================================================
// CONSTANTS
// =============================================================================

const NOTE_MAX_LENGTH = 500;

const KEYBOARD_PADDING_BOTTOM = 0;

function useGradualAnimation() {
  const height = useSharedValue(KEYBOARD_PADDING_BOTTOM);
  useKeyboardHandler(
    {
      onMove: (event) => {
        "worklet";
        height.value = Math.max(KEYBOARD_PADDING_BOTTOM, event.height);
      },
    },
    [],
  );
  return { height };
}

function getTransportOptions(t: TFunction) {
  return [
    {
      key: "plane" as const,
      label: t("tripDetails.transport.plane"),
      icon: "plane" as const,
    },
    {
      key: "train" as const,
      label: t("tripDetails.transport.train"),
      icon: "train" as const,
    },
    {
      key: "car" as const,
      label: t("tripDetails.transport.car"),
      icon: "car" as const,
    },
    {
      key: "bus" as const,
      label: t("tripDetails.transport.bus"),
      icon: "bus" as const,
    },
  ];
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/** Normalize param values - convert null to undefined, trim strings */
export function normalizeParam(
  value: string | null | undefined,
): string | null {
  if (value === null || value === undefined) {
    return null;
  }
  const trimmedValue = value.trim();
  return trimmedValue === "" ? null : trimmedValue;
}

function parseCoordinate(value: string | null): number | null {
  if (!value) return null;
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed : null;
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export default function TripDetailsScreen() {
  const { height: keyboardHeight } = useGradualAnimation();
  const fakeView = useAnimatedStyle(() => ({
    height: Math.abs(keyboardHeight.value),
  }));
  const router = useRouter();
  const navigation = useNavigation();
  const params = useLocalSearchParams<TripDetailsScreenParams>();
  const tokens = useUiTokens();
  const { t } = useTranslation();
  const { showError } = useToast();
  const { locale } = useLocale();
  const getTripNote = useGetTripNote();
  const addTripMutation = useAddTrip();
  const updateTripMutation = useUpdateTrip();
  const removeTripMutation = useRemoveTrip();

  // ---------------------------------------------------------------------------
  // Theme colors
  // ---------------------------------------------------------------------------
  const textColorSecondary = useTextColor("secondary");
  const borderColorDefault = useBorderColor("default");
  const borderColorSecondary = useForegroundColor("secondary");
  const borderColorTertiary = useForegroundColor("tertiary");
  const tintColor = useAccentColor();
  const shadowColor = useEffectColor("shadow");
  const accentSubtle = useStateColor("accentSubtle");
  const ctaForegroundColor = useTextColor("primary");

  // ---------------------------------------------------------------------------
  // Normalize params - Critical for consistent comparisons
  // ---------------------------------------------------------------------------
  const id = normalizeParam(params.id);
  const countryId = normalizeParam(params.countryId);
  const isEditMode = !!id && !!countryId; // Edit mode if we have both trip ID and country ID

  // ---------------------------------------------------------------------------
  // Form state - user can modify these
  // ---------------------------------------------------------------------------
  const [transport, setTransport] = useState<TripTransport>(
    params.transport as TripTransport,
  );
  const [startDate, setStartDate] = useState(params.startDate);
  const [endDate, setEndDate] = useState(params.endDate);
  const [initialNote, setInitialNote] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [isNoteLoading, setIsNoteLoading] = useState(false);
  const hasEditedNoteRef = useRef(false);

  // Load existing trip note on mount
  useEffect(() => {
    if (!isEditMode || !id) return;

    let isMounted = true;

    const loadNote = async () => {
      setIsNoteLoading(true);
      try {
        const tripNote = await getTripNote(id);
        if (!isMounted) return;

        const normalizedNote = normalizeParam(tripNote);
        setInitialNote(normalizedNote);

        if (!hasEditedNoteRef.current) {
          setNote(normalizedNote);
        }
      } catch (error) {
        if (!isMounted) return;
        logger.error(`Failed to load trip note for trip ${id}`, error);
        showError(t("tripDetails.failedLoadNote"));
      } finally {
        if (isMounted) {
          setIsNoteLoading(false);
        }
      }
    };

    loadNote();

    return () => {
      isMounted = false;
    };
  }, [isEditMode, id, getTripNote, showError]);

  // ---------------------------------------------------------------------------
  // Place selection - read directly from params, no state needed
  // ---------------------------------------------------------------------------
  const countryCode = normalizeParam(params.countryCode);
  const iso_a3 = normalizeParam(params.iso_a3);
  const countryName = normalizeParam(params.countryName);
  const countryContinent = normalizeParam(params.countryContinent);
  const cityName = normalizeParam(params.cityName);
  const resolvedCityId = normalizeParam(params.cityId);
  const territoryKey = normalizeParam(params.territoryKey);
  const lat = normalizeParam(params.lat);
  const lng = normalizeParam(params.lng);

  // English-only names for Supabase write paths
  const countryNameEn = normalizeParam(params.countryNameEn) ?? countryName;
  const continentEn = normalizeParam(params.continentEn) ?? countryContinent;
  const cityNameEn = normalizeParam(params.cityNameEn) ?? cityName;
  const parsedLat = useMemo(() => parseCoordinate(lat), [lat]);
  const parsedLng = useMemo(() => parseCoordinate(lng), [lng]);

  // ---------------------------------------------------------------------------
  // Other state
  // ---------------------------------------------------------------------------
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const [startPickerVisible, setStartPickerVisible] = useState(false);
  const [endPickerVisible, setEndPickerVisible] = useState(false);
  const [iosStartTemp, setIosStartTemp] = useState<Date>(new Date());
  const [iosEndTemp, setIosEndTemp] = useState<Date>(new Date());
  const isMutating =
    addTripMutation.isPending ||
    updateTripMutation.isPending ||
    removeTripMutation.isPending;

  // ---------------------------------------------------------------------------
  // Delete handler
  // ---------------------------------------------------------------------------
  const handleDelete = useCallback(() => {
    if (!isEditMode || !id || isMutating) return;
    setShowDeleteAlert(true);
  }, [id, isEditMode, isMutating]);

  useEffect(() => {
    navigation.setOptions({
      title: isEditMode ? t("trips.editTrip") : t("trips.addTrip"),
      headerRight: isEditMode
        ? () => (
            <ThemedButton
              variant="ghost"
              hitSlop={10}
              style={{
                width: tokens.size.floatingControl,
                height: tokens.size.floatingControl,
                borderRadius: tokens.radius.round,
              }}
              disabled={isMutating}
              onPress={handleDelete}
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigation, isEditMode, isMutating, handleDelete]);

  // ---------------------------------------------------------------------------
  // Computed values
  // ---------------------------------------------------------------------------
  const durationDays = useMemo(() => {
    if (!startDate || !endDate) return 0;
    return inclusiveDurationDays(startDate, endDate);
  }, [startDate, endDate]);

  const isDirty = useMemo(() => {
    if (!isEditMode) return false;

    // 1. Check if the picker explicitly told us the location changed
    const locationWasChangedInPicker = params.locationChanged === "true";

    const transportChanged = transport !== params.transport;
    const datesChanged =
      startDate !== params.startDate || endDate !== params.endDate;
    const noteChanged = normalizeParam(note) !== normalizeParam(initialNote);

    return (
      locationWasChangedInPicker ||
      transportChanged ||
      datesChanged ||
      noteChanged
    );
  }, [
    isEditMode,
    params.locationChanged,
    params.transport,
    params.startDate,
    params.endDate,
    initialNote,
    transport,
    startDate,
    endDate,
    note,
  ]);

  const canSubmit =
    !!countryCode &&
    !!iso_a3 &&
    !!countryName &&
    !!countryContinent &&
    !!startDate &&
    !!endDate &&
    !!transport &&
    isValidISODate(startDate) &&
    isValidISODate(endDate) &&
    durationDays > 0 &&
    !isMutating &&
    (!isEditMode || !isNoteLoading) &&
    (!isEditMode || isDirty);

  const handleNoteChange = useCallback((input: string) => {
    hasEditedNoteRef.current = true;
    const sanitized = sanitizeText(input, {
      trim: false,
      collapseWhitespace: false,
      allowNewlines: true,
      maxLength: NOTE_MAX_LENGTH,
    });
    setNote(sanitized);
  }, []);

  // ---------------------------------------------------------------------------
  // Display values
  // ---------------------------------------------------------------------------
  const { preferences } = useRegionPreferences();
  const { normalizedPlaces, uniqueCountries } = useCountriesData();

  // Resolve locale-aware names from the SQLite-backed normalizedPlaces so the
  // destination display updates live when the user switches language while the
  // screen is open. Falls back to the param values (set at nav time) for
  // unvisited places or while the query is loading.
  const localeDisplayNames = useMemo(() => {
    const match = resolvedCityId
      ? normalizedPlaces.find((p) => p.city_id === resolvedCityId)
      : iso_a3
      ? normalizedPlaces.find((p) => p.iso_a3 === iso_a3 && !p.city_id)
      : null;
    return {
      name: match?.name ?? countryName,
      city: match?.city ?? cityName,
    };
  }, [normalizedPlaces, resolvedCityId, iso_a3, countryName, cityName]);

  const displayName = getPlaceDisplayName(
    localeDisplayNames.name,
    localeDisplayNames.city,
  );
  const flagIso3ForDisplay = iso_a3 ?? null;
  const ukParentName = useMemo(() => {
    if (preferences.ukMode !== "unified" || !isUkConstituentIso3(iso_a3)) {
      return null;
    }
    return (
      uniqueCountries.find((c) => c.iso_a3 === "GBR")?.name ?? UK_SOVEREIGN_NAME
    );
  }, [preferences.ukMode, iso_a3, uniqueCountries]);
  const SelectedPlaceFlag = flagIso3ForDisplay
    ? getFlag4x3(flagIso3ForDisplay)
    : null;

  const formatDateParts = (isoDate: string | null) => {
    if (!isoDate || !isValidISODate(isoDate)) return null;
    const d = parseISODateLocal(isoDate);
    return {
      day: String(d.getDate()),
      mon: getMonthAbbr(d.getMonth(), locale),
      year: String(d.getFullYear()),
    };
  };

  const startParts = formatDateParts(startDate);
  const endParts = formatDateParts(endDate);

  // ---------------------------------------------------------------------------
  // Date picker handlers
  // ---------------------------------------------------------------------------
  const openStartPicker = useCallback(() => {
    if (Platform.OS === "ios") {
      setIosStartTemp(
        startDate && isValidISODate(startDate)
          ? parseISODateLocal(startDate)
          : new Date(),
      );
    }
    setStartPickerVisible(true);
  }, [startDate]);

  const openEndPicker = useCallback(() => {
    if (isMutating) return;
    if (Platform.OS === "ios") {
      setIosEndTemp(
        endDate && isValidISODate(endDate)
          ? parseISODateLocal(endDate)
          : new Date(),
      );
    }
    setEndPickerVisible(true);
  }, [endDate, isMutating]);

  const onAndroidStartChange = useCallback(
    (_event: DateTimePickerEvent, selected?: Date) => {
      setStartPickerVisible(false);
      if (!selected) return;
      const next = formatISODateLocal(selected);

      // Shift end date automatically
      if (
        startDate &&
        endDate &&
        isValidISODate(startDate) &&
        isValidISODate(endDate)
      ) {
        const duration = inclusiveDurationDays(startDate, endDate);
        if (duration > 0) {
          const nextStart = parseISODateLocal(next);
          const nextEnd = new Date(nextStart);
          nextEnd.setDate(nextStart.getDate() + (duration - 1));
          setEndDate(formatISODateLocal(nextEnd));
        }
      }

      setStartDate(next);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tokens],
  );

  const onAndroidEndChange = useCallback(
    (_event: DateTimePickerEvent, selected?: Date) => {
      setEndPickerVisible(false);
      if (!selected) return;
      const next = formatISODateLocal(selected);
      if (
        startDate &&
        isValidISODate(startDate) &&
        inclusiveDurationDays(startDate, next) <= 0
      ) {
        showError(t("validation.endDateAfterStart"));
        return;
      }
      setEndDate(next);
    },
    [startDate, showError, t],
  );

  const handleIosStartConfirm = useCallback(() => {
    const next = formatISODateLocal(iosStartTemp);
    // Shift end date automatically
    if (
      startDate &&
      endDate &&
      isValidISODate(startDate) &&
      isValidISODate(endDate)
    ) {
      const duration = inclusiveDurationDays(startDate, endDate);
      if (duration > 0) {
        const nextStart = parseISODateLocal(next);
        const nextEnd = new Date(nextStart);
        nextEnd.setDate(nextStart.getDate() + (duration - 1));
        setEndDate(formatISODateLocal(nextEnd));
        setIosEndTemp(nextEnd);
      }
    }

    setStartDate(next);
    setStartPickerVisible(false);
  }, [iosStartTemp, startDate, endDate]);

  const handleIosEndConfirm = useCallback(() => {
    const next = formatISODateLocal(iosEndTemp);
    if (
      startDate &&
      isValidISODate(startDate) &&
      inclusiveDurationDays(startDate, next) <= 0
    ) {
      showError(t("validation.endDateAfterStart"));
      return;
    }
    setEndDate(next);
    setEndPickerVisible(false);
  }, [iosEndTemp, startDate, showError]);

  // ---------------------------------------------------------------------------
  // Navigation to country picker
  // ---------------------------------------------------------------------------
  const handleSelectCountry = useCallback(() => {
    router.navigate({
      pathname: "/select-country",
      params: {
        id,
        countryId,
        countryCode,
        iso_a3,
        countryName,
        countryContinent,
        cityName,
        territoryKey,
        startDate,
        endDate,
        transport,
      },
    });
  }, [
    router,
    id,
    countryId,
    countryCode,
    iso_a3,
    countryName,
    countryContinent,
    cityName,
    territoryKey,
    startDate,
    endDate,
    transport,
  ]);

  // ---------------------------------------------------------------------------
  // Form submission
  // ---------------------------------------------------------------------------
  const handleSubmit = useCallback(async () => {
    if (!canSubmit) return;

    try {
      if (isEditMode) {
        const payload: ContextUpdateTrip = {
          id: id!,
          country: {
            type: cityName ? "city" : "country",
            id: countryId!,
            iso_a2: countryCode,
            iso_a3: iso_a3!,
            name: countryNameEn ?? "",
            continent: continentEn as Continent,
            city: cityNameEn,
            city_id: resolvedCityId,
            lat: parsedLat,
            lng: parsedLng,
            is_manual: false,
            disputed_territory_id: cityName ? territoryKey : null,
          },
          transport,
          start_date: startDate,
          end_date: endDate,
          note,
        };
        await updateTripMutation.mutateAsync(payload);
      } else {
        const payload: ContextAddTrip = {
          country: {
            type: cityName ? "city" : "country",
            iso_a2: countryCode,
            iso_a3: iso_a3!,
            name: countryNameEn ?? "",
            continent: continentEn as Continent,
            city: cityNameEn,
            city_id: resolvedCityId,
            lat: parsedLat,
            lng: parsedLng,
            is_manual: false,
            disputed_territory_id: cityName ? territoryKey : null,
          },
          transport,
          start_date: startDate,
          end_date: endDate,
          note,
        };
        await addTripMutation.mutateAsync(payload);
      }

      // router.back();
      router.navigate("/trips");
    } catch (error) {
      showError(getFriendlyTripMutationErrorMessage(error, t));
      logger.error("Failed to save trip", error);
    }
  }, [
    canSubmit,
    countryId,
    countryCode,
    iso_a3,
    countryNameEn,
    continentEn,
    cityName,
    cityNameEn,
    resolvedCityId,
    territoryKey,
    parsedLat,
    parsedLng,
    transport,
    startDate,
    endDate,
    note,
    isEditMode,
    id,
    updateTripMutation,
    addTripMutation,
    router,
    showError,
  ]);

  // ---------------------------------------------------------------------------
  // Delete handler
  // ---------------------------------------------------------------------------
  const handleDeleteConfirm = useCallback(async () => {
    if (!isEditMode) return;

    setShowDeleteAlert(false);

    try {
      await removeTripMutation.mutateAsync(id!);
      // router.back();
      router.navigate("/trips");
    } catch (error) {
      showError(getFriendlyTripMutationErrorMessage(error, t));
      logger.error("Failed to delete trip", error);
    }
  }, [isEditMode, id, removeTripMutation, router, showError]);

  // ---------------------------------------------------------------------------
  // Styles
  // ---------------------------------------------------------------------------
  const styles = useMemo(
    () =>
      StyleSheet.create({
        safe: { flex: 1, paddingHorizontal: tokens.spacing.pageXWide },
        container: {
          flex: 1,
        },
        scrollView: {
          flex: 1,
        },
        scrollContent: {
          paddingTop: tokens.spacing.sm,
          paddingBottom: hp("12%"), // Keep safe for FAB
        },
        section: {
          marginBottom: tokens.spacing.xl,
          width: "100%",
        },
        sectionTitle: {
          fontSize: hp("1.75%"),
          fontFamily: Fonts.bold,
          letterSpacing: 0.5,
          marginBottom: tokens.spacing.sm,
          textAlign: "left",
        },

        // ── DESTINATION ──────────────────────────────────────────────────────────
        destinationCard: {
          paddingVertical: tokens.spacing.sm,
          borderRadius: tokens.radius.lg,
          marginBottom: tokens.spacing.sm,
        },
        destinationRow: {
          flexDirection: "row",
          alignItems: "center",
          width: "100%",
          gap: tokens.spacing.md,
        },
        flagWrap: {
          width: wp("15.75%"),
          aspectRatio: 4.5 / 3,
          borderRadius: hp("0.55%"),
          overflow: "hidden",
          flexShrink: 0,
          borderWidth: 1,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.15,
          shadowRadius: 4,
          elevation: 3,
        },
        destinationName: {
          flex: 1,
          textAlign: "left",
        },

        // ── DATES ────────────────────────────────────────────────────────────────
        datesRow: {
          flexDirection: "row",
          alignItems: "center",
        },
        dateTapBlock: {
          flex: 1,
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          paddingVertical: tokens.spacing.xs,
        },
        dateTapBlockRight: {
          alignItems: "flex-end",
        },
        dateMiniLabel: {
          fontSize: hp("1.25%"),
          fontFamily: Fonts.semiBold,
          letterSpacing: 1.5,
          textTransform: "uppercase",
          textAlign: "left",
          marginBottom: tokens.spacing.xxs,
        },
        dateMiniLabelRight: {
          textAlign: "right",
        },
        dateValue: {
          fontSize: hp("2%"),
          fontFamily: Fonts.bold,
          textAlign: "left",
        },
        dateValueRight: {
          textAlign: "right",
        },
        dateDayNumber: {
          fontSize: hp("4%"),
          fontFamily: Fonts.black,
          lineHeight: hp("4.25%"),
          textAlign: "left",
        },
        dateDayNumberRight: {
          textAlign: "right",
        },
        dateMonthYear: {
          fontSize: hp("1.5%"),
          fontFamily: Fonts.semiBold,
          letterSpacing: 0.5,
          textAlign: "left",
          marginTop: 1,
        },
        dateMonthYearRight: {
          textAlign: "right",
        },
        datePlaceholder: {
          fontSize: hp("3%"),
          fontFamily: Fonts.light,
          textAlign: "left",
        },
        datePlaceholderRight: {
          textAlign: "right",
        },
        dateMiddle: {
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: tokens.spacing.xxs,
          paddingHorizontal: tokens.spacing.md,
          paddingTop: tokens.spacing.md,
        },
        dateLine: {
          width: tokens.size.tabIcon,
          height: 1.5,
        },
        durationBadge: {
          fontSize: hp("1.5%"),
          fontFamily: Fonts.bold,
          textAlign: "center",
        },

        // ── TRANSPORT ────────────────────────────────────────────────────────────
        transportRow: {
          flexDirection: "row",
          gap: tokens.spacing.sm,
        },
        transportChip: {
          flex: 1,
          height: hp("6.5%"),
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: tokens.spacing.xxs,
          paddingHorizontal: tokens.spacing.xs,
          backgroundColor: "transparent",
        },

        // ── NOTE ─────────────────────────────────────────────────────────────────
        noteInput: {
          minHeight: hp("12%"),
          fontSize: hp("1.75%"),
          lineHeight: hp("2.5%"),
          fontFamily: Fonts.regular,
          textAlignVertical: "top",
        },
        noteLoadingRow: {
          flexDirection: "row",
          alignItems: "center",
          gap: tokens.spacing.sm,
          marginBottom: tokens.spacing.xs,
        },
        noteLoadingText: {
          fontSize: hp("1.5%"),
          fontFamily: Fonts.regular,
        },

        // ── FOOTER / CTA ─────────────────────────────────────────────────────────
        footerBar: {
          width: "100%",
          borderTopWidth: StyleSheet.hairlineWidth,
          paddingHorizontal: tokens.spacing.pageX,
          paddingTop: tokens.spacing.md,
          paddingBottom: tokens.spacing.md,
        },
        addTripButton: {
          width: "100%",
          height: hp("6.5%"),
        },

        // ── DATE PICKER MODALS ───────────────────────────────────────────────────
        pickerOverlay: {
          flex: 1,
          justifyContent: "center",
          paddingHorizontal: tokens.spacing.pageX,
          backgroundColor: "rgba(0,0,0,0.45)",
        },
        datePickerCard: {
          borderWidth: 1,
          paddingVertical: tokens.spacing.sm,
          paddingHorizontal: tokens.spacing.md,
        },
        datePickerTitle: {
          textAlign: "left",
          paddingLeft: tokens.spacing.sm,
          marginBottom: tokens.spacing.xs,
        },
        datePickerActions: {
          flexDirection: "row",
          justifyContent: "flex-end",
          gap: tokens.spacing.md,
          paddingTop: tokens.spacing.xs,
        },
        datePickerActionBtn: {
          width: "22%",
          height: tokens.size.controlHeight,
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <ThemedSafeView edges={["bottom"]} style={styles.safe}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <ThemedView style={styles.container}>
          {/* ── DESTINATION ─────────────────────────────────────── */}
          <Pressable
            style={({ pressed }) => [
              styles.destinationCard,
              pressed && { opacity: 0.75 },
            ]}
            onPress={handleSelectCountry}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Select destination"
            accessibilityHint="Opens the country and city picker for this trip"
            testID="trip-details-select-destination"
          >
            <ThemedText style={styles.sectionTitle} variant="secondary">
              {t("tripDetails.sections.whereYouWent")}
            </ThemedText>
            <View style={styles.destinationRow}>
              {displayName ? (
                <>
                  {SelectedPlaceFlag && (
                    <View
                      style={[
                        styles.flagWrap,
                        {
                          borderColor: borderColorDefault,
                          shadowColor,
                        },
                      ]}
                    >
                      <SelectedPlaceFlag
                        width="100%"
                        height="100%"
                        preserveAspectRatio="none"
                      />
                    </View>
                  )}
                  <ThemedText
                    type="subtitle"
                    style={styles.destinationName}
                    numberOfLines={2}
                  >
                    {localeDisplayNames.city && ukParentName
                      ? `${localeDisplayNames.city} · ${localeDisplayNames.name} · ${ukParentName}`
                      : ukParentName
                      ? `${displayName} · ${ukParentName}`
                      : displayName}
                  </ThemedText>
                </>
              ) : (
                <ThemedText
                  type="subtitle"
                  variant="secondary"
                  style={styles.destinationName}
                >
                  {t("tripDetails.actions.tapToSelect")}
                </ThemedText>
              )}
              <MI name="chevron-right" size={hp("2.5%")} />
            </View>
          </Pressable>

          {/* ── DATES ──────────────────────────────────────────── */}
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle} variant="secondary">
              {t("tripDetails.sections.yourJourney")}
            </ThemedText>
            <View style={styles.datesRow}>
              <Pressable
                style={({ pressed }) => [
                  styles.dateTapBlock,
                  pressed && { opacity: 0.75 },
                ]}
                onPress={openStartPicker}
              >
                <ThemedText style={styles.dateMiniLabel} variant="secondary">
                  {t("tripDetails.dateLabels.start")}
                </ThemedText>
                {startParts ? (
                  <>
                    <ThemedText style={styles.dateDayNumber}>
                      {startParts.day}
                    </ThemedText>
                    <ThemedText
                      style={styles.dateMonthYear}
                      variant="secondary"
                    >
                      {startParts.mon} {startParts.year}
                    </ThemedText>
                  </>
                ) : (
                  <ThemedText
                    style={styles.datePlaceholder}
                    variant="secondary"
                  >
                    —
                  </ThemedText>
                )}
              </Pressable>

              <View style={styles.dateMiddle}>
                <View
                  style={[
                    styles.dateLine,
                    {
                      backgroundColor:
                        durationDays > 0 ? tintColor : borderColorTertiary,
                    },
                  ]}
                />
                {durationDays > 0 && (
                  <ThemedText
                    style={[styles.durationBadge, { color: tintColor }]}
                  >
                    {t("tripDetails.durationBadge", { count: durationDays })}
                  </ThemedText>
                )}
                <View
                  style={[
                    styles.dateLine,
                    {
                      backgroundColor:
                        durationDays > 0 ? tintColor : borderColorTertiary,
                    },
                  ]}
                />
              </View>

              <Pressable
                style={({ pressed }) => [
                  styles.dateTapBlock,
                  styles.dateTapBlockRight,
                  pressed && { opacity: 0.75 },
                ]}
                onPress={openEndPicker}
              >
                <ThemedText
                  style={[styles.dateMiniLabel, styles.dateMiniLabelRight]}
                  variant="secondary"
                >
                  {t("tripDetails.dateLabels.end")}
                </ThemedText>
                {endParts ? (
                  <>
                    <ThemedText
                      style={[styles.dateDayNumber, styles.dateDayNumberRight]}
                    >
                      {endParts.day}
                    </ThemedText>
                    <ThemedText
                      style={[styles.dateMonthYear, styles.dateMonthYearRight]}
                      variant="secondary"
                    >
                      {endParts.mon} {endParts.year}
                    </ThemedText>
                  </>
                ) : (
                  <ThemedText
                    style={[
                      styles.datePlaceholder,
                      styles.datePlaceholderRight,
                    ]}
                    variant="secondary"
                  >
                    —
                  </ThemedText>
                )}
              </Pressable>
            </View>
          </View>

          {/* ── TRANSPORT ──────────────────────────────────────── */}
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle} variant="secondary">
              {t("tripDetails.sections.howYouTraveled")}
            </ThemedText>
            <View style={styles.transportRow}>
              {getTransportOptions(t).map((item) => {
                const selected = transport === item.key;
                return (
                  <Pressable
                    key={item.key}
                    style={({ pressed }) => [
                      styles.transportChip,
                      {
                        borderRadius: tokens.radius.lg,
                        backgroundColor: selected
                          ? accentSubtle
                          : borderColorSecondary,
                        borderColor: selected ? tintColor : borderColorDefault,
                        borderWidth: selected ? 1.5 : 1,
                        opacity: pressed ? 0.85 : 1,
                      },
                    ]}
                    onPress={() => setTransport(item.key)}
                  >
                    <MI
                      name={item.icon as any}
                      size={hp("2.2%")}
                      lightColor={selected ? tintColor : textColorSecondary}
                      darkColor={selected ? tintColor : textColorSecondary}
                    />
                    <ThemedText
                      type="littleText"
                      style={{
                        color: selected ? tintColor : textColorSecondary,
                      }}
                    >
                      {item.label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* ── NOTE ───────────────────────────────────────────── */}
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle} variant="secondary">
              {t("tripDetails.sections.notes")}
            </ThemedText>
            {isEditMode && isNoteLoading && (
              <View style={styles.noteLoadingRow}>
                <ActivityIndicator size="small" color={tintColor} />
                <ThemedText style={styles.noteLoadingText} variant="secondary">
                  {t("tripDetails.loadingNote")}
                </ThemedText>
              </View>
            )}
            <ThemedTextInput
              containerStyle={{ marginTop: 0 }}
              backgroundColors={{ light: "transparent", dark: "transparent" }}
              borderColors={{ light: "transparent", dark: "transparent" }}
              inputStyle={[
                styles.noteInput,
                {
                  height: hp("10%"),
                  borderRadius: tokens.radius.lg,
                  paddingHorizontal: 0,
                },
              ]}
              value={note ?? ""}
              onChangeText={handleNoteChange}
              accessibilityLabel="Trip notes"
              testID="trip-details-note-input"
              placeholder={t("tripDetails.notePlaceholder")}
              multiline
              textAlignVertical="top"
              maxLength={NOTE_MAX_LENGTH}
              disabled={isMutating || isNoteLoading}
            />
          </View>
        </ThemedView>
        <Animated.View style={fakeView} />
      </ScrollView>

      {/* ── STICKY CTA ─────────────────────────────────────────── */}
      <ThemedView
        style={[styles.footerBar, { borderTopColor: borderColorTertiary }]}
      >
        <ThemedButton
          style={[styles.addTripButton, { borderRadius: tokens.radius.xl }]}
          onPress={handleSubmit}
          disabled={!canSubmit}
          variant="brand"
          accessibilityLabel={isEditMode ? "Save trip changes" : "Add trip"}
          accessibilityHint={
            isEditMode
              ? "Saves the updated trip details"
              : "Creates a new trip with the selected details"
          }
          testID="trip-details-submit"
        >
          {isMutating ? (
            <ActivityIndicator size="small" color={ctaForegroundColor} />
          ) : (
            <>
              <MI
                name={isEditMode ? "check" : "add"}
                size={hp("2.5%")}
                lightColor={Colors.light.text.inverted}
                darkColor={Colors.dark.text.inverted}
              />
              <ThemedText type="defaultSemiBold" variant="inverted">
                {isEditMode
                  ? t("tripDetails.actions.saveChanges")
                  : t("tripDetails.actions.addTrip")}
              </ThemedText>
            </>
          )}
        </ThemedButton>
      </ThemedView>

      {/* Date pickers - Platform-specific */}
      {Platform.OS === "android" ? (
        <>
          {startPickerVisible && (
            <DateTimePicker
              value={
                startDate && isValidISODate(startDate)
                  ? parseISODateLocal(startDate)
                  : new Date()
              }
              mode="date"
              display="calendar"
              onChange={onAndroidStartChange}
            />
          )}
          {endPickerVisible && (
            <DateTimePicker
              value={
                endDate && isValidISODate(endDate)
                  ? parseISODateLocal(endDate)
                  : new Date()
              }
              mode="date"
              display="calendar"
              minimumDate={
                startDate && isValidISODate(startDate)
                  ? parseISODateLocal(startDate)
                  : undefined
              }
              onChange={onAndroidEndChange}
            />
          )}
        </>
      ) : (
        <>
          <Modal
            visible={startPickerVisible}
            transparent
            animationType="fade"
            onRequestClose={() => setStartPickerVisible(false)}
          >
            <View style={styles.pickerOverlay}>
              <ThemedSurface
                variant="secondary"
                radius="xxl"
                borderColors={{
                  light: borderColorSecondary,
                  dark: borderColorSecondary,
                }}
                style={styles.datePickerCard}
              >
                <ThemedText
                  type="defaultSemiBold"
                  style={styles.datePickerTitle}
                >
                  {t("tripDetails.datePickerTitles.startDate")}
                </ThemedText>
                <DateTimePicker
                  value={iosStartTemp}
                  mode="date"
                  display="inline"
                  onChange={(_e, d) => d && setIosStartTemp(d)}
                />
                <View style={styles.datePickerActions}>
                  <ThemedButton
                    variant="ghost"
                    style={[
                      styles.datePickerActionBtn,
                      { borderRadius: tokens.radius.lg },
                    ]}
                    onPress={() => setStartPickerVisible(false)}
                  >
                    <ThemedText>{t("common.cancel")}</ThemedText>
                  </ThemedButton>
                  <ThemedButton
                    style={[
                      styles.datePickerActionBtn,
                      { borderRadius: tokens.radius.lg },
                    ]}
                    onPress={handleIosStartConfirm}
                  >
                    <ThemedText type="defaultSemiBold">
                      {t("tripDetails.actions.done")}
                    </ThemedText>
                  </ThemedButton>
                </View>
              </ThemedSurface>
            </View>
          </Modal>

          <Modal
            visible={endPickerVisible}
            transparent
            animationType="fade"
            onRequestClose={() => setEndPickerVisible(false)}
          >
            <View style={styles.pickerOverlay}>
              <ThemedSurface
                style={styles.datePickerCard}
                variant="secondary"
                radius="xxl"
                borderColors={{
                  light: borderColorSecondary,
                  dark: borderColorSecondary,
                }}
              >
                <ThemedText
                  type="defaultSemiBold"
                  style={styles.datePickerTitle}
                >
                  {t("tripDetails.datePickerTitles.endDate")}
                </ThemedText>
                <DateTimePicker
                  value={iosEndTemp}
                  mode="date"
                  display="inline"
                  minimumDate={
                    startDate && isValidISODate(startDate)
                      ? parseISODateLocal(startDate)
                      : undefined
                  }
                  onChange={(_e, d) => d && setIosEndTemp(d)}
                />
                <View style={styles.datePickerActions}>
                  <ThemedButton
                    variant="ghost"
                    style={[
                      styles.datePickerActionBtn,
                      { borderRadius: tokens.radius.lg },
                    ]}
                    onPress={() => setEndPickerVisible(false)}
                  >
                    <ThemedText>{t("common.cancel")}</ThemedText>
                  </ThemedButton>
                  <ThemedButton
                    style={[
                      styles.datePickerActionBtn,
                      { borderRadius: tokens.radius.lg },
                    ]}
                    onPress={handleIosEndConfirm}
                  >
                    <ThemedText type="defaultSemiBold">
                      {t("tripDetails.actions.done")}
                    </ThemedText>
                  </ThemedButton>
                </View>
              </ThemedSurface>
            </View>
          </Modal>
        </>
      )}

      <ThemedAlert
        visible={showDeleteAlert}
        title={t("tripDetails.deleteAlert.title")}
        message={t("tripDetails.deleteAlert.message")}
        buttons={[
          { text: t("common.cancel"), style: "cancel" },
          {
            text: t("tripDetails.deleteAlert.confirm"),
            style: "destructive",
            onPress: handleDeleteConfirm,
          },
        ]}
        onDismiss={() => setShowDeleteAlert(false)}
      />
    </ThemedSafeView>
  );
}
