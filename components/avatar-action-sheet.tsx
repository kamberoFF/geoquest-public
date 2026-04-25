import { IconSymbol as MI } from "@/components/ui/mi-icon.symbol";
import { Fonts } from "@/constants/theme";
import { useThemeColors } from "@/hooks/use-theme-color";
import React from "react";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemedButton } from "./button";
import { ThemedText } from "./themed-text";
import { ThemedView } from "./themed-view";

type AvatarActionSheetProps = {
  visible: boolean;
  hasAvatar: boolean;
  isUploading: boolean;
  onChoosePhoto: () => void;
  onRemovePhoto: () => void;
  onDismiss: () => void;
};

/**
 * Centered modal for avatar operations.
 * Keeps the existing settings actions but presents them in a cleaner surface.
 */
export function AvatarActionSheet({
  visible,
  hasAvatar,
  isUploading,
  onChoosePhoto,
  onRemovePhoto,
  onDismiss,
}: AvatarActionSheetProps) {
  const colors = useThemeColors();
  const { t } = useTranslation();
  const shadowColor = colors.effect.shadow;

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <SafeAreaView
        style={[styles.overlay, { backgroundColor: colors.effect.overlay }]}
      >
        <Pressable
          style={styles.overlayPressable}
          onPress={onDismiss}
          accessible={false}
        >
          <Pressable accessible={false}>
            <ThemedView
              variant="primary"
              style={[
                styles.panelShadow,
                styles.panel,
                {
                  backgroundColor: colors.background.primary,
                  borderColor: colors.border.subtle,
                  shadowColor,
                },
              ]}
            >
              <View
                style={[
                  styles.heroBadge,
                  {
                    backgroundColor: colors.state.accentSubtle,
                    borderColor: colors.state.accentBorder,
                  },
                ]}
              >
                <MI
                  name={hasAvatar ? "image" : "person-outline"}
                  size={hp("3%")}
                  lightColor={colors.tint[500]}
                  darkColor={colors.tint[500]}
                />
              </View>

              <ThemedText style={styles.title}>
                {t("avatarActionSheet.title")}
              </ThemedText>
              <ThemedText
                variant="secondary"
                type="littleText"
                style={styles.subtitle}
              >
                {isUploading
                  ? t("avatarActionSheet.subtitleUploading")
                  : hasAvatar
                  ? t("avatarActionSheet.subtitleHasAvatar")
                  : t("avatarActionSheet.subtitleNoAvatar")}
              </ThemedText>

              <View style={styles.actions}>
                <Pressable
                  onPress={onChoosePhoto}
                  disabled={isUploading}
                  accessibilityRole="button"
                  accessibilityLabel="Choose profile photo from library"
                  accessibilityHint="Opens your photo library so you can select a new profile picture"
                  testID="avatar-action-sheet-choose-photo"
                  style={({ pressed }) => [
                    styles.actionCard,
                    {
                      backgroundColor: pressed
                        ? colors.state.accentMuted
                        : colors.foreground.primary,
                      borderColor: colors.border.subtle,
                      opacity: isUploading ? 0.75 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.actionBadge,
                      { backgroundColor: colors.state.accentSubtle },
                    ]}
                  >
                    <MI
                      name="photo-camera"
                      size={hp("2.25%")}
                      lightColor={colors.tint[500]}
                      darkColor={colors.tint[500]}
                    />
                  </View>
                  <View style={styles.actionTextGroup}>
                    <ThemedText style={styles.actionLabel}>
                      {t("avatarActionSheet.chooseFromLibrary")}
                    </ThemedText>
                    <ThemedText
                      variant="secondary"
                      type="littleText"
                      style={styles.actionHint}
                    >
                      {t("avatarActionSheet.chooseHint")}
                    </ThemedText>
                  </View>
                  <MI
                    name="chevron-right"
                    size={hp("2.25%")}
                    lightColor={colors.text.secondary}
                    darkColor={colors.text.secondary}
                  />
                </Pressable>
              </View>

              {hasAvatar && (
                <Pressable
                  onPress={onRemovePhoto}
                  disabled={isUploading}
                  accessibilityRole="button"
                  accessibilityLabel="Remove profile photo"
                  accessibilityHint="Deletes your current profile picture and restores the default avatar"
                  testID="avatar-action-sheet-remove-photo"
                  style={({ pressed }) => [
                    styles.actionCard,
                    styles.removeCard,
                    {
                      backgroundColor: pressed
                        ? colors.state.destructiveMuted
                        : colors.foreground.primary,
                      borderColor: colors.state.destructiveBorder,
                      opacity: isUploading ? 0.75 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.actionBadge,
                      { backgroundColor: colors.state.destructiveSubtle },
                    ]}
                  >
                    <MI
                      name="delete"
                      size={hp("2.25%")}
                      lightColor={colors.info.destructive}
                      darkColor={colors.info.destructive}
                    />
                  </View>
                  <View style={styles.actionTextGroup}>
                    <ThemedText
                      style={[
                        styles.actionLabel,
                        { color: colors.info.destructive },
                      ]}
                    >
                      {t("avatarActionSheet.removePhoto")}
                    </ThemedText>
                    <ThemedText
                      type="littleText"
                      style={[
                        styles.actionHint,
                        { color: colors.info.destructive },
                      ]}
                    >
                      {t("avatarActionSheet.removeHint")}
                    </ThemedText>
                  </View>
                  <MI
                    name="chevron-right"
                    size={hp("2.25%")}
                    lightColor={colors.info.destructive}
                    darkColor={colors.info.destructive}
                  />
                </Pressable>
              )}

              <ThemedButton
                variant="ghost"
                onPress={onDismiss}
                accessibilityRole="button"
                accessibilityLabel="Cancel profile photo changes"
                accessibilityHint="Closes the profile photo actions dialog"
                testID="avatar-action-sheet-cancel"
                style={styles.cancelButton}
              >
                <ThemedText variant="secondary" style={styles.cancelText}>
                  {t("common.cancel")}
                </ThemedText>
              </ThemedButton>
            </ThemedView>
          </Pressable>
        </Pressable>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  overlayPressable: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: wp("4%"),
  },
  panel: {
    width: "100%",
    maxWidth: 360,
    borderRadius: hp("2.5%"),
    borderWidth: 1,
    paddingHorizontal: wp("4%"),
    paddingTop: hp("2%"),
    paddingBottom: hp("1.5%"),
  },
  heroBadge: {
    width: hp("7%"),
    height: hp("7%"),
    borderRadius: hp("3.5%"),
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: hp("1.5%"),
  },
  title: {
    fontSize: hp("2.5%"),
    fontFamily: Fonts.bold,
    textAlign: "center",
    letterSpacing: 0.2,
    marginBottom: hp("1%"),
  },
  subtitle: {
    textAlign: "center",
    lineHeight: hp("2.25%"),
    marginBottom: hp("2.25%"),
    paddingHorizontal: wp("2%"),
  },
  actions: {
    gap: hp("1.25%"),
  },
  actionCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: hp("1.5%"),
    paddingHorizontal: wp("3.5%"),
    borderRadius: hp("1.75%"),
    borderWidth: 1,
  },
  removeCard: {
    marginTop: hp("1.25%"),
  },
  actionBadge: {
    width: hp("4.5%"),
    height: hp("4.5%"),
    borderRadius: hp("2.25%"),
    alignItems: "center",
    justifyContent: "center",
  },
  actionTextGroup: {
    flex: 1,
    marginLeft: wp("3.25%"),
    marginRight: wp("2%"),
  },
  actionLabel: {
    fontSize: hp("2%"),
    fontFamily: Fonts.semiBold,
    textAlign: "left",
  },
  actionHint: {
    marginTop: hp("0.25%"),
    textAlign: "left",
  },
  cancelButton: {
    width: "auto",
    height: hp("5.5%"),
    marginTop: hp("1.5%"),
    borderRadius: hp("1.5%"),
    paddingVertical: hp("1.25%"),
    alignItems: "center",
  },
  cancelText: {
    fontSize: hp("1.75%"),
    fontFamily: Fonts.semiBold,
  },
  panelShadow: {
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
  },
});
