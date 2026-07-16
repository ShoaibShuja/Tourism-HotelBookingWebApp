// Generated contract placeholder. Regenerate with `pnpm supabase:types` after linking a project.
// It intentionally mirrors the checked-in migrations so application queries remain typed before a local project exists.
export type AppLocale = "en" | "fa" | "ps";
export type BookingStatus = "pending" | "confirmed" | "rejected" | "completed";

export type Database = {
  public: {
    Tables: {
      profiles: { Row: { id: string; display_name: string; preferred_locale: AppLocale; created_at: string; updated_at: string }; Insert: { id?: string; display_name?: string; preferred_locale?: AppLocale }; Update: { display_name?: string; preferred_locale?: AppLocale } };
      administrator_users: { Row: { user_id: string; granted_by: string | null; granted_at: string }; Insert: never; Update: never };
      provinces: { Row: { id: number; slug: string; name_en: string; name_fa: string; name_ps: string; created_at: string; updated_at: string }; Insert: never; Update: never };
      cities: { Row: { id: number; province_id: number; slug: string; name_en: string; name_fa: string; name_ps: string; created_at: string; updated_at: string }; Insert: never; Update: never };
      hotels: { Row: { id: string; slug: string; city_id: number; star_rating: number; base_price_afn: number; max_guests: number; latitude: number | null; longitude: number | null; is_active: boolean; created_at: string; updated_at: string }; Insert: never; Update: never };
      hotel_translations: { Row: { hotel_id: string; locale: AppLocale; title: string; summary: string; description: string; category: string; address: string | null }; Insert: never; Update: never };
      amenities: { Row: { id: string; slug: string; name_en: string; name_fa: string; name_ps: string; created_at: string; updated_at: string }; Insert: never; Update: never };
      hotel_amenities: { Row: { hotel_id: string; amenity_id: string }; Insert: never; Update: never };
      hotel_images: { Row: { id: string; hotel_id: string; storage_path: string; alt_en: string; alt_fa: string; alt_ps: string; display_order: number; is_cover: boolean; created_at: string }; Insert: never; Update: never };
      attractions: { Row: { id: string; slug: string; city_id: number; latitude: number | null; longitude: number | null; is_active: boolean; created_at: string; updated_at: string }; Insert: never; Update: never };
      attraction_translations: { Row: { attraction_id: string; locale: AppLocale; title: string; summary: string; description: string; category: string }; Insert: never; Update: never };
      attraction_images: { Row: { id: string; attraction_id: string; storage_path: string; alt_en: string; alt_fa: string; alt_ps: string; display_order: number; is_cover: boolean; created_at: string }; Insert: never; Update: never };
      bookings: { Row: { id: string; hotel_id: string; user_id: string; guest_name: string; contact_email: string; contact_phone: string | null; guest_count: number; check_in: string; check_out: string; status: BookingStatus; rejection_reason: string | null; request_token: string; created_at: string; updated_at: string }; Insert: never; Update: never };
      favorites: { Row: { id: string; user_id: string; hotel_id: string | null; attraction_id: string | null; created_at: string }; Insert: { user_id: string; hotel_id?: string; attraction_id?: string }; Update: never };
      reviews: { Row: { id: string; booking_id: string; hotel_id: string; user_id: string; rating: number; title: string | null; body: string | null; is_visible: boolean; created_at: string; updated_at: string }; Insert: never; Update: never };
      contact_inquiries: { Row: { id: string; user_id: string | null; sender_name: string; sender_email: string; message: string; created_at: string }; Insert: { user_id?: string | null; sender_name: string; sender_email: string; message: string }; Update: never };
    };
    Views: Record<string, never>;
    Functions: { confirm_booking: { Args: { p_booking_id: string }; Returns: Database["public"]["Tables"]["bookings"]["Row"] }; create_booking_request: { Args: { p_hotel_id: string; p_check_in: string; p_check_out: string; p_guest_count: number; p_guest_name: string; p_contact_email: string; p_contact_phone: string | null; p_request_token: string }; Returns: Database["public"]["Tables"]["bookings"]["Row"] }; get_hotel_unavailable_ranges: { Args: { p_hotel_id: string; p_start: string; p_end: string }; Returns: Array<{ check_in: string; check_out: string }> } };
    Enums: { app_locale: AppLocale; booking_status: BookingStatus };
    CompositeTypes: Record<string, never>;
  };
};
