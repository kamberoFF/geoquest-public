import { clearStoredLocalePreference } from "@/lib/locale-preference";
import { clearStoredRegionPreferences } from "@/lib/region-preferences";
import { getSupabaseClient } from "@/lib/supabase";
import { clearStoredThemePreference } from "@/lib/theme-preference";
import * as AuthService from "@/services/auth-service";
import * as AvatarService from "@/services/avatar-service";
import { ProfileUpdate, User } from "@/types/Auth";
import { createLogger } from "@/utils/logger";
import { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";

/**
 * Authentication context type providing user state and authentication methods.
 * Handles sign-in, sign-up, OAuth, guest access, password resets, and account conversion.
 */
interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  signUp: (email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithFacebook: () => Promise<void>;
  continueAsGuest: () => Promise<void>;
  convertAnonymousToPermanent: (
    email: string,
    password: string,
  ) => Promise<void>;
  updateUserProfile: (updates: ProfileUpdate) => Promise<void>;
  refreshAvatarUrl: () => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  sendPasswordResetEmail: (email: string) => Promise<void>;
  resendVerificationEmail: (email: string) => Promise<void>;
  exchangeToken(token: string, type: "signup" | "email_change"): Promise<void>;
  confirmPasswordReset: (token: string, type: "recovery") => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Ref
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  // State
  const [user, setUser] = useState<User | null>(null);
  const [, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Use a ref so the auth callback always sees the latest value
  // without needing to re-subscribe on every render.
  const isLoadingRef = useRef(true);
  const logger = createLogger("Auth");

  /**
   * Build a minimal User object from Session JWT data.
   * Used as fallback when the profiles table query fails
   * (e.g. RLS timing issue on TOKEN_REFRESHED).
   */
  const userFromSession = useCallback((s: Session): User => {
    return {
      id: s.user.id,
      email: s.user.email ?? null,
      name: s.user.email?.split("@")[0] ?? "Anon",
      avatar: null,
      avatarUrl: null,
      // Prefer the authoritative JWT claim; default to false (not anonymous)
      // rather than inferring from email, which can be null for registered users
      // in edge cases (data inconsistency in profiles table).
      isAnonymous: s.user.is_anonymous ?? false,
    };
  }, []);

  useEffect(() => {
    logger.log("Setting up auth context...");
    let mounted = true;
    let initialSessionFired = false;
    // Prevents overlapping loadProfile calls from clobbering each other.
    let eventSeq = 0;

    /** Resolve user profile, falling back to session data on failure. */
    async function resolveUser(s: Session): Promise<User> {
      try {
        const profile = await AuthService.loadProfile(s.user.id);
        // Resolve avatar signed URL if the profile has an avatar path
        if (profile.avatar) {
          logger.log(`Resolving avatar URL for path: ${profile.avatar}`);
          try {
            profile.avatarUrl = await AvatarService.getAvatarSignedUrl(
              profile.avatar,
            );
            logger.log("Avatar URL resolved: success");
          } catch (avatarErr) {
            logger.warn("Failed to resolve avatar URL:", avatarErr);
            profile.avatarUrl = null;
          }
        }
        return profile;
      } catch (err) {
        logger.warn("loadProfile failed, falling back to session data:", err);
        return userFromSession(s);
      }
    }

    /** Marks initialisation as complete (idempotent). */
    function clearLoading() {
      if (mounted && isLoadingRef.current) {
        isLoadingRef.current = false;
        setIsLoading(false);
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event: AuthChangeEvent, newSession: Session | null) => {
        logger.log("Auth state changed:", event);

        if (!mounted) return;

        const seq = ++eventSeq;

        if (
          event === "INITIAL_SESSION" ||
          event === "SIGNED_IN" ||
          event === "TOKEN_REFRESHED"
        ) {
          initialSessionFired = true;
        }

        // Defer async work with setTimeout(0) so the Supabase client
        // finishes its internal token swap before we make any REST queries.
        // Without this, TOKEN_REFRESHED fires while the old (expired) JWT
        // is still active internally, causing loadProfile to hang.
        setTimeout(async () => {
          if (!mounted) return;

          try {
            switch (event) {
              case "SIGNED_OUT":
                clearStoredThemePreference().catch((err) =>
                  logger.warn("Failed to clear theme preference:", err),
                );
                clearStoredRegionPreferences().catch((err) =>
                  logger.warn("Failed to clear region preferences:", err),
                );
                clearStoredLocalePreference().catch((err) =>
                  logger.warn("Failed to clear locale preference:", err),
                );
                queryClient.cancelQueries();
                queryClient.clear();
                setUser(null);
                setSession(null);
                break;

              case "SIGNED_IN":
              case "INITIAL_SESSION":
              case "TOKEN_REFRESHED":
              case "USER_UPDATED":
                if (newSession) {
                  logger.log("Session for user:", newSession.user.id);
                  setSession(newSession);
                  const profile = await resolveUser(newSession);
                  if (mounted && seq === eventSeq) {
                    setUser(profile);
                  }
                } else if (event === "INITIAL_SESSION") {
                  logger.log("No initial session — user not authenticated");
                } else {
                  logger.warn(`${event} fired without session data`);
                }
                break;

              default:
                if (newSession) {
                  setSession(newSession);
                  const profile = await resolveUser(newSession);
                  if (mounted && seq === eventSeq) {
                    setUser(profile);
                  }
                }
            }
          } catch (err) {
            logger.error("Unexpected error handling auth event:", err);
          } finally {
            if (
              event === "INITIAL_SESSION" ||
              event === "SIGNED_IN" ||
              event === "TOKEN_REFRESHED" ||
              event === "SIGNED_OUT"
            ) {
              clearLoading();
            }
          }
        }, 0);
      },
    );

    // Fallback: manually check for session if INITIAL_SESSION hasn't fired
    // within a reasonable window. This guards against Supabase client bugs
    // or platforms where the listener never fires on cold start.
    const initializationTimeout = setTimeout(async () => {
      if (!mounted || initialSessionFired) return;

      try {
        logger.log(
          "INITIAL_SESSION timeout — checking for existing session manually...",
        );
        const {
          data: { session: existingSession },
          error,
        } = await supabase.auth.getSession();

        if (error) {
          logger.warn("getSession error:", error.message);
        }

        if (!mounted) return;

        if (existingSession) {
          logger.log("Existing session found via manual check");
          setSession(existingSession);
          const profile = await resolveUser(existingSession);
          if (mounted) {
            setUser(profile);
          }
        } else {
          logger.log("No existing session");
        }
      } catch (err) {
        logger.error("Session initialization failed:", err);
      } finally {
        clearLoading();
      }
    }, 5000);

    return () => {
      logger.log("Cleaning up auth listener");
      mounted = false;
      clearTimeout(initializationTimeout);
      subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Sign up a new user with email and password.
   * @param email - User's email address
   * @param password - User's password
   * @throws Error if sign up fails
   */
  const signUp = useCallback(
    async (email: string, password: string): Promise<void> => {
      await AuthService.signUp(email, password);
    },
    [],
  );

  /**
   * Sign in an existing user with email and password.
   * @param email - User's email address
   * @param password - User's password
   * @throws Error if sign in fails
   */
  const signIn = useCallback(
    async (email: string, password: string): Promise<void> => {
      await AuthService.signIn(email, password);
    },
    [],
  );

  /**
   * Sign in using Google OAuth.
   * @throws Error if Google sign in fails
   */
  const signInWithGoogle = useCallback(async (): Promise<void> => {
    await AuthService.signInWithGoogle();
  }, []);

  /**
   * Sign in using Facebook OAuth.
   * @throws Error if Facebook sign in fails
   */
  const signInWithFacebook = useCallback(async (): Promise<void> => {
    await AuthService.signInWithFacebook();
  }, []);

  /**
   * Continue using the app as an anonymous guest.
   * Guest sessions can later be converted to permanent accounts.
   * @throws Error if guest sign in fails
   */
  const continueAsGuest = useCallback(async (): Promise<void> => {
    await AuthService.continueAsGuest();
  }, []);

  /**
   * Sign out the current user.
   * @throws Error if sign out fails
   */
  const signOut = useCallback(async (): Promise<void> => {
    await AuthService.signOut();
  }, []);

  /**
   * Permanently delete the current user's account and all associated data.
   * Triggers SIGNED_OUT which clears user state and navigates to auth.
   * @throws Error if deletion fails
   */
  const deleteAccount = useCallback(async (): Promise<void> => {
    await AuthService.deleteAccount();
  }, []);

  /**
   * Convert an anonymous guest account to a permanent account.
   * @param email - Email address for the permanent account
   * @param password - Password for the permanent account
   * @throws Error if no user is logged in or conversion fails
   */
  const convertAnonymousToPermanent = useCallback(
    async (email: string, password: string): Promise<void> => {
      if (!user) throw new Error("No user logged in");

      await AuthService.convertAnonymousToPermanent(email, password);

      // Invalidate all user-scoped queries so they refetch with permanent
      // account permissions. Without this, data fetched under anonymous RLS
      // rules stays in the TanStack Query cache after the upgrade.
      await queryClient.invalidateQueries();
    },
    [user, queryClient],
  );

  /**
   * Update the current user's profile information.
   * @param updates - Partial user object with fields to update
   * @throws Error if no user is logged in or update fails
   */
  const updateUserProfile = useCallback(
    async (updates: ProfileUpdate): Promise<void> => {
      if (!user) throw new Error("No user logged in");

      await AuthService.updateUserProfile(user.id, updates);

      // If avatar was updated, resolve the new signed URL
      let avatarUrl: string | null | undefined;
      if ("avatar" in updates) {
        if (updates.avatar) {
          logger.log(
            `Avatar updated, resolving new signed URL for: ${updates.avatar}`,
          );
          try {
            avatarUrl = await AvatarService.getAvatarSignedUrl(updates.avatar);
            logger.log("New avatar URL resolved: success");
          } catch (avatarErr) {
            logger.warn("Failed to resolve new avatar URL:", avatarErr);
            avatarUrl = null;
          }
        } else {
          logger.log("Avatar cleared from profile");
          avatarUrl = null;
        }
      }

      // Optimistically merge updates into local state so UI reflects
      // the change immediately without waiting for an auth event.
      setUser((prev) => {
        if (!prev) return prev;
        const merged = { ...prev, ...updates };
        if (avatarUrl !== undefined) merged.avatarUrl = avatarUrl;
        return merged;
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user],
  );

  /**
   * Re-resolve the current user's avatar signed URL.
   * Useful when the signed URL expires or after an avatar change.
   */
  const refreshAvatarUrl = useCallback(async (): Promise<void> => {
    const avatarPath = user?.avatar;

    if (!avatarPath) {
      setUser((prev) => (prev ? { ...prev, avatarUrl: null } : prev));
      return;
    }

    try {
      const avatarUrl = await AvatarService.getAvatarSignedUrl(avatarPath);

      setUser((prev) => {
        if (!prev || prev.avatar !== avatarPath) {
          return prev;
        }

        return { ...prev, avatarUrl };
      });
    } catch (error) {
      logger.error("Failed to refresh avatar URL:", error);
      setUser((prev) => (prev ? { ...prev, avatarUrl: null } : prev));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.avatar]);

  // Auto-refresh avatar signed URL before it expires.
  // Supabase Storage signed URLs are valid for 1 hour; refresh at 55 minutes.
  useEffect(() => {
    if (!user?.avatar) return;

    const REFRESH_DELAY_MS = 55 * 60 * 1000;
    const timer = setTimeout(() => {
      refreshAvatarUrl().catch((err) => {
        logger.warn("Auto-refresh avatar URL failed:", err);
      });
    }, REFRESH_DELAY_MS);

    return () => clearTimeout(timer);
  }, [user?.avatar, refreshAvatarUrl]);

  /**
   * Update the current user's password.
   * @param password - New password
   * @throws Error if password update fails
   */
  const updatePassword = useCallback(
    async (password: string): Promise<void> => {
      await AuthService.updatePassword(password);
    },
    [],
  );

  /**
   * Send a password reset email to the specified email address.
   * @param email - Email address to send reset link to
   * @throws Error if sending reset email fails
   */
  const sendPasswordResetEmail = useCallback(
    async (email: string): Promise<void> => {
      await AuthService.sendPasswordResetEmail(email);
    },
    [],
  );

  /**
   * Resend the email verification link to the specified email address.
   * @param email - Email address to resend verification to
   * @throws Error if resending verification fails
   */
  const resendVerificationEmail = useCallback(
    async (email: string): Promise<void> => {
      await AuthService.resendVerificationEmail(email);
    },
    [],
  );

  /**
   * Exchange an auth token for a session.
   * Used for sign-up and email change confirmations.
   * @param token - The token to exchange
   * @param type - The type of token exchange (signup or email_change)
   * @throws Error if token exchange fails
   */
  const exchangeToken = useCallback(
    async (token: string, type: "signup" | "email_change"): Promise<void> => {
      await AuthService.exchangeToken(token, type);
    },
    [],
  );

  /**
   * Confirm a password reset token.
   * Verifies the reset token is valid and creates a session for password update.
   * @param token - The password reset token
   * @param type - Must be 'recovery' for password reset
   * @throws Error if token verification fails
   */
  const confirmPasswordReset = useCallback(
    async (token: string, type: "recovery"): Promise<void> => {
      await AuthService.confirmPasswordReset(token, type);
    },
    [],
  );

  const value: AuthContextType = {
    user,
    isLoading,
    signIn,
    signUp,
    signInWithGoogle,
    signInWithFacebook,
    continueAsGuest,
    signOut,
    updateUserProfile,
    refreshAvatarUrl,
    convertAnonymousToPermanent,
    updatePassword,
    sendPasswordResetEmail,
    resendVerificationEmail,
    exchangeToken,
    confirmPasswordReset,
    deleteAccount,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to access the authentication context.
 * Must be used within an AuthProvider.
 * @throws Error if used outside of AuthProvider
 * @returns AuthContextType containing user state and auth methods
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
