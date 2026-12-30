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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      awards: {
        Row: {
          created_at: string
          display_order: number
          id: number
          issuer: string
          level: string
          summary_en: string
          summary_id: string
          title_en: string
          title_id: string
          year: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order?: number
          id?: never
          issuer: string
          level?: string
          summary_en?: string
          summary_id?: string
          title_en: string
          title_id: string
          year: string
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: never
          issuer?: string
          level?: string
          summary_en?: string
          summary_id?: string
          title_en?: string
          title_id?: string
          year?: string
        }
        Relationships: []
      }
      blog_comments: {
        Row: {
          author_avatar: string | null
          author_handle: string | null
          author_name: string
          author_provider: string
          body: string
          created_at: string
          edited_at: string | null
          id: string
          is_author: boolean
          is_hidden: boolean
          parent_id: string | null
          post_id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          author_avatar?: string | null
          author_handle?: string | null
          author_name: string
          author_provider?: string
          body: string
          created_at?: string
          edited_at?: string | null
          id?: string
          is_author?: boolean
          is_hidden?: boolean
          parent_id?: string | null
          post_id: number
          user_id?: string
        }
        Update: {
          author_avatar?: string | null
          author_handle?: string | null
          author_name?: string
          author_provider?: string
          body?: string
          created_at?: string
          edited_at?: string | null
          id?: string
          is_author?: boolean
          is_hidden?: boolean
          parent_id?: string | null
          post_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "blog_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          category: string
          content_en: string
          content_id: string
          cover_img: string
          created_at: string
          excerpt_en: string
          excerpt_id: string
          id: number
          published: boolean
          published_at: string
          reading_time: string
          slug: string
          tags: string[]
          title_en: string
          title_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          content_en?: string
          content_id?: string
          cover_img?: string
          created_at?: string
          excerpt_en?: string
          excerpt_id?: string
          id?: never
          published?: boolean
          published_at?: string
          reading_time?: string
          slug: string
          tags?: string[]
          title_en: string
          title_id: string
          updated_at?: string
        }
        Update: {
          category?: string
          content_en?: string
          content_id?: string
          cover_img?: string
          created_at?: string
          excerpt_en?: string
          excerpt_id?: string
          id?: never
          published?: boolean
          published_at?: string
          reading_time?: string
          slug?: string
          tags?: string[]
          title_en?: string
          title_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      certificates: {
        Row: {
          created_at: string
          credential_url: string | null
          display_order: number
          file_path: string
          id: number
          issuer: string
          title_en: string
          title_id: string
          updated_at: string
          year: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credential_url?: string | null
          display_order?: number
          file_path: string
          id?: never
          issuer: string
          title_en: string
          title_id: string
          updated_at?: string
          year: string
        }
        Update: {
          created_at?: string
          credential_url?: string | null
          display_order?: number
          file_path?: string
          id?: never
          issuer?: string
          title_en?: string
          title_id?: string
          updated_at?: string
          year?: string
        }
        Relationships: []
      }
      changelog_entries: {
        Row: {
          changes_en: string[]
          changes_id: string[]
          created_at: string
          id: number
          released_at: string
          title_en: string
          title_id: string
          version: string
        }
        ComputedFields: never
        Insert: {
          changes_en?: string[]
          changes_id?: string[]
          created_at?: string
          id?: never
          released_at?: string
          title_en: string
          title_id: string
          version: string
        }
        Update: {
          changes_en?: string[]
          changes_id?: string[]
          created_at?: string
          id?: never
          released_at?: string
          title_en?: string
          title_id?: string
          version?: string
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
          status: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          status?: string
          subject?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          status?: string
          subject?: string
        }
        Relationships: []
      }
      education: {
        Row: {
          created_at: string
          degree_en: string
          degree_id: string
          display_order: number
          id: number
          location: string
          notes_en: string
          notes_id: string
          period: string
          school: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          degree_en: string
          degree_id: string
          display_order?: number
          id?: never
          location?: string
          notes_en?: string
          notes_id?: string
          period: string
          school: string
        }
        Update: {
          created_at?: string
          degree_en?: string
          degree_id?: string
          display_order?: number
          id?: never
          location?: string
          notes_en?: string
          notes_id?: string
          period?: string
          school?: string
        }
        Relationships: []
      }
      experiences: {
        Row: {
          created_at: string
          display_order: number
          id: number
          kind: string
          location: string
          organization: string
          period: string
          role_en: string
          role_id: string
          summary_en: string
          summary_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order?: number
          id?: never
          kind?: string
          location?: string
          organization: string
          period: string
          role_en: string
          role_id: string
          summary_en?: string
          summary_id?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: never
          kind?: string
          location?: string
          organization?: string
          period?: string
          role_en?: string
          role_id?: string
          summary_en?: string
          summary_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      guestbook_entries: {
        Row: {
          author_avatar: string | null
          author_handle: string | null
          author_name: string
          author_provider: string
          created_at: string
          edited_at: string | null
          id: string
          is_author: boolean
          is_hidden: boolean
          is_pinned: boolean
          likes_count: number
          message: string
          parent_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          author_avatar?: string | null
          author_handle?: string | null
          author_name: string
          author_provider?: string
          created_at?: string
          edited_at?: string | null
          id?: string
          is_author?: boolean
          is_hidden?: boolean
          is_pinned?: boolean
          likes_count?: number
          message: string
          parent_id?: string | null
          user_id?: string
        }
        Update: {
          author_avatar?: string | null
          author_handle?: string | null
          author_name?: string
          author_provider?: string
          created_at?: string
          edited_at?: string | null
          id?: string
          is_author?: boolean
          is_hidden?: boolean
          is_pinned?: boolean
          likes_count?: number
          message?: string
          parent_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guestbook_entries_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "guestbook_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      guestbook_likes: {
        Row: {
          created_at: string
          entry_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entry_id: string
          user_id?: string
        }
        Update: {
          created_at?: string
          entry_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guestbook_likes_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "guestbook_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          created_at: string
          desc_en: string
          desc_id: string
          detail_en: string
          detail_id: string
          display_order: number
          featured: boolean
          id: number
          img: string
          repo_url: string | null
          slug: string
          status: string
          tech: string
          title: string
          updated_at: string
          url: string
          year: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          desc_en?: string
          desc_id?: string
          detail_en?: string
          detail_id?: string
          display_order?: number
          featured?: boolean
          id?: never
          img?: string
          repo_url?: string | null
          slug: string
          status?: string
          tech: string
          title: string
          updated_at?: string
          url?: string
          year: string
        }
        Update: {
          created_at?: string
          desc_en?: string
          desc_id?: string
          detail_en?: string
          detail_id?: string
          display_order?: number
          featured?: boolean
          id?: never
          img?: string
          repo_url?: string | null
          slug?: string
          status?: string
          tech?: string
          title?: string
          updated_at?: string
          url?: string
          year?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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

