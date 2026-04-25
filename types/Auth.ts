import { Database } from "@/database.types";

// ============================================================================
// TYPES
// ============================================================================

export type ProfileUpdate = Pick<
  Database["public"]["Tables"]["profiles"]["Update"],
  "avatar" | "name"
>;

export interface User {
  id: string;
  email: string | null;
  name: string | null;
  avatar: string | null;
  /** Resolved signed URL for avatar display. Null when no avatar or URL not yet resolved. */
  avatarUrl: string | null;
  isAnonymous: boolean;
}
