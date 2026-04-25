import { TRIP_IMAGES_BUCKET } from "@/constants/gallery";
import { getSupabaseClient } from "@/lib/supabase";
import { ProfileUpdate, User } from "@/types/Auth";
import { withTimeout } from "@/utils/errors";
import { createLogger } from "@/utils/logger";
import { sanitizeText } from "@/utils/sanitizer";
import { Session } from "@supabase/supabase-js";

export const AUTH_TIMEOUT_MS = 15000;
const logger = createLogger("Auth");

function normalizeProfileUpdates(updates: ProfileUpdate): ProfileUpdate {
  const normalizedUpdates: ProfileUpdate = { ...updates };

  if (typeof normalizedUpdates.name === "string") {
    const sanitizedName = sanitizeText(normalizedUpdates.name, {
      maxLength: 50,
    });

    if (sanitizedName.length < 2) {
      throw new Error("Name must be at least 2 characters long.");
    }

    normalizedUpdates.name = sanitizedName;
  }

  if (normalizedUpdates.avatar === "") {
    normalizedUpdates.avatar = null;
  }

  return normalizedUpdates;
}

/** Loads user profile from the database
 * @param userId - The ID of the user
 * @param userEmail - The email of the user (optional)
 * @param isAnonymous - Whether the user is anonymous (default: false)
 * @returns The user profile object
 */
export async function loadProfile(userId: string): Promise<User> {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("name, avatar, email")
    .eq("id", userId)
    .single();

  if (error) {
    logger.error("Error loading profile:", error.message);
    throw error;
  }

  return {
    id: userId,
    email: data?.email,
    name: data?.name ?? data?.email?.split("@")[0] ?? "Anon",
    avatar: data?.avatar,
    avatarUrl: null,
    isAnonymous: data?.email ? false : true,
  };
}

/** Handles a new session from authentication
 * @param newSession - The session object from Supabase
 */
export async function handleSession(_newSession: Session) {
  // Intentionally empty — session handling is done via onAuthStateChange.
}

/** Signs in a user with email and password
 * @param email - The user's email
 * @param password - The user's password
 * @returns The user profile object
 */
export async function signIn(email: string, password: string): Promise<void> {
  const supabase = getSupabaseClient();

  const { data, error } = await withTimeout(
    supabase.auth.signInWithPassword({ email, password }),
    AUTH_TIMEOUT_MS,
    "Sign in",
  );

  if (error) {
    logger.error("Sign in error:", error.message);
    throw error;
  }
}

/** Creates a new user account
 * @param email - The new user's email
 * @param password - The new user's password
 */
export async function signUp(email: string, password: string): Promise<void> {
  const supabase = getSupabaseClient();

  const { error } = await withTimeout(
    supabase.auth.signUp({
      email,
      password,
    }),
    AUTH_TIMEOUT_MS,
    "Sign up",
  );

  if (error) {
    logger.error("Sign up error:", error.message);
    throw error;
  }
}

/** Signs in with Google OAuth provider */
export async function signInWithGoogle(): Promise<void> {
  const supabase = getSupabaseClient();

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    // options: {
    //   // redirectTo: AUTH_REDIRECT_TO,
    // },
  });

  if (error) {
    logger.error("Google sign in error:", error.message);
    throw error;
  }
}

/** Signs in with Facebook OAuth provider */
export async function signInWithFacebook(): Promise<void> {
  const supabase = getSupabaseClient();

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "facebook",
    // options: {
    //   // redirectTo: AUTH_REDIRECT_TO,
    // },
  });

  if (error) {
    logger.error("Facebook sign in error:", error.message);
    throw error;
  }
}

/** Signs in anonymously as a guest user */
export async function continueAsGuest(): Promise<void> {
  const supabase = getSupabaseClient();

  const { error } = await withTimeout(
    supabase.auth.signInAnonymously(),
    AUTH_TIMEOUT_MS,
    "Continue as guest",
  );

  if (error) {
    logger.error("Anonymous sign in error:", error.message);
    throw error;
  }
}

/** Signs out the current user */
export async function signOut(): Promise<void> {
  const supabase = getSupabaseClient();

  const { error } = await withTimeout(
    supabase.auth.signOut(),
    AUTH_TIMEOUT_MS,
    "Sign out",
  );

  if (error) {
    logger.error("Sign out error:", error.message);
    throw error;
  }
}

/**
 * Deletes the current user's account and all associated data.
 *
 * Calls the `delete_user_account` RPC which:
 *  1. Collects storage paths before deletion
 *  2. Deletes from auth.users (cascades to profiles, countries, trips, trip_images)
 *  3. Returns image/avatar paths for client-side storage cleanup
 *
 * Storage cleanup is best-effort — failures are logged but don't block deletion.
 * The local session is cleared at the end.
 */
