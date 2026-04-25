import { useAuth } from "@/context/AuthContext";
import * as AvatarService from "@/services/avatar-service";
import { createLogger } from "@/utils/logger";
import * as ImagePicker from "expo-image-picker";
import { useCallback, useRef, useState } from "react";

const logger = createLogger("Avatar");

/**
 * Hook encapsulating avatar pick, upload, and remove logic.
 * Returns handlers + loading state for use in the settings screen.
 */
export function useAvatarUpload() {
  const { user, updateUserProfile } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const inFlightRef = useRef(false);

  const beginAvatarAction = useCallback((): boolean => {
    if (inFlightRef.current) {
      logger.log("Ignoring duplicate avatar action while busy");
      return false;
    }

    inFlightRef.current = true;
    setIsUploading(true);
    return true;
  }, []);

  const endAvatarAction = useCallback(() => {
    inFlightRef.current = false;
    setIsUploading(false);
  }, []);

  /**
   * Launch the image picker with square crop, upload to storage,
   * and update the user's profile avatar field.
   */
  const pickAndUploadAvatar = useCallback(async (): Promise<boolean> => {
    if (!user || !beginAvatarAction()) return false;

    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        throw new Error(
          "Photo library permission is required to choose a profile picture.",
        );
      }

      logger.log("Opening image picker");
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });

      if (result.canceled || !result.assets[0]?.base64) {
        logger.log("Picker cancelled or no base64 data");
        return false;
      }

      const asset = result.assets[0];
      const base64 = asset.base64;

      if (!base64) {
        logger.log("Selected asset is missing base64 data");
        return false;
      }

      const ext = asset.uri.split(".").pop() || "jpg";
      const previousAvatarPath = user.avatar;
      let storagePath: string | null = null;

      logger.log(
        `Image selected: ${asset.width}x${asset.height}, ext=${ext}, size≈${(
          (base64.length * 0.75) /
          1024
        ).toFixed(0)}KB`,
      );

      storagePath = await AvatarService.uploadAvatar(user.id, base64, ext);

      logger.log(`Updating profile with path: ${storagePath}`);
      try {
        await updateUserProfile({ avatar: storagePath });
      } catch (error) {
        if (storagePath !== previousAvatarPath) {
          try {
            await AvatarService.deleteAvatar(storagePath);
          } catch (cleanupError) {
            logger.warn(
              "Failed to clean up uploaded avatar after profile update error",
              cleanupError,
            );
          }
        }

        throw error;
      }

      if (previousAvatarPath && previousAvatarPath !== storagePath) {
        try {
          await AvatarService.deleteAvatar(previousAvatarPath);
        } catch (cleanupError) {
          logger.warn(
            "Failed to delete previous avatar after replacement",
            cleanupError,
          );
        }
      }

      logger.log("Profile updated successfully");
      return true;
    } finally {
      endAvatarAction();
    }
  }, [beginAvatarAction, endAvatarAction, updateUserProfile, user]);

  /**
   * Delete the current avatar from storage and clear the profile field.
   */
  const removeAvatar = useCallback(async (): Promise<boolean> => {
    if (!user?.avatar || !beginAvatarAction()) return false;

    logger.log(`Removing avatar for user ${user.id}`);
    try {
      // Best-effort storage delete — don't block profile update if it fails
      try {
        await AvatarService.deleteAvatar(user.avatar);
      } catch (err) {
        logger.warn("Storage delete failed (non-blocking)", err);
      }

      await updateUserProfile({ avatar: null });
      logger.log("Avatar removed from profile");
      return true;
    } finally {
      endAvatarAction();
    }
  }, [beginAvatarAction, endAvatarAction, updateUserProfile, user]);

  return {
    pickAndUploadAvatar,
    removeAvatar,
    isUploading,
    hasAvatar: !!user?.avatar,
  } as const;
}
