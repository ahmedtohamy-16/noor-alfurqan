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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admin_announcements: {
        Row: {
          active: boolean
          body: string
          created_at: string
          id: string
          link: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          body: string
          created_at?: string
          id?: string
          link?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          body?: string
          created_at?: string
          id?: string
          link?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      admin_broadcasts: {
        Row: {
          audience: string
          body: string
          country_code: string | null
          created_at: string
          id: string
          link: string | null
          recipient_count: number
          sender_id: string
          target_user: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          audience: string
          body: string
          country_code?: string | null
          created_at?: string
          id?: string
          link?: string | null
          recipient_count?: number
          sender_id: string
          target_user?: string | null
          title: string
        }
        Update: {
          audience?: string
          body?: string
          country_code?: string | null
          created_at?: string
          id?: string
          link?: string | null
          recipient_count?: number
          sender_id?: string
          target_user?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_broadcasts_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_broadcasts_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          details: NonNullable<Json>
          id: string
          target_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          target_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          target_id?: string | null
        }
        Relationships: []
      }
      broadcast_recipients: {
        Row: {
          broadcast_id: string
          created_at: string
          pushed_at: string | null
          read_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          broadcast_id: string
          created_at?: string
          pushed_at?: string | null
          read_at?: string | null
          user_id: string
        }
        Update: {
          broadcast_id?: string
          created_at?: string
          pushed_at?: string | null
          read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "broadcast_recipients_broadcast_id_fkey"
            columns: ["broadcast_id"]
            isOneToOne: false
            referencedRelation: "admin_broadcasts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "broadcast_recipients_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "broadcast_recipients_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      offering_settings: {
        Row: {
          created_at: string
          discount_percent: number
          home_sections: string[]
          id: boolean
          monthly_price: number
          pro_features: string[]
          pro_visible: boolean
          updated_at: string
          yearly_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          discount_percent?: number
          home_sections?: string[]
          id?: boolean
          monthly_price?: number
          pro_features?: string[]
          pro_visible?: boolean
          updated_at?: string
          yearly_price?: number
        }
        Update: {
          created_at?: string
          discount_percent?: number
          home_sections?: string[]
          id?: boolean
          monthly_price?: number
          pro_features?: string[]
          pro_visible?: boolean
          updated_at?: string
          yearly_price?: number
        }
        Relationships: []
      }
      page_analytics: {
        Row: {
          day: string
          page_path: string
          page_title: string
          views_count: number
        }
        ComputedFields: never
        Insert: {
          day: string
          page_path: string
          page_title: string
          views_count?: number
        }
        Update: {
          day?: string
          page_path?: string
          page_title?: string
          views_count?: number
        }
        Relationships: []
      }
      page_visit_limits: {
        Row: {
          day: string
          hits: number
          last_at: string
          page_path: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          day: string
          hits?: number
          last_at?: string
          page_path: string
          session_id: string
        }
        Update: {
          day?: string
          hits?: number
          last_at?: string
          page_path?: string
          session_id?: string
        }
        Relationships: []
      }
      pro_entitlements: {
        Row: {
          created_at: string
          expires_at: string | null
          is_pro: boolean
          plan: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          is_pro?: boolean
          plan?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          is_pro?: boolean
          plan?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          block_reason: string | null
          blocked_until: string | null
          country_code: string | null
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          is_blocked: boolean
          updated_at: string
          username: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          block_reason?: string | null
          blocked_until?: string | null
          country_code?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id: string
          is_blocked?: boolean
          updated_at?: string
          username: string
        }
        Update: {
          avatar_url?: string | null
          block_reason?: string | null
          blocked_until?: string | null
          country_code?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          is_blocked?: boolean
          updated_at?: string
          username?: string
        }
        Relationships: []
      }
      push_cron_token: {
        Row: {
          id: boolean
          token: string
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          token?: string
        }
        Update: {
          id?: boolean
          token?: string
        }
        Relationships: []
      }
      push_deliveries: {
        Row: {
          created_at: string
          dedupe_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dedupe_key: string
          user_id: string
        }
        Update: {
          created_at?: string
          dedupe_key?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_deliveries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "push_deliveries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      push_jobs: {
        Row: {
          attempts: number
          created_at: string
          due_at: string
          id: string
          job_key: string
          kind: string
          locked_until: string | null
          payload: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          due_at?: string
          id?: string
          job_key: string
          kind: string
          locked_until?: string | null
          payload?: NonNullable<Json>
          user_id: string
        }
        Update: {
          attempts?: number
          created_at?: string
          due_at?: string
          id?: string
          job_key?: string
          kind?: string
          locked_until?: string | null
          payload?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_jobs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "push_jobs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      push_prayer_cache: {
        Row: {
          cache_key: string
          created_at: string
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          created_at?: string
          payload: NonNullable<Json>
        }
        Update: {
          cache_key?: string
          created_at?: string
          payload?: NonNullable<Json>
        }
        Relationships: []
      }
      push_runtime: {
        Row: {
          heartbeat_at: string
          id: boolean
          public_key: string
        }
        ComputedFields: never
        Insert: {
          heartbeat_at?: string
          id?: boolean
          public_key: string
        }
        Update: {
          heartbeat_at?: string
          id?: boolean
          public_key?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          failures: number
          id: string
          last_success_at: string | null
          p256dh: string
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          failures?: number
          id?: string
          last_success_at?: string | null
          p256dh: string
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          failures?: number
          id?: string
          last_success_at?: string | null
          p256dh?: string
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "push_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          category: string
          created_at: string
          id: string
          staff_seen_at: string
          status: string
          subject: string
          updated_at: string
          user_id: string
          user_seen_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          id?: string
          staff_seen_at?: string
          status?: string
          subject: string
          updated_at?: string
          user_id: string
          user_seen_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          staff_seen_at?: string
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
          user_seen_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_tickets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tasbih_sessions: {
        Row: {
          count: number
          created_at: string
          dhikr: string
          id: string
          session_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          count: number
          created_at?: string
          dhikr: string
          id?: string
          session_date?: string
          user_id: string
        }
        Update: {
          count?: number
          created_at?: string
          dhikr?: string
          id?: string
          session_date?: string
          user_id?: string
        }
        Relationships: []
      }
      ticket_messages: {
        Row: {
          attachment_path: string | null
          body: string
          created_at: string
          id: string
          is_staff: boolean
          sender_id: string
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_path?: string | null
          body: string
          created_at?: string
          id?: string
          is_staff: boolean
          sender_id: string
          ticket_id: string
        }
        Update: {
          attachment_path?: string | null
          body?: string
          created_at?: string
          id?: string
          is_staff?: boolean
          sender_id?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_state: {
        Row: {
          created_at: string
          deleted: boolean
          namespace: string
          payload: NonNullable<Json>
          record_key: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted?: boolean
          namespace: string
          payload?: NonNullable<Json>
          record_key: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          deleted?: boolean
          namespace?: string
          payload?: NonNullable<Json>
          record_key?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_state_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_state_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      public_profiles: {
        Row: {
          display_name: string | null
          id: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          display_name?: string | null
          id?: string | null
          username?: string | null
        }
        Update: {
          display_name?: string | null
          id?: string | null
          username?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      account_blocked: { Args: { uid: string }; Returns: boolean }
      check_username_available: { Args: { name: string }; Returns: boolean }
      console_action: {
        Args: { action: string; payload?: Json }
        Returns: Json
      }
      console_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      console_overview: { Args: { days?: number }; Returns: Json }
      console_pages: {
        Args: {
          days?: number
          page_number?: number
          q?: string
          sort_order?: string
        }
        Returns: Json
      }
      console_users: {
        Args: {
          page_number?: number
          q?: string
          role_filter?: string
          sort_order?: string
          state_filter?: string
        }
        Returns: Json
      }
      get_email_by_username: { Args: { name: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_reserved_username: { Args: { name: string }; Returns: boolean }
      merge_user_json: { Args: { base: Json; patch: Json }; Returns: Json }
      push_targets: {
        Args: { after_user: string; page_size: number }
        Returns: {
          settings: Json
          user_id: string
        }[]
      }
      read_account_state: { Args: { expected_owner: string }; Returns: Json }
      read_broadcast: { Args: { bid: string }; Returns: undefined }
      read_user_state: { Args: Record<PropertyKey, never>; Returns: Json }
      record_public_view: {
        Args: { page_path: string; page_title: string; session_id: string }
        Returns: undefined
      }
      register_web_push: {
        Args: {
          agent: string
          auth_key: string
          ep: string
          public_key: string
        }
        Returns: boolean
      }
      register_web_push_for: {
        Args: {
          agent: string
          auth_key: string
          ep: string
          public_key: string
          uid: string
        }
        Returns: boolean
      }
      remove_web_push: { Args: { ep: string }; Returns: boolean }
      remove_web_push_for: {
        Args: { ep: string; uid: string }
        Returns: boolean
      }
      save_offering_settings: { Args: { settings: Json }; Returns: undefined }
      set_account_country: { Args: { code: string }; Returns: undefined }
      support_action: {
        Args: { action: string; payload?: Json }
        Returns: Json
      }
      support_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      support_unread: { Args: Record<PropertyKey, never>; Returns: number }
      sync_account_state: {
        Args: { changes: Json; expected_owner: string }
        Returns: undefined
      }
      sync_user_state: { Args: { changes: Json }; Returns: undefined }
      test_web_push: { Args: { ep: string }; Returns: boolean }
      test_web_push_for: { Args: { ep: string; uid: string }; Returns: boolean }
      verify_push_cron: { Args: { candidate: string }; Returns: boolean }
      web_push_config: { Args: Record<PropertyKey, never>; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user" | "support_agent"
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
      app_role: ["admin", "moderator", "user", "support_agent"],
    },
  },
} as const
