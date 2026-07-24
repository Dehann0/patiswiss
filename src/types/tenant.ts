export const PATISWISS_BUSINESS_ID =
  "00000000-0000-4000-8000-000000000001";

export const DEFAULT_PRIMARY_COLOR = "#4c7a70";
export const DEFAULT_SECONDARY_COLOR = "#8fd0c2";

export interface Business {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface RestaurantSettings {
  business_id: string;
  logo_url: string;
  video_url: string;
  phone: string;
  address: string;
  description: string;
  primary_color: string;
  secondary_color: string;
  maps_url: string;
  instagram_url: string;
  is_active: boolean;
  updated_at?: string;
}

export interface AdminBusinessMembership {
  business_id: string;
  role: string;
  business: Business;
}

/** Fully resolved tenant payload for public menu rendering. */
export interface TenantContext {
  businessId: string;
  name: string;
  slug: string;
  logoUrl: string;
  videoUrl: string;
  phone: string;
  phoneHref: string;
  address: string;
  description: string;
  mapsUrl: string;
  instagramUrl: string;
  primaryColor: string;
  secondaryColor: string;
  /** Per-tenant license: restaurant_settings.is_active */
  isActive: boolean;
  /** DB'den gelirse gösterilir; yoksa Bilgi modalinda gizlenir */
  openingHours?: ReadonlyArray<{ day: string; hours: string }>;
  serviceHours?: ReadonlyArray<{ day: string; hours: string }>;
}

export const STOCK_VIDEO_OPTIONS = [
  { label: "Döner", fileName: "doner.mp4" },
  { label: "Kahvaltı", fileName: "kahvalti.mp4" },
  { label: "Pide / Pizza", fileName: "pide-pizza.mp4" },
  { label: "Steakhouse", fileName: "steakhouse.mp4" },
  { label: "Tatlı / Pasta", fileName: "tatli-pasta.mp4" },
  { label: "Patiswiss Giriş", fileName: "patiwiss-giris.mp4" },
] as const;
