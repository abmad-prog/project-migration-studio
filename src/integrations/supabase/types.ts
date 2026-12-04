export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      ads: {
        Row: {
          category_id: string
          commune: string
          condition: Database["public"]["Enums"]["ad_condition"]
          created_at: string
          delivery_options: string[]
          description: string
          id: string
          images: string[]
          is_featured: boolean
          legacy_id: string | null
          negotiable: boolean
          payment_options: string[]
          phone: string | null
          price: number
          status: Database["public"]["Enums"]["ad_status"]
          title: string
          updated_at: string
          user_id: string
          views: number
          whatsapp: string | null
          wilaya: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          commune?: string
          condition?: Database["public"]["Enums"]["ad_condition"]
          created_at?: string
          delivery_options?: string[]
          description: string
          id?: string
          images?: string[]
          is_featured?: boolean
          legacy_id?: string | null
          negotiable?: boolean
          payment_options?: string[]
          phone?: string | null
          price?: number
          status?: Database["public"]["Enums"]["ad_status"]
          title: string
          updated_at?: string
          user_id: string
          views?: number
          whatsapp?: string | null
          wilaya: string
        }
        Update: {
          category_id?: string
          commune?: string
          condition?: Database["public"]["Enums"]["ad_condition"]
          created_at?: string
          delivery_options?: string[]
          description?: string
          id?: string
          images?: string[]
          is_featured?: boolean
          legacy_id?: string | null
          negotiable?: boolean
          payment_options?: string[]
          phone?: string | null
          price?: number
          status?: Database["public"]["Enums"]["ad_status"]
          title?: string
          updated_at?: string
          user_id?: string
          views?: number
          whatsapp?: string | null
          wilaya?: string
        }
        Relationships: [
          {
            foreignKeyName: "ads_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ads_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ads_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string
          icon: string
          id: string
          name: string
          name_ar: string
          name_fr: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          icon?: string
          id?: string
          name: string
          name_ar: string
          name_fr: string
          slug: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          icon?: string
          id?: string
          name?: string
          name_ar?: string
          name_fr?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
        }
        Relationships: []
      }
      conversation_participants: {
        Row: {
          conversation_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          user_id: string
        }
        Update: {
          conversation_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_participants_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          ad_id: string | null
          created_at: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ad_id?: string | null
          created_at?: string
          id?: string
          updated_at?: string
        }
        Update: {
          ad_id?: string | null
          created_at?: string
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_ad_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "ads"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_companies: {
        Row: {
          base_fee_dzd: number
          created_at: string
          estimated_days: string
          id: string
          is_active: boolean
          name: string
          name_ar: string
          name_fr: string
          phone: string | null
          slug: string
          sort_order: number
          supports_cod: boolean
          supports_home_delivery: boolean
          supports_stop_desk: boolean
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          base_fee_dzd?: number
          created_at?: string
          estimated_days?: string
          id?: string
          is_active?: boolean
          name: string
          name_ar: string
          name_fr: string
          phone?: string | null
          slug: string
          sort_order?: number
          supports_cod?: boolean
          supports_home_delivery?: boolean
          supports_stop_desk?: boolean
          updated_at?: string
          website?: string | null
        }
        Update: {
          base_fee_dzd?: number
          created_at?: string
          estimated_days?: string
          id?: string
          is_active?: boolean
          name?: string
          name_ar?: string
          name_fr?: string
          phone?: string | null
          slug?: string
          sort_order?: number
          supports_cod?: boolean
          supports_home_delivery?: boolean
          supports_stop_desk?: boolean
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      favorites: {
        Row: {
          ad_id: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ad_id: string
          created_at?: string
          user_id: string
        }
        Update: {
          ad_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_ad_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "ads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      legacy_user_imports: {
        Row: {
          avatar: string | null
          bio: string | null
          claimed_at: string | null
          claimed_by_auth_id: string | null
          commune: string | null
          cover_image: string | null
          created_at: string
          email: string
          id: string
          legacy_id: string
          name: string
          phone: string | null
          role: Database["public"]["Enums"]["app_role"]
          status: Database["public"]["Enums"]["user_status"]
          wilaya: string | null
        }
        ComputedFields: never
        Insert: {
          avatar?: string | null
          bio?: string | null
          claimed_at?: string | null
          claimed_by_auth_id?: string | null
          commune?: string | null
          cover_image?: string | null
          created_at?: string
          email: string
          id?: string
          legacy_id: string
          name: string
          phone?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          status?: Database["public"]["Enums"]["user_status"]
          wilaya?: string | null
        }
        Update: {
          avatar?: string | null
          bio?: string | null
          claimed_at?: string | null
          claimed_by_auth_id?: string | null
          commune?: string | null
          cover_image?: string | null
          created_at?: string
          email?: string
          id?: string
          legacy_id?: string
          name?: string
          phone?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          status?: Database["public"]["Enums"]["user_status"]
          wilaya?: string | null
        }
        Relationships: []
      }
      messages: {
        Row: {
          content: string | null
          conversation_id: string
          created_at: string
          id: string
          is_read: boolean
          media_type: Database["public"]["Enums"]["media_type"] | null
          media_url: string | null
          recipient_id: string | null
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          conversation_id: string
          created_at?: string
          id?: string
          is_read?: boolean
          media_type?: Database["public"]["Enums"]["media_type"] | null
          media_url?: string | null
          recipient_id?: string | null
          sender_id: string
        }
        Update: {
          content?: string | null
          conversation_id?: string
          created_at?: string
          id?: string
          is_read?: boolean
          media_type?: Database["public"]["Enums"]["media_type"] | null
          media_url?: string | null
          recipient_id?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "public_seller_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "public_seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          is_read: boolean
          metadata: Json | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          is_read?: boolean
          metadata?: Json | null
          title: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          is_read?: boolean
          metadata?: Json | null
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          announcement_banner: string | null
          id: number
          maintenance_mode: boolean
          max_images_per_ad: number
          require_ad_approval: boolean
          site_name: string
          support_email: string | null
          support_phone: string | null
          support_whatsapp: string | null
          tagline_ar: string
          tagline_en: string
          tagline_fr: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          announcement_banner?: string | null
          id?: number
          maintenance_mode?: boolean
          max_images_per_ad?: number
          require_ad_approval?: boolean
          site_name?: string
          support_email?: string | null
          support_phone?: string | null
          support_whatsapp?: string | null
          tagline_ar?: string
          tagline_en?: string
          tagline_fr?: string
          updated_at?: string
        }
        Update: {
          announcement_banner?: string | null
          id?: number
          maintenance_mode?: boolean
          max_images_per_ad?: number
          require_ad_approval?: boolean
          site_name?: string
          support_email?: string | null
          support_phone?: string | null
          support_whatsapp?: string | null
          tagline_ar?: string
          tagline_en?: string
          tagline_fr?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar: string | null
          bio: string | null
          commune: string | null
          cover_image: string | null
          created_at: string
          email: string
          id: string
          is_verified: boolean
          legacy_user_id: string | null
          name: string
          phone: string | null
          status: Database["public"]["Enums"]["user_status"]
          updated_at: string
          whatsapp: string | null
          wilaya: string | null
        }
        ComputedFields: never
        Insert: {
          avatar?: string | null
          bio?: string | null
          commune?: string | null
          cover_image?: string | null
          created_at?: string
          email: string
          id: string
          is_verified?: boolean
          legacy_user_id?: string | null
          name: string
          phone?: string | null
          status?: Database["public"]["Enums"]["user_status"]
          updated_at?: string
          whatsapp?: string | null
          wilaya?: string | null
        }
        Update: {
          avatar?: string | null
          bio?: string | null
          commune?: string | null
          cover_image?: string | null
          created_at?: string
          email?: string
          id?: string
          is_verified?: boolean
          legacy_user_id?: string | null
          name?: string
          phone?: string | null
          status?: Database["public"]["Enums"]["user_status"]
          updated_at?: string
          whatsapp?: string | null
          wilaya?: string | null
        }
        Relationships: []
      }
      reports: {
        Row: {
          ad_id: string | null
          created_at: string
          description: string | null
          id: string
          priority: Database["public"]["Enums"]["report_priority"]
          reason: Database["public"]["Enums"]["report_reason"]
          reported_by_id: string
          status: Database["public"]["Enums"]["report_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ad_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          priority?: Database["public"]["Enums"]["report_priority"]
          reason: Database["public"]["Enums"]["report_reason"]
          reported_by_id: string
          status?: Database["public"]["Enums"]["report_status"]
          updated_at?: string
        }
        Update: {
          ad_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          priority?: Database["public"]["Enums"]["report_priority"]
          reason?: Database["public"]["Enums"]["report_reason"]
          reported_by_id?: string
          status?: Database["public"]["Enums"]["report_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_ad_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "ads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reported_by_id_fkey"
            columns: ["reported_by_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reported_by_id_fkey"
            columns: ["reported_by_id"]
            isOneToOne: false
            referencedRelation: "public_seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_searches: {
        Row: {
          category_slug: string | null
          commune: string | null
          condition: string | null
          created_at: string
          id: string
          max_price: number | null
          min_price: number | null
          name: string
          query: string | null
          user_id: string
          wilaya: string | null
        }
        ComputedFields: never
        Insert: {
          category_slug?: string | null
          commune?: string | null
          condition?: string | null
          created_at?: string
          id?: string
          max_price?: number | null
          min_price?: number | null
          name: string
          query?: string | null
          user_id: string
          wilaya?: string | null
        }
        Update: {
          category_slug?: string | null
          commune?: string | null
          condition?: string | null
          created_at?: string
          id?: string
          max_price?: number | null
          min_price?: number | null
          name?: string
          query?: string | null
          user_id?: string
          wilaya?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "saved_searches_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_searches_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_seller_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      public_seller_profiles: {
        Row: {
          avatar: string | null
          bio: string | null
          commune: string | null
          cover_image: string | null
          created_at: string | null
          id: string | null
          is_verified: boolean | null
          name: string | null
          wilaya: string | null
        }
        ComputedFields: never
        Insert: {
          avatar?: string | null
          bio?: string | null
          commune?: string | null
          cover_image?: string | null
          created_at?: string | null
          id?: string | null
          is_verified?: boolean | null
          name?: string | null
          wilaya?: string | null
        }
        Update: {
          avatar?: string | null
          bio?: string | null
          commune?: string | null
          cover_image?: string | null
          created_at?: string | null
          id?: string | null
          is_verified?: boolean | null
          name?: string | null
          wilaya?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_ad_views: { Args: { _ad_id: string }; Returns: undefined }
      is_active_user: { Args: { _user_id: string }; Returns: boolean }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      is_conversation_participant: {
        Args: { _conversation_id: string; _user_id: string }
        Returns: boolean
      }
      is_super_admin: { Args: { _user_id: string }; Returns: boolean }
      start_or_get_conversation: {
        Args: { _ad_id?: string; _other_user_id: string }
        Returns: string
      }
    }
    Enums: {
      ad_condition: "NEW" | "USED" | "REFURBISHED"
      ad_status: "ACTIVE" | "SOLD" | "DEACTIVATED" | "PENDING"
      app_role: "user" | "admin" | "super_admin"
      media_type: "IMAGE" | "VIDEO" | "AUDIO" | "VOICE_NOTE"
      notification_type:
        | "MESSAGE"
        | "FAVORITE"
        | "LISTING_UPDATE"
        | "ADMIN_ANNOUNCEMENT"
      report_priority: "LOW" | "MEDIUM" | "HIGH"
      report_reason:
        | "SPAM"
        | "FRAUD"
        | "INAPPROPRIATE"
        | "FAKE_LISTING"
        | "HARASSMENT"
        | "OTHER"
      report_status: "PENDING" | "UNDER_REVIEW" | "RESOLVED" | "DISMISSED"
      user_status: "ACTIVE" | "BANNED" | "PENDING"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      ad_condition: ["NEW", "USED", "REFURBISHED"],
      ad_status: ["ACTIVE", "SOLD", "DEACTIVATED", "PENDING"],
      app_role: ["user", "admin", "super_admin"],
      media_type: ["IMAGE", "VIDEO", "AUDIO", "VOICE_NOTE"],
      notification_type: [
        "MESSAGE",
        "FAVORITE",
        "LISTING_UPDATE",
        "ADMIN_ANNOUNCEMENT",
      ],
      report_priority: ["LOW", "MEDIUM", "HIGH"],
      report_reason: [
        "SPAM",
        "FRAUD",
        "INAPPROPRIATE",
        "FAKE_LISTING",
        "HARASSMENT",
        "OTHER",
      ],
      report_status: ["PENDING", "UNDER_REVIEW", "RESOLVED", "DISMISSED"],
      user_status: ["ACTIVE", "BANNED", "PENDING"],
    },
  },
} as const
