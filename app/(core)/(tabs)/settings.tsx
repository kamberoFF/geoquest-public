import { ThemedAlert } from "@/components/alert";
import { AvatarActionSheet } from "@/components/avatar-action-sheet";
import { ThemedButton } from "@/components/button";
import { ChangePasswordModal } from "@/components/modals/change-password-modal";
import { ThemedInputModal } from "@/components/modals/input-modal";
import { LinkAccountModal } from "@/components/modals/link-account-modal";
import { ThemedPickerModal } from "@/components/modals/picker-modal";
import { ThemedScrollView } from "@/components/themed-scroll-view";
import { ThemedSurface } from "@/components/themed-surface";
import { ThemedText, ThemedTextProps } from "@/components/themed-text";
import { IconSymbol as Ion } from "@/components/ui/ionicons-icon.symbol";
import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import {
  LEGAL_ROUTES,
  SUPPORT_EMAIL,
  SUPPORT_EMAIL_MAILTO_URL,
  WEB_BASE_URL,
} from "@/constants/links";
import { Colors, Fonts } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useRegionPreferences } from "@/context/RegionPreferencesContext";
import { ThemePreference, useTheme } from "@/context/ThemeContext";
import { useAvatarUpload } from "@/hooks/use-avatar-upload";
import { useLocale } from "@/hooks/use-locale";
import {
  useBackgroundColor,
  useBorderColor,
  useEffectColor,
  useForegroundColor,
  useInfoColor,
  useStateColor,
  useTextColor,
} from "@/hooks/use-theme-color";
import { useToast } from "@/hooks/use-toast";
import { useUiTokens } from "@/hooks/use-ui-tokens";
import { getAccountDeletionErrorMessage } from "@/utils/account-errors";
import { getAuthErrorMessage } from "@/utils/auth-errors";
import { getFlag4x3 } from "@/utils/getFlag";
import { createLogger } from "@/utils/logger";
import { sanitizeText } from "@/utils/sanitizer";
import { getFriendlyStorageErrorMessage } from "@/utils/storage-errors";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import {
  openBrowserAsync,
  WebBrowserPresentationStyle,
} from "expo-web-browser";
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
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { heightPercentageToDP as hp } from "react-native-responsive-screen";

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

type SettingsRowProps = {
  icon: React.ReactNode;
  label: string;
  shrinkLabel?: boolean;
  compact?: boolean;
  rightElement?: React.ReactNode;
  onPress?: () => void;
  isLast?: boolean;
  borderColor?: string;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
};

const logger = createLogger("Settings");

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

