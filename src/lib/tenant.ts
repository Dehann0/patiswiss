import type { CSSProperties } from "react";
import { createAnonSupabaseClient } from "@/lib/supabase-anon";
import { isSupabaseConfigured } from "@/lib/env-config";
import { BUSINESS } from "@/lib/business";
import { RESTAURANT_ASSETS_BUCKET } from "@/lib/storage-buckets";
import {
  DEFAULT_PRIMARY_COLOR,
  DEFAULT_SECONDARY_COLOR,
  PATISWISS_BUSINESS_ID,
  type TenantContext,
} from "@/types/tenant";

export const TENANT_LICENSE_BLOCKED_MESSAGE =
  "İşletme Hizmet Dışı - Bu restoranın QR menü lisansı pasife alınmıştır.";

export function normalizeSlug(slug: string): string {
  return slug.trim().toLocaleLowerCase("tr-TR");
}

/**
 * video_url → bucket root'taki ham dosya adi.
 * stock/ ve restaurant-assets/ eklerini temizler (bucket'ta alt klasor yok).
 */
export function cleanStockVideoFileName(raw: string | null | undefined): string {
  let value = String(raw ?? "").trim();
  if (!value) return "";

  const marker = `/storage/v1/object/public/${RESTAURANT_ASSETS_BUCKET}/`;
  const markerIdx = value.toLowerCase().indexOf(marker.toLowerCase());
  if (markerIdx !== -1) {
    value = value.slice(markerIdx + marker.length);
  }

  value = value.split("?")[0]?.split("#")[0] ?? value;
  value = value.replace(/^\/+/, "");

  // Ornek: restaurant-assets/kafe.mp4 veya .../restaurant-assets/stock/kafe.mp4
  value = value.replace(/^restaurant-assets\//i, "");
  while (/^stock\//i.test(value)) {
    value = value.replace(/^stock\//i, "");
  }

  // Tam URL'de kalan path segmentlerinden sadece dosya adi
  const fileName = value.split("/").pop() ?? value;
  return fileName.trim();
}

export function buildStockVideoPublicUrl(fileNameOrPath: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const fileName = cleanStockVideoFileName(fileNameOrPath);
  if (!base || !fileName) return "";
  // Videolar restaurant-assets root'unda: .../restaurant-assets/kafe-kahve.mp4
  return `${base.replace(/\/$/, "")}/storage/v1/object/public/${RESTAURANT_ASSETS_BUCKET}/${fileName}`;
}

/**
 * Resolves video_url values that may be:
 * - full http(s) URL (stock/ iceriyorsa duzeltilir)
 * - local public path (/videos/...)
 * - bare filename (kafe-kahve.mp4) veya stock/kafe-kahve.mp4
 */
export function resolveTenantVideoUrl(raw: string | null | undefined): string {
  const value = String(raw ?? "").trim();
  if (!value) return "";

  // Yerel public path (Supabase degil)
  if (value.startsWith("/") && !/restaurant-assets/i.test(value)) {
    return value;
  }

  // Supabase storage URL veya ham dosya adi → her zaman root public URL
  if (
    /^https?:\/\//i.test(value) &&
    !new RegExp(
      `/storage/v1/object/public/${RESTAURANT_ASSETS_BUCKET}/`,
      "i",
    ).test(value)
  ) {
    // Baska CDN / harici tam URL
    return value;
  }

  return buildStockVideoPublicUrl(value);
}

export function resolveTenantLogoUrl(raw: string | null | undefined): string {
  const value = String(raw ?? "").trim();
  if (!value) return BUSINESS.logoPath;
  return value;
}

export function themeVars(primary?: string, secondary?: string) {
  const primaryColor =
    String(primary ?? "").trim() || DEFAULT_PRIMARY_COLOR;
  const secondaryColor =
    String(secondary ?? "").trim() || DEFAULT_SECONDARY_COLOR;

  return {
    ["--brand" as string]: primaryColor,
    ["--brand-secondary" as string]: secondaryColor,
    ["--brand-soft" as string]: `${primaryColor}22`,
  } as CSSProperties;
}

function parseIsActive(value: unknown): boolean {
  if (value === false || value === 0 || value === "false" || value === "0") {
    return false;
  }
  if (value === true || value === 1 || value === "true" || value === "1") {
    return true;
  }
  // Kolon yoksa / belirsizse menü açık kalsın
  return true;
}

export function isTenantLicenseActive(tenant: TenantContext): boolean {
  return tenant.isActive !== false;
}

function toPhoneHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  if (!digits) return "";
  if (digits.startsWith("+")) return `tel:${digits}`;
  if (digits.startsWith("0")) return `tel:+9${digits}`;
  return `tel:${digits}`;
}

function fallbackPatiswissTenant(slug = "patiswiss"): TenantContext {
  // Sadece DB/config yokken Patiswiss acilisi icin; diger dukkanlara uygulanmaz
  return {
    businessId: PATISWISS_BUSINESS_ID,
    name: BUSINESS.name,
    slug,
    logoUrl: BUSINESS.logoPath,
    videoUrl: BUSINESS.videoPath,
    phone: "",
    phoneHref: "",
    address: "",
    description: "",
    mapsUrl: "",
    instagramUrl: "",
    primaryColor: DEFAULT_PRIMARY_COLOR,
    secondaryColor: DEFAULT_SECONDARY_COLOR,
    isActive: true,
    openingHours: [],
    serviceHours: [],
  };
}

function mapTenantRow(
  business: {
    id?: unknown;
    name?: unknown;
    slug?: unknown;
  },
  settings: Record<string, unknown> | null,
): TenantContext {
  const slug = String(business.slug ?? "").trim() || "menu";
  const phone = String(settings?.phone ?? "").trim();

  return {
    businessId: String(business.id ?? ""),
    name: String(business.name ?? "").trim() || slug,
    slug,
    logoUrl: resolveTenantLogoUrl(String(settings?.logo_url ?? "")),
    videoUrl: resolveTenantVideoUrl(String(settings?.video_url ?? "")),
    phone,
    phoneHref: toPhoneHref(phone),
    // Patiswiss sabit metinlerine ASLA dusme — bos ise modal gizler
    address: String(settings?.address ?? "").trim(),
    description: String(settings?.description ?? "").trim(),
    mapsUrl: String(settings?.maps_url ?? "").trim(),
    instagramUrl: String(settings?.instagram_url ?? "").trim(),
    primaryColor:
      String(settings?.primary_color ?? "").trim() || DEFAULT_PRIMARY_COLOR,
    secondaryColor:
      String(settings?.secondary_color ?? "").trim() || DEFAULT_SECONDARY_COLOR,
    isActive: parseIsActive(settings?.is_active),
    openingHours: [],
    serviceHours: [],
  };
}

export async function loadTenantBySlug(
  slugInput: string,
): Promise<TenantContext | null> {
  const slug = normalizeSlug(slugInput);
  if (!slug) return null;

  try {
    if (!isSupabaseConfigured()) {
      return slug === "patiswiss" ? fallbackPatiswissTenant(slug) : null;
    }

    const supabase = createAnonSupabaseClient();

    // Dükkanı slug ile bul (lisans kilidi restaurant_settings.is_active'ten gelir)
    const { data: business, error: businessError } = await supabase
      .from("businesses")
      .select("id, name, slug, is_active")
      .eq("slug", slug)
      .maybeSingle();

    if (businessError) {
      console.error("loadTenantBySlug business error:", businessError.message);
      return slug === "patiswiss" ? fallbackPatiswissTenant(slug) : null;
    }

    if (!business) {
      return slug === "patiswiss" ? fallbackPatiswissTenant(slug) : null;
    }

    const { data: settings, error: settingsError } = await supabase
      .from("restaurant_settings")
      .select(
        "business_id, logo_url, video_url, phone, address, description, primary_color, secondary_color, maps_url, instagram_url, is_active",
      )
      .eq("business_id", business.id)
      .maybeSingle();

    if (settingsError) {
      // is_active / theme kolonlari henuz yoksa core alanlarla dene
      const retry = await supabase
        .from("restaurant_settings")
        .select("business_id, logo_url, video_url, phone, address, description")
        .eq("business_id", business.id)
        .maybeSingle();

      if (retry.error) {
        console.error("loadTenantBySlug settings error:", retry.error.message);
      }

      return mapTenantRow(
        business,
        (retry.data as Record<string, unknown>) ?? null,
      );
    }

    return mapTenantRow(
      business,
      (settings as Record<string, unknown>) ?? null,
    );
  } catch (error) {
    console.error("loadTenantBySlug failed:", error);
    return slug === "patiswiss" ? fallbackPatiswissTenant(slug) : null;
  }
}