export async function deleteAccount(): Promise<void> {
  const supabase = getSupabaseClient();

  const { data, error } = await withTimeout(
    supabase.rpc("delete_user_account"),
    AUTH_TIMEOUT_MS,
    "Delete account",
  );

  if (error) {
    logger.error("Delete account RPC error:", error.message);
    throw error;
  }

  // Best-effort storage cleanup — orphaned files have no security impact since
  // signed URLs expire and RLS blocks access, but we clean up proactively.
  try {
    const result = data as {
      image_paths: string[] | null;
      avatar_path: string | null;
    } | null;

    const imagePaths = result?.image_paths ?? [];
    const avatarPath = result?.avatar_path;

    if (imagePaths.length > 0) {
      const { error: imagesError } = await supabase.storage
        .from(TRIP_IMAGES_BUCKET)
        .remove(imagePaths);
      if (imagesError) {
        logger.warn("Trip image storage cleanup failed:", imagesError.message);
      } else {
        logger.log(
          `Cleaned up ${imagePaths.length} trip image(s) from storage`,
        );
      }
    }

    if (avatarPath) {
      const { error: avatarError } = await supabase.storage
        .from("avatars")
        .remove([avatarPath]);
      if (avatarError) {
        logger.warn("Avatar storage cleanup failed:", avatarError.message);
      } else {
        logger.log("Cleaned up avatar from storage");
      }
    }
  } catch (storageError) {
    logger.warn(
      "Storage cleanup encountered an unexpected error:",
      storageError,
    );
  }

  // Clear local session — the SIGNED_OUT auth event will update context state.
  await supabase.auth.signOut();
  logger.log("Account deleted successfully");
}

/** Updates a user's profile
 * @param id - The ID of the user
 * @param updates - Partial user object with fields to update
 */
export async function updateUserProfile(
  id: string,
  updates: ProfileUpdate,
): Promise<void> {
  const supabase = getSupabaseClient();
  const normalizedUpdates = normalizeProfileUpdates(updates);

  const { error } = await supabase
    .from("profiles")
    .update(normalizedUpdates)
    .eq("id", id);

  if (error) {
    logger.error("Update profile error:", error.message);
    throw error;
  }
}

/** Converts an anonymous user to a permanent account
 * @param email - The email for the permanent account
 * @param password - The password for the permanent account
 */
export async function convertAnonymousToPermanent(
  email: string,
  password: string,
): Promise<void> {
  const supabase = getSupabaseClient();

  const { error } = await supabase.auth.updateUser({ email, password });

  if (error) {
    logger.error("Convert anonymous error:", error.message);
    throw error;
  }
}

/** Updates the current user's password
 * @param password - The new password
 */
export async function updatePassword(password: string): Promise<void> {
  const supabase = getSupabaseClient();

  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    logger.error("Update password error:", error.message);
    throw error;
  }
}

/** Sends a password reset email to the user
 * @param email - The user's email address
 */
export async function sendPasswordResetEmail(email: string): Promise<void> {
  const supabase = getSupabaseClient();

  const { error } = await withTimeout(
    supabase.auth.resetPasswordForEmail(email),
    AUTH_TIMEOUT_MS,
    "Send password reset email",
  );

  if (error) {
    logger.error("Send password reset email error:", error.message);
    throw error;
  }
}

/** Resends the email verification link
 * @param email - The user's email address
 */
export async function resendVerificationEmail(email: string): Promise<void> {
  const supabase = getSupabaseClient();

  const { error } = await withTimeout(
    supabase.auth.resend({
      type: "signup",
      email,
    }),
    AUTH_TIMEOUT_MS,
    "Resend verification email",
  );

  if (error) {
    logger.error("Resend verification email error:", error.message);
    throw error;
  }
}

/** Exchanges an OTP token-hash for a session.
 * Used for sign-up and email-change confirmations.
 * @param token - The token_hash value from the confirmation link
 * @param type  - The OTP type (signup or email_change)
 */
export async function exchangeToken(
  token: string,
  type: "signup" | "email_change",
): Promise<void> {
  const supabase = getSupabaseClient();

  // Use verifyOtp (hits /verify with token_hash) — stateless, no PKCE
  // code_verifier required. exchangeCodeForSession hits /token?grant_type=pkce
  // and requires a verifier stored from when the flow was initiated, which is
  // frequently missing (app restart, reinstall, email_change from another
  // session). verifyOtp saves the session internally when the server returns one.
  const { error } = await withTimeout(
    supabase.auth.verifyOtp({ token_hash: token, type }),
    AUTH_TIMEOUT_MS,
    "Exchange token",
  );

  if (error) {
    logger.error("Exchange token error:", error.message);
    throw error;
  }
}

/** Confirms a password reset with an OTP token
 * @param token - The OTP token sent to the user's email
 * @param type - The type of OTP (recovery)
 */
export async function confirmPasswordReset(
  token: string,
  type: "recovery",
): Promise<void> {
  const supabase = getSupabaseClient();

  const { data, error } = await withTimeout(
    supabase.auth.verifyOtp({
      type,
      token_hash: token,
    }),
    AUTH_TIMEOUT_MS,
    "Confirm password reset",
  );

  if (error) {
    logger.error("Confirm password reset error:", error.message);
    throw error;
  }
}
