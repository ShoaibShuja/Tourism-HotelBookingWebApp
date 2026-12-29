// Generated contract placeholder. Regenerate with `pnpm supabase:types` after linking a project.
// It intentionally mirrors the checked-in migrations so application queries remain typed before a local project exists.
export type AppLocale = "en" | "fa" | "ps";
export type BookingStatus = "pending" | "confirmed" | "rejected" | "completed";

type Json =
  string | number | boolean | null | Json[] | { [key: string]: Json | undefined };

export type Database = {
  public: {
    Tables: {
      business_applications: {
        Row: {
          id: string;
          user_id: string;
          business_name: string;
          contact_details: string;
          notes: string;
          status: string;
          reviewed_by: string | null;
          reviewed_at: string | null;
          created_at: string;
        };
        Insert: {
          user_id: string;
          business_name: string;
          contact_details: string;
          notes?: string;
        };
        Update: never;
        Relationships: [];
      };
      business_accounts: {
        Row: {
          user_id: string;
          active: boolean;
          expires_at: string | null;
          updated_by: string;
          updated_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      business_hotel_assignments: {
        Row: {
          user_id: string;
          hotel_id: string;
          assigned_by: string;
          created_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      business_hotel_requests: {
        Row: {
          id: string;
          user_id: string;
          hotel_id: string | null;
          request_type: string;
          details: string;
          status: string;
          review_note: string;
          reviewed_by: string | null;
          reviewed_at: string | null;
          created_at: string;
        };
        Insert: {
          user_id: string;
          hotel_id: string | null;
          request_type: string;
          details: string;
        };
        Update: never;
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          display_name: string;
          preferred_locale: AppLocale;
          created_at: string;
          updated_at: string;
        };
        Insert: { id?: string; display_name?: string; preferred_locale?: AppLocale };
        Update: { display_name?: string; preferred_locale?: AppLocale };
        Relationships: [];
      };
      administrator_users: {
        Row: { user_id: string; granted_by: string | null; granted_at: string };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      provinces: {
        Row: {
          id: number;
          slug: string;
          name_en: string;
          name_fa: string;
          name_ps: string;
          created_at: string;
          updated_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      cities: {
        Row: {
          id: number;
          province_id: number;
          slug: string;
          name_en: string;
          name_fa: string;
          name_ps: string;
          created_at: string;
          updated_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      hotels: {
        Row: {
          id: string;
          slug: string;
          city_id: number;
          star_rating: number;
          base_price_afn: number;
          max_guests: number;
          latitude: number | null;
          longitude: number | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          city_id: number;
          star_rating: number;
          base_price_afn: number;
          max_guests: number;
          latitude?: number | null;
          longitude?: number | null;
          is_active?: boolean;
        };
        Update: {
          slug?: string;
          city_id?: number;
          star_rating?: number;
          base_price_afn?: number;
          max_guests?: number;
          latitude?: number | null;
          longitude?: number | null;
          is_active?: boolean;
        };
        Relationships: [];
      };
      hotel_translations: {
        Row: {
          hotel_id: string;
          locale: AppLocale;
          title: string;
          summary: string;
          description: string;
          category: string;
          address: string | null;
        };
        Insert: {
          hotel_id: string;
          locale: AppLocale;
          title: string;
          summary: string;
          description: string;
          category: string;
          address?: string | null;
        };
        Update: {
          title?: string;
          summary?: string;
          description?: string;
          category?: string;
          address?: string | null;
        };
        Relationships: [];
      };
      amenities: {
        Row: {
          id: string;
          slug: string;
          name_en: string;
          name_fa: string;
          name_ps: string;
          created_at: string;
          updated_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      hotel_amenities: {
        Row: { hotel_id: string; amenity_id: string };
        Insert: { hotel_id: string; amenity_id: string };
        Update: never;
        Relationships: [];
      };
      hotel_images: {
        Row: {
          id: string;
          hotel_id: string;
          storage_path: string;
          alt_en: string;
          alt_fa: string;
          alt_ps: string;
          display_order: number;
          is_cover: boolean;
          created_at: string;
        };
        Insert: {
          hotel_id: string;
          storage_path: string;
          alt_en: string;
          alt_fa: string;
          alt_ps: string;
          display_order?: number;
          is_cover?: boolean;
        };
        Update: {
          alt_en?: string;
          alt_fa?: string;
          alt_ps?: string;
          display_order?: number;
          is_cover?: boolean;
        };
        Relationships: [];
      };
      attractions: {
        Row: {
          id: string;
          slug: string;
          city_id: number;
          latitude: number | null;
          longitude: number | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          city_id: number;
          latitude?: number | null;
          longitude?: number | null;
          is_active?: boolean;
        };
        Update: {
          slug?: string;
          city_id?: number;
          latitude?: number | null;
          longitude?: number | null;
          is_active?: boolean;
        };
        Relationships: [];
      };
      attraction_translations: {
        Row: {
          attraction_id: string;
          locale: AppLocale;
          title: string;
          summary: string;
          description: string;
          category: string;
        };
        Insert: {
          attraction_id: string;
          locale: AppLocale;
          title: string;
          summary: string;
          description: string;
          category: string;
        };
        Update: {
          title?: string;
          summary?: string;
          description?: string;
          category?: string;
        };
        Relationships: [];
      };
      attraction_images: {
        Row: {
          id: string;
          attraction_id: string;
          storage_path: string;
          alt_en: string;
          alt_fa: string;
          alt_ps: string;
          display_order: number;
          is_cover: boolean;
          created_at: string;
        };
        Insert: {
          attraction_id: string;
          storage_path: string;
          alt_en: string;
          alt_fa: string;
          alt_ps: string;
          display_order?: number;
          is_cover?: boolean;
        };
        Update: {
          alt_en?: string;
          alt_fa?: string;
          alt_ps?: string;
          display_order?: number;
          is_cover?: boolean;
        };
        Relationships: [];
      };
      availability_blocks: {
        Row: {
          id: string;
          hotel_id: string;
          check_in: string;
          check_out: string;
          note: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          hotel_id: string;
          check_in: string;
          check_out: string;
          note?: string | null;
          created_by?: string | null;
        };
        Update: {
          hotel_id?: string;
          check_in?: string;
          check_out?: string;
          note?: string | null;
        };
        Relationships: [];
      };
      bookings: {
        Row: {
          id: string;
          hotel_id: string;
          user_id: string;
          guest_name: string;
          contact_email: string;
          contact_phone: string | null;
          guest_count: number;
          check_in: string;
          check_out: string;
          status: BookingStatus;
          rejection_reason: string | null;
          request_token: string;
          created_at: string;
          updated_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      favorites: {
        Row: {
          id: string;
          user_id: string;
          hotel_id: string | null;
          attraction_id: string | null;
          created_at: string;
        };
        Insert: { user_id: string; hotel_id?: string; attraction_id?: string };
        Update: never;
        Relationships: [];
      };
      reviews: {
        Row: {
          id: string;
          booking_id: string;
          hotel_id: string;
          user_id: string;
          rating: number;
          title: string | null;
          body: string | null;
          is_visible: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      contact_inquiries: {
        Row: {
          id: string;
          user_id: string | null;
          sender_name: string;
          sender_email: string;
          message: string;
          status: "new" | "in_progress" | "closed";
          admin_note: string | null;
          created_at: string;
        };
        Insert: {
          user_id?: string | null;
          sender_name: string;
          sender_email: string;
          message: string;
        };
        Update: { status?: "new" | "in_progress" | "closed"; admin_note?: string | null };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      review_business_application: {
        Args: { p_id: string; p_approve: boolean; p_expires_at?: string | null };
        Returns: undefined;
      };
      grant_new_business_account: {
        Args: { p_user_id: string };
        Returns: undefined;
      };
      set_business_access: {
        Args: { p_user_id: string; p_active: boolean; p_expires_at?: string | null };
        Returns: undefined;
      };
      review_business_hotel_request: {
        Args: {
          p_id: string;
          p_approve: boolean;
          p_note?: string;
          p_created_hotel_id?: string | null;
        };
        Returns: undefined;
      };
      save_hotel: {
        Args: {
          p_id: string | null;
          p_listing: Json;
          p_translations: Json;
          p_amenities: string[];
        };
        Returns: string;
      };
      set_hotel_published: {
        Args: { p_hotel_id: string; p_active: boolean };
        Returns: string;
      };
      save_hotel_image: {
        Args: { p_hotel_id: string; p_image_id: string | null; p_metadata: Json };
        Returns: string;
      };
      delete_hotel_image: {
        Args: { p_hotel_id: string; p_image_id: string };
        Returns: string;
      };
      confirm_booking: {
        Args: { p_booking_id: string };
        Returns: Database["public"]["Tables"]["bookings"]["Row"];
      };
      reject_booking: {
        Args: { p_booking_id: string; p_reason?: string | null };
        Returns: Database["public"]["Tables"]["bookings"]["Row"];
      };
      complete_booking: {
        Args: { p_booking_id: string };
        Returns: Database["public"]["Tables"]["bookings"]["Row"];
      };
      create_booking_request: {
        Args: {
          p_hotel_id: string;
          p_check_in: string;
          p_check_out: string;
          p_guest_count: number;
          p_guest_name: string;
          p_contact_email: string;
          p_contact_phone: string | null;
          p_request_token: string;
        };
        Returns: Database["public"]["Tables"]["bookings"]["Row"];
      };
      get_hotel_unavailable_ranges: {
        Args: { p_hotel_id: string; p_start: string; p_end: string };
        Returns: Array<{ check_in: string; check_out: string }>;
      };
      set_favorite: {
        Args: { p_kind: string; p_listing_id: string; p_is_favorite: boolean };
        Returns: boolean;
      };
      create_completed_stay_review: {
        Args: { p_booking_id: string; p_rating: number; p_title: string; p_body: string };
        Returns: Database["public"]["Tables"]["reviews"]["Row"];
      };
      create_contact_inquiry: {
        Args: {
          p_name: string;
          p_email: string;
          p_message: string;
          p_honeypot: string | null;
        };
        Returns: string | null;
      };
    };
    Enums: { app_locale: AppLocale; booking_status: BookingStatus };
    CompositeTypes: Record<string, never>;
  };
};
