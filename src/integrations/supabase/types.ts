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
      campaigns: {
        Row: {
          body: string | null
          channel: string
          click_rate: number
          created_at: string
          id: string
          name: string
          open_rate: number
          revenue: number
          segment: string
          sent: number
          sent_at: string | null
          status: string
          subject: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          channel?: string
          click_rate?: number
          created_at?: string
          id?: string
          name: string
          open_rate?: number
          revenue?: number
          segment?: string
          sent?: number
          sent_at?: string | null
          status?: string
          subject?: string | null
          workspace_id: string
        }
        Update: {
          body?: string | null
          channel?: string
          click_rate?: number
          created_at?: string
          id?: string
          name?: string
          open_rate?: number
          revenue?: number
          segment?: string
          sent?: number
          sent_at?: string | null
          status?: string
          subject?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      catalog_items: {
        Row: {
          created_at: string
          id: string
          name: string
          price: number
          stock: number
          stock_status: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          price?: number
          stock?: number
          stock_status?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          price?: number
          stock?: number
          stock_status?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "catalog_items_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          attention_reason: string | null
          channel: string
          created_at: string
          human_takeover: boolean
          id: string
          lead_id: string
          needs_attention: boolean
          visitor_token: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          attention_reason?: string | null
          channel?: string
          created_at?: string
          human_takeover?: boolean
          id?: string
          lead_id: string
          needs_attention?: boolean
          visitor_token?: string | null
          workspace_id: string
        }
        Update: {
          attention_reason?: string | null
          channel?: string
          created_at?: string
          human_takeover?: boolean
          id?: string
          lead_id?: string
          needs_attention?: boolean
          visitor_token?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      follow_up_sequences: {
        Row: {
          cadence: NonNullable<Json>
          created_at: string
          id: string
          name: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          cadence?: NonNullable<Json>
          created_at?: string
          id?: string
          name: string
          workspace_id: string
        }
        Update: {
          cadence?: NonNullable<Json>
          created_at?: string
          id?: string
          name?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "follow_up_sequences_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          avatar: string | null
          budget: string | null
          channel: string
          created_at: string
          drivers: string[]
          email: string | null
          email_source: string | null
          follow_up_last_sent_at: string | null
          follow_up_step: number
          id: string
          last_activity_at: string
          last_at: string | null
          last_message: string | null
          ltv: number
          name: string
          product: string | null
          roadblocks: string[]
          score: number
          score_breakdown: NonNullable<Json>
          status: string
          synced_to_customer_list: boolean
          timeline: string | null
          unread: number
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          avatar?: string | null
          budget?: string | null
          channel?: string
          created_at?: string
          drivers?: string[]
          email?: string | null
          email_source?: string | null
          follow_up_last_sent_at?: string | null
          follow_up_step?: number
          id?: string
          last_activity_at?: string
          last_at?: string | null
          last_message?: string | null
          ltv?: number
          name: string
          product?: string | null
          roadblocks?: string[]
          score?: number
          score_breakdown?: NonNullable<Json>
          status?: string
          synced_to_customer_list?: boolean
          timeline?: string | null
          unread?: number
          workspace_id: string
        }
        Update: {
          avatar?: string | null
          budget?: string | null
          channel?: string
          created_at?: string
          drivers?: string[]
          email?: string | null
          email_source?: string | null
          follow_up_last_sent_at?: string | null
          follow_up_step?: number
          id?: string
          last_activity_at?: string
          last_at?: string | null
          last_message?: string | null
          ltv?: number
          name?: string
          product?: string | null
          roadblocks?: string[]
          score?: number
          score_breakdown?: NonNullable<Json>
          status?: string
          synced_to_customer_list?: boolean
          timeline?: string | null
          unread?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "leads_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string | null
          card: Json | null
          conversation_id: string
          created_at: string
          from_role: string
          id: string
          lead_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          card?: Json | null
          conversation_id: string
          created_at?: string
          from_role: string
          id?: string
          lead_id: string
          workspace_id: string
        }
        Update: {
          body?: string | null
          card?: Json | null
          conversation_id?: string
          created_at?: string
          from_role?: string
          id?: string
          lead_id?: string
          workspace_id?: string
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
            foreignKeyName: "messages_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          ai_persona: string
          created_at: string
          discount_threshold: number
          id: string
          industry: string | null
          name: string
          owner_id: string
          require_discount_approval: boolean
          widget_key: string
        }
        ComputedFields: never
        Insert: {
          ai_persona?: string
          created_at?: string
          discount_threshold?: number
          id?: string
          industry?: string | null
          name?: string
          owner_id: string
          require_discount_approval?: boolean
          widget_key?: string
        }
        Update: {
          ai_persona?: string
          created_at?: string
          discount_threshold?: number
          id?: string
          industry?: string | null
          name?: string
          owner_id?: string
          require_discount_approval?: boolean
          widget_key?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      owns_workspace: { Args: { _workspace_id: string }; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
