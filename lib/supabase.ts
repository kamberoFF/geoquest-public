import { Database } from "@/database.types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// Singleton instance
let supabaseClient: SupabaseClient<Database> | null = null;

function getSupabaseClient(): SupabaseClient<Database> {
  if (!supabaseClient) {
    if (!supabaseUrl) {
      throw new Error(
        "EXPO_PUBLIC_SUPABASE_URL is not defined in the environment variables",
      );
    }

    if (!supabaseAnonKey) {
      throw new Error(
        "EXPO_PUBLIC_SUPABASE_KEY is not defined in the environment variables",
      );
    }

    supabaseClient = createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        flowType: "pkce",
      },
    });
  }

  return supabaseClient;
}

// Export the getter function as the default way to access the client
export { getSupabaseClient, supabaseClient };
