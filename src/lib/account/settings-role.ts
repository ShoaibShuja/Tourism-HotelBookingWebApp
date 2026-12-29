export function settingsRole(
  administrator: boolean,
  business: { active: boolean; expires_at: string | null } | null,
  now = new Date(),
): "admin" | "business" | "traveler" {
  if (administrator) return "admin";
  return business?.active && (!business.expires_at || new Date(business.expires_at) > now)
    ? "business"
    : "traveler";
}
