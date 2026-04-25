export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5";
  };
  public: {
    Tables: {
      countries: {
        Row: {
          city: string | null;
          city_id: string | null;
          continent: string;
          created_at: string;
          disputed_territory_id: string | null;
          id: string;
          is_manual: boolean;
          iso_a2: string;
          iso_a3: string;
          lat: number | null;
          lng: number | null;
          name: string;
          type: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          city?: string | null;
          city_id?: string | null;
          continent: string;
          created_at?: string;
          disputed_territory_id?: string | null;
          id?: string;
          is_manual: boolean;
          iso_a2: string;
          iso_a3: string;
          lat?: number | null;
          lng?: number | null;
          name: string;
          type: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          city?: string | null;
          city_id?: string | null;
          continent?: string;
          created_at?: string;
          disputed_territory_id?: string | null;
          id?: string;
          is_manual?: boolean;
          iso_a2?: string;
          iso_a3?: string;
          lat?: number | null;
          lng?: number | null;
          name?: string;
          type?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "countries_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          avatar: string | null;
          created_at: string;
          email: string | null;
          id: string;
          name: string | null;
          updated_at: string;
        };
        Insert: {
          avatar?: string | null;
          created_at?: string;
          email?: string | null;
          id: string;
          name?: string | null;
          updated_at?: string;
        };
        Update: {
          avatar?: string | null;
          created_at?: string;
          email?: string | null;
          id?: string;
          name?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      trip_images: {
        Row: {
          created_at: string;
          id: string;
          position: number;
          trip_id: string;
          url: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          position?: number;
          trip_id: string;
          url: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          position?: number;
          trip_id?: string;
          url?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "trip_images_trip_id_fkey";
            columns: ["trip_id"];
            isOneToOne: false;
            referencedRelation: "trips";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "trip_images_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      trips: {
        Row: {
          country_id: string;
          created_at: string;
          end_date: string;
          id: string;
          note: string | null;
          start_date: string;
          transport: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          country_id: string;
          created_at?: string;
          end_date: string;
          id?: string;
          note?: string | null;
          start_date: string;
          transport: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          country_id?: string;
          created_at?: string;
          end_date?: string;
          id?: string;
          note?: string | null;
          start_date?: string;
          transport?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "trips_country_id_fkey";
            columns: ["country_id"];
            isOneToOne: false;
            referencedRelation: "countries";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "trips_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      v_unique_places: {
        Row: {
          city: string | null;
          city_id: string | null;
          continent: string | null;
          created_at: string | null;
          disputed_territory_id: string | null;
          iso_a2: string | null;
          iso_a3: string | null;
          lat: number | null;
          lng: number | null;
          name: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      delete_user_account: { Args: never; Returns: Json };
      switch_disputed_territory: {
        Args: {
          p_new_iso_a2: string;
          p_new_iso_a3: string;
          p_new_name: string;
          p_territory_id: string;
          p_user_id: string;
        };
        Returns: number;
      };
      switch_uk_mode: {
        Args: { p_new_mode: string; p_user_id: string };
        Returns: number;
      };
      upsert_trip_with_country:
        | {
            Args: {
              city: string;
              code: string;
              continent: string;
              end_date: string;
              lat: number;
              lon: number;
              name: string;
              note: string;
              start_date: string;
              transport: string;
              trip_id?: string;
              type: string;
              user_id: string;
            };
            Returns: {
              country_id: string;
              created_at: string;
              end_date: string;
              id: string;
              note: string | null;
              start_date: string;
              transport: string;
              updated_at: string;
              user_id: string;
            };
            SetofOptions: {
              from: "*";
              to: "trips";
              isOneToOne: true;
              isSetofReturn: false;
            };
          }
        | {
            Args: {
              city?: string;
              code: string;
              continent: string;
              end_date: string;
              lat: number;
              lon: number;
              name: string;
              note?: string;
              start_date: string;
              transport: string;
              trip_id?: string;
              type: string;
              user_id: string;
            };
            Returns: {
              country_id: string;
              created_at: string;
              end_date: string;
              id: string;
              note: string | null;
              start_date: string;
              transport: string;
              updated_at: string;
              user_id: string;
            };
            SetofOptions: {
              from: "*";
              to: "trips";
              isOneToOne: true;
              isSetofReturn: false;
            };
          }
        | {
            Args: {
              city?: string;
              code: string;
              continent: string;
              end_date: string;
              lat?: number;
              lon?: number;
              name: string;
              note?: string;
              start_date: string;
              transport: string;
              trip_id?: string;
              type: string;
              user_id: string;
            };
            Returns: {
              country_id: string;
              created_at: string;
              end_date: string;
              id: string;
              note: string | null;
              start_date: string;
              transport: string;
              updated_at: string;
              user_id: string;
            };
            SetofOptions: {
              from: "*";
              to: "trips";
              isOneToOne: true;
              isSetofReturn: false;
            };
          };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
      DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] &
      DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R;
    }
    ? R
    : never
  : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I;
    }
    ? I
    : never
  : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U;
    }
    ? U
    : never
  : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;

// QOL table aliases
export type Country = Tables<"countries">;
export type CountryInsert = TablesInsert<"countries">;
export type CountryUpdate = TablesUpdate<"countries">;
export type UniqueCountry = Tables<"v_unique_places">;

export type Trip = Tables<"trips">;
export type TripInsert = Omit<TablesInsert<"trips">, "country_id">;
export type TripUpdate = TablesUpdate<"trips">;

export type FullTrip = Trip & {
  country: Country;
};
export type FullTripInsert = TripInsert & {
  country: CountryInsert;
};
export type FullTripUpdate = TripUpdate & { country: CountryUpdate };

export type Profile = Tables<"profiles">;
export type ProfileInsert = TablesInsert<"profiles">;
export type ProfileUpdate = TablesUpdate<"profiles">;

export type TripImage = Tables<"trip_images">;
export type TripImageInsert = TablesInsert<"trip_images">;
export type TripImageUpdate = TablesUpdate<"trip_images">;