const Settings = () => {
  const tokens = useUiTokens();
  const router = useRouter();
  const {
    signOut,
    user,
    updateUserProfile,
    convertAnonymousToPermanent,
    updatePassword,
    deleteAccount,
  } = useAuth();
  const { themePreference, setThemePreference } = useTheme();
  const { preferences } = useRegionPreferences();
  const { showSuccess, showError } = useToast();
  const { t } = useTranslation();
  const { locale, setLocale, resetLocale, isAutoLocale } = useLocale();

  // Picker value type that includes the "auto" sentinel for device-inferred locale.
  type LanguageOption = typeof locale | "auto";

  const handleLanguageSelect = useCallback(
    async (value: LanguageOption) => {
      try {
        if (value === "auto") {
          await resetLocale();
        } else {
          await setLocale(value);
        }
      } catch (error) {
        logger.error("Failed to change language", error);
        showError(t("settings.errors.failedChangeLanguage"));
      }
    },
    [resetLocale, setLocale, showError, t],
  );

  // Modal visibility
  const [showSignOutAlert, setShowSignOutAlert] = useState(false);
  const [showDeleteAccountAlert, setShowDeleteAccountAlert] = useState(false);
  const [showAppearancePicker, setShowAppearancePicker] = useState(false);
  const [showNameModal, setShowNameModal] = useState(false);
  const [showLinkAccountModal, setShowLinkAccountModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [showAvatarMenu, setShowAvatarMenu] = useState(false);
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Avatar
  const { pickAndUploadAvatar, removeAvatar, isUploading, hasAvatar } =
    useAvatarUpload();

  // Avatar image state — tracks URL fetch lifecycle separate from upload
  const [isAvatarImageLoading, setIsAvatarImageLoading] = useState(
    !!user?.avatarUrl,
  );
  const [avatarImageError, setAvatarImageError] = useState(false);
  const prevAvatarUrlRef = useRef(user?.avatarUrl);

  // Reset image state when the avatar URL changes (new upload, removal, etc.)
  useEffect(() => {
    if (prevAvatarUrlRef.current !== user?.avatarUrl) {
      prevAvatarUrlRef.current = user?.avatarUrl;
      setIsAvatarImageLoading(!!user?.avatarUrl);
      setAvatarImageError(false);
    }
  }, [user?.avatarUrl]);

  // Theme colors
  const avatarBg = useBackgroundColor("secondary");
  const cardBg = useForegroundColor("primary");
  const cardBorder = useBorderColor("subtle");
  const destructiveSubtle = useStateColor("destructiveSubtle");
  const destructiveBorder = useStateColor("destructiveBorder");
  const overlayColor = useEffectColor("overlay");
  const overlayTextColor = useEffectColor("overlayText");
  const chevronColor = useTextColor("tertiary");
  const actionColor = useInfoColor("action");
  const warningColor = useInfoColor("warning");
  const helpColor = useInfoColor("help");
  const successColor = useInfoColor("success");
  const destructiveColor = useInfoColor("destructive");
  const UkFlag = useMemo(() => getFlag4x3("GBR"), []);

  // ---- Helpers ----

  const chevron = (
    <MI
      name="chevron-right"
      size={hp("3%")}
      lightColor={chevronColor}
      darkColor={chevronColor}
    />
  );

  const getThemeDisplayLabel = (p: ThemePreference) => {
    switch (p) {
      case "system":
        return t("settings.theme.system");
      case "light":
        return t("settings.theme.light");
      case "dark":
        return t("settings.theme.dark");
    }
  };

  // ---- Handlers ----

  const handleNameChange = useCallback(
    async (newName: string) => {
      const normalizedName = sanitizeText(newName, { maxLength: 50 });
      const currentName = sanitizeText(user?.name ?? "", { maxLength: 50 });

      if (normalizedName.length < 2) {
        throw new Error(t("settings.validation.nameTooShort"));
      }

      if (normalizedName === currentName) {
        throw new Error(t("settings.validation.nameSameAsCurrent"));
      }

      try {
        await updateUserProfile({ name: normalizedName });
        showSuccess(t("settings.toasts.nameUpdated"));
      } catch (error) {
        logger.error("Failed to update name", error);
        const supaErr = error as { code?: string; message?: string };
        if (
          supaErr?.code === "23505" ||
          supaErr?.message?.includes("unique constraint")
        ) {
          throw new Error(t("settings.validation.nameTaken"));
        } else {
          throw new Error(
            supaErr?.message || t("settings.validation.failedUpdateName"),
          );
        }
      }
    },
    [updateUserProfile, showSuccess, user?.name, t],
  );

  const handleChangePassword = useCallback(
    async (newPassword: string) => {
      try {
        await updatePassword(newPassword);
        showSuccess(t("settings.toasts.passwordUpdated"));
      } catch (error) {
        logger.error("Failed to update password", error);
        const message = getAuthErrorMessage(
          error,
          t("settings.validation.failedUpdatePassword"),
          t,
        );
        showError(message);
        throw new Error(message);
      }
    },
    [updatePassword, showSuccess, showError, t],
  );

  const onLinkAccountSave = useCallback(
    async (data: { email: string; password: string }) => {
      try {
        await convertAnonymousToPermanent(data.email, data.password);
        showSuccess(t("settings.toasts.emailVerificationSent"));
      } catch (error) {
        logger.error("Failed to link account", error);
        const message = getAuthErrorMessage(
          error,
          t("settings.validation.failedLinkAccount"),
          t,
        );
        showError(message);
        throw new Error(message);
      }
    },
    [convertAnonymousToPermanent, showSuccess, showError, t],
  );

  const handleSignOutConfirm = useCallback(async () => {
    try {
      setIsSigningOut(true);
      await signOut();
    } catch (error) {
      logger.error("Failed to sign out", error);
      showError(t("settings.errors.failedSignOut"));
    } finally {
      setIsSigningOut(false);
    }
  }, [signOut, showError, t]);

  const handleThemeSelect = useCallback(
    async (value: ThemePreference) => {
      try {
        await setThemePreference(value);
      } catch (error) {
        logger.error("Failed to change theme", error);
        showError(t("settings.errors.failedChangeTheme"));
      }
    },
    [setThemePreference, showError, t],
  );

  const handleHelpSupport = useCallback(async () => {
    try {
      await Linking.openURL(SUPPORT_EMAIL_MAILTO_URL);
    } catch {
      showError(t("settings.errors.failedOpenEmail", { email: SUPPORT_EMAIL }));
    }
  }, [showError, t]);

  const handleTermsOfService = useCallback(async () => {
    try {
      await openBrowserAsync(`${WEB_BASE_URL}${LEGAL_ROUTES.termsOfService}`, {
        presentationStyle: WebBrowserPresentationStyle.AUTOMATIC,
      });
    } catch {
      showError(t("settings.errors.failedOpenTerms"));
    }
  }, [showError, t]);

  const handlePrivacyPolicy = useCallback(async () => {
    try {
      await openBrowserAsync(`${WEB_BASE_URL}${LEGAL_ROUTES.privacyPolicy}`, {
        presentationStyle: WebBrowserPresentationStyle.AUTOMATIC,
      });
    } catch {
      showError(t("settings.errors.failedOpenPrivacy"));
    }
  }, [showError, t]);

  const handleDeleteAccount = useCallback(async () => {
    setShowDeleteAccountAlert(false);
    try {
      setIsDeleting(true);
      await deleteAccount();
      // Server-side deletion succeeded — ensure local session is cleaned up
      // even if the SIGNED_OUT auth event doesn't fire.
      await signOut().catch(() => {});
    } catch (error) {
      logger.error("Failed to delete account", error);
      showError(
        getAccountDeletionErrorMessage(
          error,
          t("settings.errors.failedDeleteAccount"),
        ),
      );
    } finally {
      setIsDeleting(false);
    }
  }, [deleteAccount, signOut, showError, t]);

  // ---- Derived ----

  const displayName =
    user?.name ||
    user?.email?.split("@")[0] ||
    t("settings.fallbacks.displayName");
  const displayEmail = user?.email || "";

  // ---- Avatar handlers ----

  const handlePickAvatar = useCallback(async () => {
    setShowAvatarMenu(false);
    try {
      const ok = await pickAndUploadAvatar();
      if (ok) showSuccess(t("settings.toasts.profilePictureUpdated"));
    } catch (error) {
      logger.error("Failed to upload avatar", error);
      showError(
        getFriendlyStorageErrorMessage(
          error,
          t("settings.errors.failedUpdateProfilePic"),
        ),
      );
    }
  }, [pickAndUploadAvatar, showSuccess, showError, t]);

  const handleRemoveAvatar = useCallback(async () => {
    setShowAvatarMenu(false);
    try {
      const ok = await removeAvatar();
      if (ok) showSuccess(t("settings.toasts.profilePictureRemoved"));
    } catch (error) {
      logger.error("Failed to remove avatar", error);
      showError(
        getFriendlyStorageErrorMessage(
          error,
          t("settings.errors.failedRemoveProfilePic"),
        ),
      );
    }
  }, [removeAvatar, showSuccess, showError, t]);

  // Build account rows dynamically so we can compute isLast correctly
  const accountRows: SettingsRowProps[] = [
    {
      icon: (
        <MI
          name="person"
          size={hp("2.75%")}
          lightColor={actionColor}
          darkColor={actionColor}
        />
      ),
      label: t("settings.rows.changeName"),
      onPress: () => setShowNameModal(true),
      rightElement: chevron,
      accessibilityHint: t("settings.accessibilityHints.changeNameRow"),
      testID: "settings-change-name-row",
    },
  ];

  if (user?.isAnonymous) {
    accountRows.push({
      icon: (
        <MI
          name="link"
          size={hp("2.75%")}
          lightColor={warningColor}
          darkColor={warningColor}
        />
      ),
      label: t("settings.rows.linkAccount"),
      onPress: () => setShowLinkAccountModal(true),
      rightElement: chevron,
      accessibilityHint: t("settings.accessibilityHints.linkAccountRow"),
      testID: "settings-link-account-row",
    });
  }

  if (!user?.isAnonymous) {
    accountRows.push({
      icon: (
        <MI
          name="password"
          size={hp("2.75%")}
          lightColor={helpColor}
          darkColor={helpColor}
        />
      ),
      label: t("settings.rows.changePassword"),
      onPress: () => setShowChangePasswordModal(true),
      rightElement: chevron,
      accessibilityHint: t("settings.accessibilityHints.changePasswordRow"),
      testID: "settings-change-password-row",
    });
  }

  accountRows.push({
    icon: (
      <MI
        name="delete"
        size={hp("2.75%")}
        lightColor={destructiveColor}
        darkColor={destructiveColor}
      />
    ),
    label: t("settings.rows.deleteAccount"),
    onPress: () => setShowDeleteAccountAlert(true),
    rightElement: chevron,
    accessibilityHint: t("settings.accessibilityHints.deleteAccountRow"),
    testID: "settings-delete-account-row",
  });

  const supportRows: SettingsRowProps[] = [
    {
      icon: (
        <Ion
          name="help-circle"
          size={hp("2.75%")}
          lightColor={successColor}
          darkColor={successColor}
        />
      ),
      label: t("settings.rows.helpSupport"),
      rightElement: chevron,
      onPress: handleHelpSupport,
      accessibilityHint: t("settings.accessibilityHints.helpSupportRow"),
      testID: "settings-help-support-row",
    },
    {
      icon: (
        <Ion
          name="document-text"
          size={hp("2.75%")}
          lightColor={actionColor}
          darkColor={actionColor}
        />
      ),
      label: t("settings.rows.termsOfService"),
      rightElement: chevron,
      onPress: handleTermsOfService,
      accessibilityHint: t("settings.accessibilityHints.termsRow"),
      testID: "settings-terms-of-service-row",
    },
    {
      icon: (
        <MI
          name="lock"
          size={hp("2.75%")}
          lightColor={helpColor}
          darkColor={helpColor}
        />
      ),
      label: t("settings.rows.privacyPolicy"),
      rightElement: chevron,
      onPress: handlePrivacyPolicy,
      accessibilityHint: t("settings.accessibilityHints.privacyRow"),
      testID: "settings-privacy-policy-row",
    },
  ];

  // ---------------------------------------------------------------------------
  // Styles
  // ---------------------------------------------------------------------------
  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          width: "100%",
          paddingHorizontal: tokens.spacing.pageXWide,
        },
        loadingOverlay: {
          ...StyleSheet.absoluteFillObject,
          justifyContent: "center",
          alignItems: "center",
          zIndex: 100,
        },

        // Profile hero
        profileHero: {
          flexDirection: "row",
          alignItems: "center",
          marginBottom: tokens.spacing.lg,
        },
        avatarPressable: {
          position: "relative",
        },
        avatarHugeContainer: {
          width: hp("9%"), // Specifically large Hero avatar
          height: hp("9%"),
          borderRadius: hp("4.5%"),
          justifyContent: "center",
          alignItems: "center",
          overflow: "hidden",
        },
        avatarImageOverlay: {
          ...StyleSheet.absoluteFillObject,
        },
        avatarUploadOverlay: {
          ...StyleSheet.absoluteFillObject,
          backgroundColor: overlayColor,
          justifyContent: "center",
          alignItems: "center",
        },
        avatarBadge: {
          position: "absolute",
          bottom: 0,
          right: 0,
          width: tokens.size.tabIcon,
          height: tokens.size.tabIcon,
          borderRadius: tokens.radius.round,
          borderWidth: 1.5,
          justifyContent: "center",
          alignItems: "center",
        },
        profileHeroInfo: {
          marginLeft: tokens.spacing.md,
          flexShrink: 1,
          justifyContent: "center",
          alignItems: "flex-start",
          gap: tokens.spacing.xs * 0.5,
        },
        profileHeroName: {
          fontSize: hp("2.4%"),
          fontFamily: Fonts.bold,
          includeFontPadding: false,
          textAlignVertical: "center",
        },
        profileHeroEmail: {
          fontSize: hp("1.75%"),
          opacity: 0.75,
          includeFontPadding: false,
          textAlignVertical: "center",
        },

        // Sectioning
        sectionHeader: {
          marginBottom: tokens.spacing.xs,
          fontSize: hp("1.25%"),
          letterSpacing: 1.2,
          fontFamily: Fonts.semiBold,
          textAlign: "left",
        },
        firstSectionHeader: {
          marginTop: tokens.spacing.sm,
        },
        sectionCard: {
          marginBottom: tokens.spacing.xl,
          borderWidth: 1,
          overflow: "hidden",
        },

        // Rows
        settingsRow: {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingVertical: tokens.spacing.md,
          paddingHorizontal: tokens.spacing.md,
        },
        settingsRowLeft: {
          flexDirection: "row",
          alignItems: "center",
          flex: 1,
          minWidth: 0,
          marginRight: tokens.spacing.sm,
        },
        iconWrapper: {
          width: hp("3.9%"),
          alignItems: "center",
          justifyContent: "center",
          marginRight: tokens.spacing.md,
        },
        rowFlag: {
          width: hp("3.7%"),
          aspectRatio: 4.5 / 3,
          borderRadius: hp("0.25%"),
          overflow: "hidden",
          borderWidth: StyleSheet.hairlineWidth,
          flexShrink: 0,
        },
        label: {
          fontSize: hp("2%"),
          fontFamily: Fonts.semiBold,
          flexShrink: 1,
        },
        settingsRowRight: {
          flexDirection: "row",
          alignItems: "center",
          flexShrink: 0,
        },
        rowRightContent: {
          flexDirection: "row",
          alignItems: "center",
          gap: tokens.spacing.xs,
        },
        valueText: {
          fontSize: hp("1.75%"),
        },
        rowDivider: {
          height: StyleSheet.hairlineWidth,
          marginLeft:
            tokens.size.tabIcon + tokens.spacing.md + tokens.spacing.md, // icon + margin + row padding
        },

        // Action buttons
        logoutButton: {
          marginTop: tokens.spacing.md,
          height: hp("6%"),
          borderRadius: tokens.radius.lg,
          justifyContent: "center",
          alignItems: "center",
          marginBottom: tokens.spacing.lg,
        },
        logoutText: {
          fontSize: hp("2%"),
          color: Colors.info.destructive,
        },
      }),
    [tokens, overlayColor],
  );

  const regionRows: SettingsRowProps[] = [
    {
      icon: UkFlag ? (
        <View style={[styles.rowFlag, { borderColor: cardBorder }]}>
          <UkFlag width="100%" height="100%" preserveAspectRatio="none" />
        </View>
      ) : (
        <MI
          name="call-split"
          size={hp("2.75%")}
          lightColor={actionColor}
          darkColor={actionColor}
        />
      ),
      label: t("settings.rows.unitedKingdom"),
      shrinkLabel: locale === "bg",
      compact: locale === "bg",
      onPress: () => router.push("/(core)/uk-mode"),
      rightElement: (
        <View style={styles.rowRightContent}>
          <ThemedText
            variant="secondary"
            style={[
              styles.valueText,
              locale === "bg" && { fontSize: hp("1.5%") },
            ]}
          >
            {preferences.ukMode === "unified"
              ? t("settings.ukMode.unified")
              : t("settings.ukMode.countries")}
          </ThemedText>
          {chevron}
        </View>
      ),
      accessibilityHint: t("settings.accessibilityHints.ukModeRow"),
      testID: "settings-uk-mode-row",
    },
    {
      icon: (
        <MI
          name="swap-horiz"
          size={hp("2.75%")}
          lightColor={warningColor}
          darkColor={warningColor}
        />
      ),
      label: t("settings.rows.disputedTerritories"),
      onPress: () => router.push("/(core)/disputed-territories"),
      rightElement: chevron,
      accessibilityHint: t(
        "settings.accessibilityHints.disputedTerritoriesRow",
      ),
      testID: "settings-disputed-territories-row",
    },
    {
      icon: (
        <MI
          name="public"
          size={hp("2.75%")}
          lightColor={helpColor}
          darkColor={helpColor}
        />
      ),
      label: t("settings.rows.countingContinents"),
      onPress: () => router.push("/(core)/counting-continents"),
      rightElement: chevron,
      accessibilityHint: t("settings.accessibilityHints.countingContinentsRow"),
      testID: "settings-counting-continents-row",
    },
  ];

  /** A single row inside a grouped card section. */
  const SettingsRow = ({
    icon,
    label,
    shrinkLabel = false,
    compact = false,
    rightElement,
    onPress,
    isLast = false,
    borderColor,
    accessibilityLabel,
    accessibilityHint,
    testID,
  }: SettingsRowProps) => {
    const pressedColor = useStateColor("pressed");

    return (
      <>
        <Pressable
          onPress={onPress}
          accessible={!!onPress}
          accessibilityRole={onPress ? "button" : undefined}
          accessibilityLabel={onPress ? accessibilityLabel ?? label : undefined}
          accessibilityHint={
            onPress
              ? accessibilityHint ?? `Opens ${label.toLowerCase()}`
              : undefined
          }
          testID={testID}
          style={({ pressed }) => [
            styles.settingsRow,
            compact && { paddingHorizontal: tokens.spacing.sm },
            pressed && { backgroundColor: pressedColor },
          ]}
        >
          <View style={styles.settingsRowLeft}>
            <View
              style={[
                styles.iconWrapper,
                compact && { marginRight: tokens.spacing.sm },
              ]}
            >
              {icon}
            </View>
            <ThemedText
              style={[styles.label, shrinkLabel && { fontSize: hp("1.75%") }]}
              numberOfLines={shrinkLabel ? 1 : undefined}
            >
              {label}
            </ThemedText>
          </View>
          {rightElement && (
            <View style={styles.settingsRowRight}>{rightElement}</View>
          )}
        </Pressable>
        {!isLast && borderColor && (
          <View style={[styles.rowDivider, { backgroundColor: borderColor }]} />
        )}
      </>
    );
  };

  /** Uppercase section header above a grouped card. */
  const SectionHeader = ({
    style,
    title,
    ...rest
  }: { title: string } & ThemedTextProps) => (
    <ThemedText
      variant="tertiary"
      style={[styles.sectionHeader, style]}
      {...rest}
    >
      {title}
    </ThemedText>
  );

  // ---- Render ----

  return (
    <ThemedScrollView contentContainerStyle={styles.container}>
      {/* Full-screen overlay for sign-out and account deletion */}
      {(isSigningOut || isDeleting) && (
        <View
          style={[styles.loadingOverlay, { backgroundColor: overlayColor }]}
        >
          <ActivityIndicator size="large" color={Colors.info.destructive} />
        </View>
      )}

      {/* Profile Hero */}
      <View style={styles.profileHero}>
        <Pressable
          onPress={() => setShowAvatarMenu(true)}
          disabled={isUploading}
          accessibilityRole="button"
          accessibilityLabel={t("settings.accessibility.editPhoto")}
          accessibilityHint={t("settings.accessibilityHints.avatarButton")}
          testID="settings-avatar-button"
          style={styles.avatarPressable}
        >
          <View
            style={[
              styles.avatarHugeContainer,
              {
                backgroundColor: avatarBg as string,
                borderColor: cardBorder,
                borderWidth: 1,
              },
            ]}
          >
            {/* Base layer: always show person icon as placeholder */}
            <MI
              name="person"
              size={hp("4.5%")}
              lightColor={chevronColor}
              darkColor={chevronColor}
            />

            {/* Avatar image layered on top — fades in over the icon once loaded */}
            {user?.avatarUrl && !avatarImageError && (
              <Image
                source={{ uri: user.avatarUrl }}
                style={styles.avatarImageOverlay}
                cachePolicy="memory-disk"
                onLoadStart={() => setIsAvatarImageLoading(true)}
                onLoad={() => setIsAvatarImageLoading(false)}
                onError={() => {
                  setIsAvatarImageLoading(false);
                  setAvatarImageError(true);
                }}
              />
            )}

            {/* Loading / uploading overlay */}
            {(isUploading ||
              (isAvatarImageLoading &&
                !!user?.avatarUrl &&
                !avatarImageError)) && (
              <View style={styles.avatarUploadOverlay}>
                <ActivityIndicator size="small" color={overlayTextColor} />
              </View>
            )}
          </View>

          {/* Edit badge */}
          <View
            style={[
              styles.avatarBadge,
              { backgroundColor: cardBg, borderColor: cardBorder },
            ]}
          >
            <MI
              name="photo-camera"
              size={hp("1.5%")}
              lightColor={chevronColor}
              darkColor={chevronColor}
            />
          </View>
        </Pressable>
        <View style={styles.profileHeroInfo}>
          <ThemedText style={styles.profileHeroName} numberOfLines={1}>
            {displayName}
          </ThemedText>
          {displayEmail ? (
            <ThemedText
              variant="secondary"
              style={styles.profileHeroEmail}
              numberOfLines={1}
            >
              {displayEmail}
            </ThemedText>
          ) : null}
        </View>
      </View>

      {/* Account */}
      <SectionHeader
        title={t("settings.sections.account")}
        style={styles.firstSectionHeader}
      />
      <ThemedSurface
        style={[
          styles.sectionCard,
          {
            backgroundColor: cardBg,
            borderColor: cardBorder,
            borderRadius: tokens.radius.lg,
          },
        ]}
      >
        {accountRows.map((row, i) => (
          <SettingsRow
            key={row.label}
            {...row}
            isLast={i === accountRows.length - 1}
            borderColor={cardBorder}
          />
        ))}
      </ThemedSurface>

      {/* Preferences */}
      <SectionHeader title={t("settings.sections.preferences")} />
      <ThemedSurface
        style={[
          styles.sectionCard,
          {
            backgroundColor: cardBg,
            borderColor: cardBorder,
            borderRadius: tokens.radius.lg,
          },
        ]}
      >
        <SettingsRow
          icon={
            <Ion
              name="moon"
              size={hp("2.75%")}
              lightColor="#6366F1"
              darkColor="#6366F1"
            />
          }
          label={t("settings.rows.appearance")}
          borderColor={cardBorder}
          onPress={() => setShowAppearancePicker(true)}
          accessibilityHint={t("settings.accessibilityHints.appearanceRow")}
          testID="settings-appearance-row"
          rightElement={
            <View style={styles.rowRightContent}>
              <ThemedText variant="secondary" style={styles.valueText}>
                {getThemeDisplayLabel(themePreference)}
              </ThemedText>
              {chevron}
            </View>
          }
        />
        <SettingsRow
          icon={
            <MI
              name="language"
              size={hp("2.75%")}
              lightColor="#6366F1"
              darkColor="#6366F1"
            />
          }
          label={t("settings.rows.language")}
          isLast
          onPress={() => setShowLanguagePicker(true)}
          accessibilityHint={t("settings.accessibilityHints.languageRow")}
          testID="settings-language-row"
          rightElement={
            <View style={styles.rowRightContent}>
              <ThemedText variant="secondary" style={styles.valueText}>
                {isAutoLocale
                  ? t("settings.languagePicker.auto")
                  : locale === "bg"
                  ? t("settings.languagePicker.bulgarian")
                  : t("settings.languagePicker.english")}
              </ThemedText>
              {chevron}
            </View>
          }
        />
      </ThemedSurface>

      {/* Regions & Borders */}
      <SectionHeader title={t("settings.sections.regionsBorders")} />
      <ThemedSurface
        style={[
          styles.sectionCard,
          {
            backgroundColor: cardBg,
            borderColor: cardBorder,
            borderRadius: tokens.radius.lg,
          },
        ]}
      >
        {regionRows.map((row, i) => (
          <SettingsRow
            key={row.label}
            {...row}
            isLast={i === regionRows.length - 1}
            borderColor={cardBorder}
          />
        ))}
      </ThemedSurface>

      {/* Support & Legal */}
      <SectionHeader title={t("settings.sections.supportLegal")} />
      <ThemedSurface
        style={[
          styles.sectionCard,
          {
            backgroundColor: cardBg,
            borderColor: cardBorder,
            borderRadius: tokens.radius.lg,
          },
        ]}
      >
        {supportRows.map((row, i) => (
          <SettingsRow
            key={row.label}
            {...row}
            isLast={i === supportRows.length - 1}
            borderColor={cardBorder}
          />
        ))}
      </ThemedSurface>

      {/* Log Out */}
      <ThemedButton
        variant="unstyled"
        style={[
          styles.logoutButton,
          {
            backgroundColor: destructiveSubtle,
            borderColor: destructiveBorder,
            borderWidth: 1,
          },
        ]}
        onPress={() => setShowSignOutAlert(true)}
        disabled={isSigningOut}
        accessibilityLabel={t("settings.accessibility.logOut")}
        accessibilityHint={t("settings.accessibilityHints.logoutButton")}
        testID="settings-logout-button"
      >
        <ThemedText style={styles.logoutText}>
          {t("settings.buttons.logOut")}
        </ThemedText>
      </ThemedButton>

      {/* ---- Modals ---- */}

      <ThemedAlert
        visible={showSignOutAlert}
        title={t("settings.alerts.signOut.title")}
        message={t("settings.alerts.signOut.message")}
        buttons={[
          { text: t("common.cancel"), style: "cancel" },
          {
            text: t("settings.alerts.signOut.confirm"),
            style: "destructive",
            onPress: handleSignOutConfirm,
          },
        ]}
        onDismiss={() => setShowSignOutAlert(false)}
      />

      <ThemedAlert
        visible={showDeleteAccountAlert}
        title={t("settings.alerts.deleteAccount.title")}
        message={t("settings.alerts.deleteAccount.message")}
        buttons={[
          { text: t("common.cancel"), style: "cancel" },
          {
            text: t("settings.alerts.deleteAccount.confirm"),
            style: "destructive",
            onPress: handleDeleteAccount,
          },
        ]}
        onDismiss={() => setShowDeleteAccountAlert(false)}
      />

      <ThemedPickerModal
        visible={showAppearancePicker}
        title={t("settings.modals.appearance.title")}
        options={[
          {
            label: t("settings.theme.system"),
            value: "system" as ThemePreference,
          },
          {
            label: t("settings.theme.light"),
            value: "light" as ThemePreference,
          },
          { label: t("settings.theme.dark"), value: "dark" as ThemePreference },
        ]}
        selectedValue={themePreference}
        onSelect={handleThemeSelect}
        onDismiss={() => setShowAppearancePicker(false)}
      />

      <ThemedPickerModal<LanguageOption>
        visible={showLanguagePicker}
        title={t("settings.languagePicker.title")}
        options={[
          { label: t("settings.languagePicker.auto"), value: "auto" },
          { label: t("settings.languagePicker.english"), value: "en" },
          { label: t("settings.languagePicker.bulgarian"), value: "bg" },
        ]}
        selectedValue={isAutoLocale ? "auto" : locale}
        onSelect={handleLanguageSelect}
        onDismiss={() => setShowLanguagePicker(false)}
      />

      <ThemedInputModal
        visible={showNameModal}
        title={t("settings.modals.changeName.title")}
        subtitle={t("settings.modals.changeName.subtitle")}
        initialValue=""
        placeholder={user?.name || t("settings.placeholders.yourName")}
        onSave={handleNameChange}
        onDismiss={() => setShowNameModal(false)}
      />

      <ChangePasswordModal
        visible={showChangePasswordModal}
        onSave={handleChangePassword}
        onDismiss={() => setShowChangePasswordModal(false)}
      />

      <LinkAccountModal
        visible={showLinkAccountModal}
        onSave={onLinkAccountSave}
        onDismiss={() => setShowLinkAccountModal(false)}
      />

      <AvatarActionSheet
        visible={showAvatarMenu}
        hasAvatar={hasAvatar}
        isUploading={isUploading}
        onChoosePhoto={handlePickAvatar}
        onRemovePhoto={handleRemoveAvatar}
        onDismiss={() => setShowAvatarMenu(false)}
      />
    </ThemedScrollView>
  );
};

export default Settings;
