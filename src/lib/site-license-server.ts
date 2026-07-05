import { createAnonSupabaseClient } from "@/lib/supabase-anon";
import { isSupabaseConfigured } from "@/lib/env-config";
import {
  DEFAULT_SITE_LICENSE,
  FALLBACK_WARNING_MESSAGE,
  type SiteLicense,
} from "@/types/site-license";

function parseIsActive(value: unknown): boolean {
  if (value === false || value === 0 || value === "false" || value === "0") {
    return false;
  }

  if (value === true || value === 1 || value === "true" || value === "1") {
    return true;
  }

  return true;
}

function mapLicenseRow(data: {
  id?: unknown;
  is_active?: unknown;
  warning_message?: unknown;
}): SiteLicense {
  return {
    id: Number(data.id ?? 1),
    is_active: parseIsActive(data.is_active),
    warning_message:
      String(data.warning_message ?? "").trim() || FALLBACK_WARNING_MESSAGE,
  };
}

export async function fetchSiteLicenseServer(): Promise<SiteLicense> {
  try {
    if (!isSupabaseConfigured()) {
      return DEFAULT_SITE_LICENSE;
    }

    const supabase = createAnonSupabaseClient();
    const { data, error } = await supabase
      .from("site_license")
      .select("id, is_active, warning_message")
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      console.error("fetchSiteLicenseServer failed:", error.message);
      return DEFAULT_SITE_LICENSE;
    }

    if (!data) {
      console.error(
        "fetchSiteLicenseServer: site_license satiri okunamadi. supabase/site-license.sql dosyasini calistirin.",
      );
      return DEFAULT_SITE_LICENSE;
    }

    return mapLicenseRow(data);
  } catch (error) {
    console.error("fetchSiteLicenseServer failed:", error);
    return DEFAULT_SITE_LICENSE;
  }
}