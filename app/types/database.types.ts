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
      analisi_clinica: {
        Row: {
          aggiornato_al: string | null
          created_at: string
          firma: string | null
          id: string
          is_current: boolean
          sezioni: NonNullable<Json>
          sintesi: string | null
          titolo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aggiornato_al?: string | null
          created_at?: string
          firma?: string | null
          id?: string
          is_current?: boolean
          sezioni?: NonNullable<Json>
          sintesi?: string | null
          titolo?: string
          updated_at?: string
        }
        Update: {
          aggiornato_al?: string | null
          created_at?: string
          firma?: string | null
          id?: string
          is_current?: boolean
          sezioni?: NonNullable<Json>
          sintesi?: string | null
          titolo?: string
          updated_at?: string
        }
        Relationships: []
      }
      auscultazioni: {
        Row: {
          battiti: number | null
          battiti_prematuri: number
          created_at: string
          cv_pct: number | null
          data: string
          durata_sec: number | null
          esito: string
          fc_autocorrelazione: number | null
          fc_media: number | null
          file_wav: string | null
          focolaio: string
          id: string
          modalita: string
          note_cliniche: string | null
          ora: string
          pause_lunghe: number
          posizione: string
          ritmo: string
          rmssd_ms: number | null
          sessione_id: string | null
          sistole_mediana_ms: number | null
          soffi_toni_aggiunti: string | null
          strumento: string
          traccia_usata: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          battiti?: number | null
          battiti_prematuri?: number
          created_at?: string
          cv_pct?: number | null
          data: string
          durata_sec?: number | null
          esito: string
          fc_autocorrelazione?: number | null
          fc_media?: number | null
          file_wav?: string | null
          focolaio: string
          id?: string
          modalita?: string
          note_cliniche?: string | null
          ora: string
          pause_lunghe?: number
          posizione?: string
          ritmo: string
          rmssd_ms?: number | null
          sessione_id?: string | null
          sistole_mediana_ms?: number | null
          soffi_toni_aggiunti?: string | null
          strumento?: string
          traccia_usata?: string | null
          updated_at?: string
        }
        Update: {
          battiti?: number | null
          battiti_prematuri?: number
          created_at?: string
          cv_pct?: number | null
          data?: string
          durata_sec?: number | null
          esito?: string
          fc_autocorrelazione?: number | null
          fc_media?: number | null
          file_wav?: string | null
          focolaio?: string
          id?: string
          modalita?: string
          note_cliniche?: string | null
          ora?: string
          pause_lunghe?: number
          posizione?: string
          ritmo?: string
          rmssd_ms?: number | null
          sessione_id?: string | null
          sistole_mediana_ms?: number | null
          soffi_toni_aggiunti?: string | null
          strumento?: string
          traccia_usata?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      diario_clinico: {
        Row: {
          alert_soglia_130_80: boolean
          created_at: string
          data: string
          dia_max: number | null
          dia_media: number | null
          fc_media: number | null
          id: string
          nas_synced: boolean
          note_ada: string | null
          num_misurazioni: number
          ricontrolli_eseguiti: number
          sintesi_clinica: string
          sis_max: number | null
          sis_media: number | null
          spo2_media: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alert_soglia_130_80?: boolean
          created_at?: string
          data: string
          dia_max?: number | null
          dia_media?: number | null
          fc_media?: number | null
          id?: string
          nas_synced?: boolean
          note_ada?: string | null
          num_misurazioni?: number
          ricontrolli_eseguiti?: number
          sintesi_clinica: string
          sis_max?: number | null
          sis_media?: number | null
          spo2_media?: number | null
          updated_at?: string
        }
        Update: {
          alert_soglia_130_80?: boolean
          created_at?: string
          data?: string
          dia_max?: number | null
          dia_media?: number | null
          fc_media?: number | null
          id?: string
          nas_synced?: boolean
          note_ada?: string | null
          num_misurazioni?: number
          ricontrolli_eseguiti?: number
          sintesi_clinica?: string
          sis_max?: number | null
          sis_media?: number | null
          spo2_media?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      ecg: {
        Row: {
          asse: string | null
          created_at: string
          data: string
          esito: string | null
          fc: number | null
          file_path: string | null
          id: string
          note_cliniche: string | null
          onda_p: string | null
          onda_t: string | null
          ora: string | null
          pr_label: string | null
          pr_ms: number | null
          qrs_label: string | null
          qrs_ms: number | null
          qtc_label: string | null
          qtc_ms: number | null
          ritmo: string | null
          tipo: string | null
          tratto_st: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          asse?: string | null
          created_at?: string
          data: string
          esito?: string | null
          fc?: number | null
          file_path?: string | null
          id?: string
          note_cliniche?: string | null
          onda_p?: string | null
          onda_t?: string | null
          ora?: string | null
          pr_label?: string | null
          pr_ms?: number | null
          qrs_label?: string | null
          qrs_ms?: number | null
          qtc_label?: string | null
          qtc_ms?: number | null
          ritmo?: string | null
          tipo?: string | null
          tratto_st?: string | null
          updated_at?: string
        }
        Update: {
          asse?: string | null
          created_at?: string
          data?: string
          esito?: string | null
          fc?: number | null
          file_path?: string | null
          id?: string
          note_cliniche?: string | null
          onda_p?: string | null
          onda_t?: string | null
          ora?: string | null
          pr_label?: string | null
          pr_ms?: number | null
          qrs_label?: string | null
          qrs_ms?: number | null
          qtc_label?: string | null
          qtc_ms?: number | null
          ritmo?: string | null
          tipo?: string | null
          tratto_st?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      ematochimici: {
        Row: {
          created_at: string
          data: string
          esame: string
          file_path: string | null
          fuori_range: boolean
          id: string
          note: string | null
          pannello: string | null
          range_riferimento: string | null
          unita: string | null
          updated_at: string
          valore: string | null
          valore_numerico: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: string
          esame: string
          file_path?: string | null
          fuori_range?: boolean
          id?: string
          note?: string | null
          pannello?: string | null
          range_riferimento?: string | null
          unita?: string | null
          updated_at?: string
          valore?: string | null
          valore_numerico?: number | null
        }
        Update: {
          created_at?: string
          data?: string
          esame?: string
          file_path?: string | null
          fuori_range?: boolean
          id?: string
          note?: string | null
          pannello?: string | null
          range_riferimento?: string | null
          unita?: string | null
          updated_at?: string
          valore?: string | null
          valore_numerico?: number | null
        }
        Relationships: []
      }
      messages: {
        Row: {
          content: string
          created_at: string
          id: string
          metadata: Json | null
          model: string | null
          sender: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          metadata?: Json | null
          model?: string | null
          sender: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          model?: string | null
          sender?: string
        }
        Relationships: []
      }
      pressione: {
        Row: {
          braccio: string
          created_at: string
          data: string
          dia: number
          fascia: string
          fc: number | null
          id: string
          is_ricontrollo: boolean
          misurazione_num: number
          note_cliniche: string | null
          ora: string
          sis: number
          spo2: number | null
          strumento: string
        }
        ComputedFields: never
        Insert: {
          braccio?: string
          created_at?: string
          data?: string
          dia: number
          fascia?: string
          fc?: number | null
          id?: string
          is_ricontrollo?: boolean
          misurazione_num?: number
          note_cliniche?: string | null
          ora?: string
          sis: number
          spo2?: number | null
          strumento?: string
        }
        Update: {
          braccio?: string
          created_at?: string
          data?: string
          dia?: number
          fascia?: string
          fc?: number | null
          id?: string
          is_ricontrollo?: boolean
          misurazione_num?: number
          note_cliniche?: string | null
          ora?: string
          sis?: number
          spo2?: number | null
          strumento?: string
        }
        Relationships: []
      }
      profilo_clinico: {
        Row: {
          anamnesi: string | null
          created_at: string
          fc_baseline: string | null
          id: string
          medico_assegnato: string
          nome: string
          profilo: string | null
          strumento_default: string | null
          target_pa: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anamnesi?: string | null
          created_at?: string
          fc_baseline?: string | null
          id?: string
          medico_assegnato?: string
          nome: string
          profilo?: string | null
          strumento_default?: string | null
          target_pa?: string | null
          updated_at?: string
        }
        Update: {
          anamnesi?: string | null
          created_at?: string
          fc_baseline?: string | null
          id?: string
          medico_assegnato?: string
          nome?: string
          profilo?: string | null
          strumento_default?: string | null
          target_pa?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          category: string | null
          created_at: string
          curseforge_url: string | null
          featured: boolean | null
          id: string
          is_early_access: boolean
          is_free: boolean
          is_published: boolean | null
          metadata: Json | null
          modkit_project: string | null
          notes: string | null
          package_url: string | null
          patreon_url: string | null
          preview_url: string | null
          section: string | null
          slug: string
          sort_order: number | null
          status: number
          summary_en: string | null
          summary_it: string | null
          tier_price_eur: number | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          curseforge_url?: string | null
          featured?: boolean | null
          id?: string
          is_early_access?: boolean
          is_free?: boolean
          is_published?: boolean | null
          metadata?: Json | null
          modkit_project?: string | null
          notes?: string | null
          package_url?: string | null
          patreon_url?: string | null
          preview_url?: string | null
          section?: string | null
          slug: string
          sort_order?: number | null
          status?: number
          summary_en?: string | null
          summary_it?: string | null
          tier_price_eur?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          curseforge_url?: string | null
          featured?: boolean | null
          id?: string
          is_early_access?: boolean
          is_free?: boolean
          is_published?: boolean | null
          metadata?: Json | null
          modkit_project?: string | null
          notes?: string | null
          package_url?: string | null
          patreon_url?: string | null
          preview_url?: string | null
          section?: string | null
          slug?: string
          sort_order?: number | null
          status?: number
          summary_en?: string | null
          summary_it?: string | null
          tier_price_eur?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      scrub_silhouettes: {
        Row: {
          created_at: string
          dot_hex: string
          fit_en: string
          fit_it: string
          fit_key: string
          id: string
          image: string
          is_published: boolean
          name_en: string
          name_it: string
          pockets_en: string
          pockets_it: string
          shape_en: string
          shape_it: string
          shape_kind: string
          sort_order: number
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dot_hex?: string
          fit_en: string
          fit_it: string
          fit_key: string
          id: string
          image: string
          is_published?: boolean
          name_en: string
          name_it: string
          pockets_en: string
          pockets_it: string
          shape_en: string
          shape_it: string
          shape_kind?: string
          sort_order?: number
          type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          dot_hex?: string
          fit_en?: string
          fit_it?: string
          fit_key?: string
          id?: string
          image?: string
          is_published?: boolean
          name_en?: string
          name_it?: string
          pockets_en?: string
          pockets_it?: string
          shape_en?: string
          shape_it?: string
          shape_kind?: string
          sort_order?: number
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      scrubs: {
        Row: {
          color_hex: string
          color_key: string
          color_name: string
          color_name_it: string
          created_at: string
          curseforge_url: string | null
          edition: string
          fits: NonNullable<Json>
          id: string
          images: NonNullable<Json>
          is_new: boolean
          is_published: boolean
          secondary_hex: string | null
          sort_order: number
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color_hex: string
          color_key: string
          color_name: string
          color_name_it: string
          created_at?: string
          curseforge_url?: string | null
          edition?: string
          fits?: NonNullable<Json>
          id?: string
          images?: NonNullable<Json>
          is_new?: boolean
          is_published?: boolean
          secondary_hex?: string | null
          sort_order?: number
          type: string
          updated_at?: string
        }
        Update: {
          color_hex?: string
          color_key?: string
          color_name?: string
          color_name_it?: string
          created_at?: string
          curseforge_url?: string | null
          edition?: string
          fits?: NonNullable<Json>
          id?: string
          images?: NonNullable<Json>
          is_new?: boolean
          is_published?: boolean
          secondary_hex?: string | null
          sort_order?: number
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      studio_audit_logs: {
        Row: {
          checked_at: string
          findings: NonNullable<Json>
          id: string
          source: string
          status: string
          summary: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string
          findings?: NonNullable<Json>
          id?: string
          source?: string
          status?: string
          summary: string
        }
        Update: {
          checked_at?: string
          findings?: NonNullable<Json>
          id?: string
          source?: string
          status?: string
          summary?: string
        }
        Relationships: []
      }
      studio_integrations: {
        Row: {
          access_token: string
          campaign_id: string | null
          expires_at: string | null
          provider: string
          refresh_token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          campaign_id?: string | null
          expires_at?: string | null
          provider: string
          refresh_token: string
          updated_at?: string
        }
        Update: {
          access_token?: string
          campaign_id?: string | null
          expires_at?: string | null
          provider?: string
          refresh_token?: string
          updated_at?: string
        }
        Relationships: []
      }
      studio_posts: {
        Row: {
          body_en: string
          body_it: string
          cover_url: string | null
          created_at: string
          external_url: string | null
          gallery_urls: NonNullable<Json>
          id: string
          is_early_access: boolean
          is_paid: boolean
          is_published: boolean
          metadata: NonNullable<Json>
          platform: string
          post_type: string
          project_slug: string | null
          published_at: string
          slug: string
          summary_en: string | null
          summary_it: string | null
          tags: string[]
          tier_name: string | null
          title_en: string
          title_it: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body_en: string
          body_it: string
          cover_url?: string | null
          created_at?: string
          external_url?: string | null
          gallery_urls?: NonNullable<Json>
          id?: string
          is_early_access?: boolean
          is_paid?: boolean
          is_published?: boolean
          metadata?: NonNullable<Json>
          platform?: string
          post_type?: string
          project_slug?: string | null
          published_at?: string
          slug: string
          summary_en?: string | null
          summary_it?: string | null
          tags?: string[]
          tier_name?: string | null
          title_en: string
          title_it: string
          updated_at?: string
        }
        Update: {
          body_en?: string
          body_it?: string
          cover_url?: string | null
          created_at?: string
          external_url?: string | null
          gallery_urls?: NonNullable<Json>
          id?: string
          is_early_access?: boolean
          is_paid?: boolean
          is_published?: boolean
          metadata?: NonNullable<Json>
          platform?: string
          post_type?: string
          project_slug?: string | null
          published_at?: string
          slug?: string
          summary_en?: string | null
          summary_it?: string | null
          tags?: string[]
          tier_name?: string | null
          title_en?: string
          title_it?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "studio_posts_project_slug_fkey"
            columns: ["project_slug"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["slug"]
          },
        ]
      }
      studio_settings: {
        Row: {
          avatar_url: string | null
          bio_en: string
          bio_it: string
          brand_name: string
          curseforge_url: string | null
          domain: string
          hero_banner_url: string | null
          id: string
          metadata: NonNullable<Json>
          patreon_url: string
          tagline_en: string
          tagline_it: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio_en: string
          bio_it: string
          brand_name: string
          curseforge_url?: string | null
          domain: string
          hero_banner_url?: string | null
          id: string
          metadata?: NonNullable<Json>
          patreon_url: string
          tagline_en: string
          tagline_it: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          bio_en?: string
          bio_it?: string
          brand_name?: string
          curseforge_url?: string | null
          domain?: string
          hero_banner_url?: string | null
          id?: string
          metadata?: NonNullable<Json>
          patreon_url?: string
          tagline_en?: string
          tagline_it?: string
          updated_at?: string
        }
        Relationships: []
      }
      terapia_cronica: {
        Row: {
          attivo: boolean
          classe: string
          created_at: string
          data_inizio: string | null
          dosaggio: string
          farmaco: string
          id: number
          note_cliniche: string | null
          orario_assunzione: string | null
          posologia: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attivo?: boolean
          classe: string
          created_at?: string
          data_inizio?: string | null
          dosaggio: string
          farmaco: string
          id?: never
          note_cliniche?: string | null
          orario_assunzione?: string | null
          posologia: string
          updated_at?: string
        }
        Update: {
          attivo?: boolean
          classe?: string
          created_at?: string
          data_inizio?: string | null
          dosaggio?: string
          farmaco?: string
          id?: never
          note_cliniche?: string | null
          orario_assunzione?: string | null
          posologia?: string
          updated_at?: string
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
