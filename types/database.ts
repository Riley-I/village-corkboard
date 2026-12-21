
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "blocks": {
                  Row: {
                    "blocked_id": string,"blocker_id": string,"created_at": string
                  }
                  Insert: {
                    "blocked_id": string,"blocker_id": string,"created_at"?: string
                  }
                  Update: {
                    "blocked_id"?: string,"blocker_id"?: string,"created_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "blocks_blocked_id_fkey"
      columns: ["blocked_id"]
      isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "blocks_blocker_id_fkey"
      columns: ["blocker_id"]
      isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"conversations": {
                  Row: {
                    "created_at": string,"id": string,"last_message_at": string,"listing_id": string | null,"owner_id": string,"starter_id": string
                  }
                  Insert: {
                    "created_at"?: string,"id"?: string,"last_message_at"?: string,"listing_id"?: string | null,"owner_id": string,"starter_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"last_message_at"?: string,"listing_id"?: string | null,"owner_id"?: string,"starter_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "conversations_listing_id_fkey"
      columns: ["listing_id"]
      isOneToOne: false
      referencedRelation: "listings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "conversations_owner_id_fkey"
      columns: ["owner_id"]
      isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "conversations_starter_id_fkey"
      columns: ["starter_id"]
      isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"exchanges": {
                  Row: {
                    "conversation_id": string,"created_at": string,"id": string,"owner_id": string,"requested_by": string,"responded_at": string | null,"starter_id": string,"status": Database["public"]['Enums']["exchange_status"]
                  }
                  Insert: {
                    "conversation_id": string,"created_at"?: string,"id"?: string,"owner_id": string,"requested_by": string,"responded_at"?: string | null,"starter_id": string,"status"?: Database["public"]['Enums']["exchange_status"]
                  }
                  Update: {
                    "conversation_id"?: string,"created_at"?: string,"id"?: string,"owner_id"?: string,"requested_by"?: string,"responded_at"?: string | null,"starter_id"?: string,"status"?: Database["public"]['Enums']["exchange_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "exchanges_conversation_id_fkey"
      columns: ["conversation_id"]
      isOneToOne: false
      referencedRelation: "conversations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "exchanges_owner_id_fkey"
      columns: ["owner_id"]
      isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "exchanges_requested_by_fkey"
      columns: ["requested_by"]
      isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "exchanges_starter_id_fkey"
      columns: ["starter_id"]
      isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"messages": {
                  Row: {
                    "body": string,"conversation_id": string,"created_at": string,"id": string,"sender_id": string
                  }
                  Insert: {
                    "body": string,"conversation_id": string,"created_at"?: string,"id"?: string,"sender_id": string
                  }
                  Update: {
                    "body"?: string,"conversation_id"?: string,"created_at"?: string,"id"?: string,"sender_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "messages_conversation_id_fkey"
      columns: ["conversation_id"]
      isOneToOne: false
      referencedRelation: "conversations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "messages_sender_id_fkey"
      columns: ["sender_id"]
      isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"reports": {
                  Row: {
                    "conversation_id": string | null,"created_at": string,"details": string | null,"id": string,"listing_id": string | null,"reason": Database["public"]['Enums']["report_reason"],"reported_user_id": string | null,"reporter_id": string | null,"status": Database["public"]['Enums']["report_status"]
                  }
                  Insert: {
                    "conversation_id"?: string | null,"created_at"?: string,"details"?: string | null,"id"?: string,"listing_id"?: string | null,"reason": Database["public"]['Enums']["report_reason"],"reported_user_id"?: string | null,"reporter_id"?: string | null,"status"?: Database["public"]['Enums']["report_status"]
                  }
                  Update: {
                    "conversation_id"?: string | null,"created_at"?: string,"details"?: string | null,"id"?: string,"listing_id"?: string | null,"reason"?: Database["public"]['Enums']["report_reason"],"reported_user_id"?: string | null,"reporter_id"?: string | null,"status"?: Database["public"]['Enums']["report_status"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "reports_conversation_id_fkey"
      columns: ["conversation_id"]
      isOneToOne: false
      referencedRelation: "conversations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reports_listing_id_fkey"
      columns: ["listing_id"]
      isOneToOne: false
      referencedRelation: "listings"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reports_reported_user_id_fkey"
      columns: ["reported_user_id"]
      isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reports_reporter_id_fkey"
      columns: ["reporter_id"]
      isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"vouches": {
                  Row: {
                    "created_at": string,"thank_yous": Database["public"]['Enums']["thank_you_tag"][],"vouchee_id": string,"voucher_id": string
                  }
                  Insert: {
                    "created_at"?: string,"thank_yous"?: Database["public"]['Enums']["thank_you_tag"][],"vouchee_id": string,"voucher_id": string
                  }
                  Update: {
                    "created_at"?: string,"thank_yous"?: Database["public"]['Enums']["thank_you_tag"][],"vouchee_id"?: string,"voucher_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "vouches_vouchee_id_fkey"
      columns: ["vouchee_id"]
      isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "vouches_voucher_id_fkey"
      columns: ["voucher_id"]
      isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"categories": {
                  Row: {
                    "created_at": string,"id": string,"name": string,"slug": string
                  }
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string,"slug": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string,"slug"?: string
                  }
                  Relationships: [
                    
                  ]
                },"listing_images": {
                  Row: {
                    "alt_text": string | null,"created_at": string,"id": string,"listing_id": string,"sort_order": number,"storage_path": string
                  }
                  Insert: {
                    "alt_text"?: string | null,"created_at"?: string,"id"?: string,"listing_id": string,"sort_order"?: number,"storage_path": string
                  }
                  Update: {
                    "alt_text"?: string | null,"created_at"?: string,"id"?: string,"listing_id"?: string,"sort_order"?: number,"storage_path"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "listing_images_listing_id_fkey"
      columns: ["listing_id"]
isOneToOne: false
      referencedRelation: "listings"
      referencedColumns: ["id"]
    }
                  ]
                },"listings": {
                  Row: {
                    "category_id": string | null,"created_at": string,"description": string | null,"exchange_type": Database["public"]['Enums']["exchange_type"],"expires_at": string | null,"id": string,"listing_type": Database["public"]['Enums']["listing_type"],"location_label": string | null,"payment_methods": Database["public"]['Enums']["payment_method"][],"price_cents": number | null,"will_trade_for": string | null,"quantity": string | null,"status": Database["public"]['Enums']["listing_status"],"title": string,"updated_at": string,"user_id": string,"village_id": string
                  }
                  Insert: {
                    "category_id"?: string | null,"created_at"?: string,"description"?: string | null,"exchange_type": Database["public"]['Enums']["exchange_type"],"expires_at"?: string | null,"id"?: string,"listing_type": Database["public"]['Enums']["listing_type"],"location_label"?: string | null,"payment_methods"?: Database["public"]['Enums']["payment_method"][],"price_cents"?: number | null,"will_trade_for"?: string | null,"quantity"?: string | null,"status"?: Database["public"]['Enums']["listing_status"],"title": string,"updated_at"?: string,"user_id": string,"village_id": string
                  }
                  Update: {
                    "category_id"?: string | null,"created_at"?: string,"description"?: string | null,"exchange_type"?: Database["public"]['Enums']["exchange_type"],"expires_at"?: string | null,"id"?: string,"listing_type"?: Database["public"]['Enums']["listing_type"],"location_label"?: string | null,"payment_methods"?: Database["public"]['Enums']["payment_method"][],"price_cents"?: number | null,"will_trade_for"?: string | null,"quantity"?: string | null,"status"?: Database["public"]['Enums']["listing_status"],"title"?: string,"updated_at"?: string,"user_id"?: string,"village_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "listings_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "listings_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "listings_village_id_fkey"
      columns: ["village_id"]
isOneToOne: false
      referencedRelation: "villages"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "avatar_url": string | null,"bio": string | null,"created_at": string,"display_name": string | null,"home_village_id": string | null,"id": string,"updated_at": string
                  }
                  Insert: {
                    "avatar_url"?: string | null,"bio"?: string | null,"created_at"?: string,"display_name"?: string | null,"home_village_id"?: string | null,"id": string,"updated_at"?: string
                  }
                  Update: {
                    "avatar_url"?: string | null,"bio"?: string | null,"created_at"?: string,"display_name"?: string | null,"home_village_id"?: string | null,"id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "profiles_home_village_id_fkey"
      columns: ["home_village_id"]
isOneToOne: false
      referencedRelation: "villages"
      referencedColumns: ["id"]
    }
                  ]
                },"villages": {
                  Row: {
                    "country_code": string,"created_at": string,"id": string,"is_active": boolean,"latitude": number | null,"longitude": number | null,"name": string,"province": string | null,"slug": string
                  }
                  Insert: {
                    "country_code"?: string,"created_at"?: string,"id"?: string,"is_active"?: boolean,"latitude"?: number | null,"longitude"?: number | null,"name": string,"province"?: string | null,"slug": string
                  }
                  Update: {
                    "country_code"?: string,"created_at"?: string,"id"?: string,"is_active"?: boolean,"latitude"?: number | null,"longitude"?: number | null,"name"?: string,"province"?: string | null,"slug"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "good_neighbour_records": { Args: { "p_profile_ids": string[] }; Returns: { "as_described_count": number,"exchange_count": number,"friendly_count": number,"is_contact_verified": boolean,"is_new": boolean,"member_since": string,"neighbour_count": number,"on_time_count": number,"profile_id": string,"vouch_count": number }[] },
            "request_exchange_confirmation": { Args: { "p_conversation_id": string }; Returns: string },
            "respond_to_exchange": { Args: { "p_confirm": boolean,"p_exchange_id": string }; Returns: undefined },
            "send_message": { Args: { "p_body": string,"p_conversation_id": string }; Returns: string },
            "start_conversation": { Args: { "p_body": string,"p_listing_id": string }; Returns: string }
          }
          Enums: {
            "exchange_status": "pending"|"confirmed"|"declined","payment_method": "cash"|"e_transfer"|"other","report_reason": "scam"|"harassment"|"prohibited_item"|"not_local"|"safety"|"other","report_status": "open"|"reviewing"|"resolved","thank_you_tag": "as_described"|"on_time"|"friendly","exchange_type": "free"|"trade"|"sale"|"open","listing_status": "active"|"reserved"|"completed"|"expired","listing_type": "offer"|"wanted"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "exchange_status": ["pending", "confirmed", "declined"],"payment_method": ["cash", "e_transfer", "other"],"report_reason": ["scam", "harassment", "prohibited_item", "not_local", "safety", "other"],"report_status": ["open", "reviewing", "resolved"],"thank_you_tag": ["as_described", "on_time", "friendly"],"exchange_type": ["free", "trade", "sale", "open"],"listing_status": ["active", "reserved", "completed", "expired"],"listing_type": ["offer", "wanted"]
          }
        }
} as const
