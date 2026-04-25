// ============================================================================
// Avatar Service — Supabase Storage operations for user profile pictures
// ============================================================================

import { getSupabaseClient } from "@/lib/supabase";
import {
  SUPABASE_TIMEOUT_MS,
  UPLOAD_TIMEOUT_MS,
  withTimeout,
} from "@/utils/errors";
import { createLogger } from "@/utils/logger";

const AVATARS_BUCKET = "avatars";
const AVATAR_SIGNED_URL_EXPIRY = 3600; // 1 hour
const AVATAR_STORAGE_FILENAME = "avatar";
// ~15 MB decoded; base64 overhead is ~33%, so this limits raw input to ~20 MB
const MAX_AVATAR_BASE64_SIZE = 20 * 1024 * 1024;
const logger = createLogger("Avatar");

/**
 * Uploads a user avatar to Supabase Storage from base64 data.
 * Uses a fixed object path so repeated uploads replace the same storage file.
 * @returns The storage path (e.g. "userId/avatar").
 */
export async function uploadAvatar(
  userId: string,
  base64Data: string,
  fileExtension: string,
): Promise<string> {
  const supabase = getSupabaseClient();
  const ext = fileExtension.toLowerCase().replace(".", "") || "jpg";
  const storagePath = `${userId}/${AVATAR_STORAGE_FILENAME}`;

  const mimeType =
    ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";

  logger.log(
    `Uploading avatar for user ${userId} (${mimeType}, ${(
      (base64Data.length * 0.75) /
      1024
    ).toFixed(1)}KB)...`,
  );

  if (base64Data.length > MAX_AVATAR_BASE64_SIZE) {
    throw new Error(
      `Avatar file is too large (max ~15 MB). Please choose a smaller image.`,
      { cause: "file_too_large" },
    );
  }

  // Decode base64 → Uint8Array for Supabase upload
  const binaryString = atob(base64Data);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  const { error } = await withTimeout(
    supabase.storage.from(AVATARS_BUCKET).upload(storagePath, bytes, {
      contentType: mimeType,
      upsert: true,
    }),
    UPLOAD_TIMEOUT_MS,
    `Upload avatar for user ${userId}`,
  );

  if (error) {
    logger.error(`Upload failed for ${storagePath}:`, error.message);
    throw error;
  }

  logger.log(`Upload complete: ${storagePath}`);
  return storagePath;
}

/**
 * Creates a signed URL for an avatar storage path.
 * @throws if the signed URL cannot be generated.
 */
export async function getAvatarSignedUrl(
  storagePath: string,
): Promise<string> {
  logger.log(`Resolving signed URL for: ${storagePath}`);
  const supabase = getSupabaseClient();

  const { data, error } = await withTimeout(
    supabase.storage
      .from(AVATARS_BUCKET)
      .createSignedUrl(storagePath, AVATAR_SIGNED_URL_EXPIRY),
    SUPABASE_TIMEOUT_MS,
    `Create avatar signed URL ${storagePath}`,
  );

  if (error) {
    logger.error(`Signed URL failed for ${storagePath}:`, error.message);
    throw error;
  }

  logger.log(`Signed URL resolved (expires in ${AVATAR_SIGNED_URL_EXPIRY}s)`);
  return data.signedUrl;
}

/**
 * Deletes an avatar file from Supabase Storage.
 */
export async function deleteAvatar(storagePath: string): Promise<void> {
  logger.log(`Deleting storage file: ${storagePath}`);
  const supabase = getSupabaseClient();

  const { error } = await withTimeout(
    supabase.storage.from(AVATARS_BUCKET).remove([storagePath]),
    SUPABASE_TIMEOUT_MS,
    `Delete avatar ${storagePath}`,
  );

  if (error) {
    logger.error(`Delete failed for ${storagePath}:`, error.message);
    throw error;
  }

  logger.log(`Deleted: ${storagePath}`);
}
