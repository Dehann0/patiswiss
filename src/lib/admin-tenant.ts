import { requireAuthSession } from "@/lib/supabase";
import { RESTAURANT_ASSETS_BUCKET } from "@/lib/storage-buckets";
import { buildStockVideoPublicUrl } from "@/lib/tenant";
import {
  DEFAULT_PRIMARY_COLOR,
  DEFAULT_SECONDARY_COLOR,
  PATISWISS_BUSINESS_ID,
  STOCK_VIDEO_OPTIONS,
  type AdminBusinessMembership,
  type Business,
  type RestaurantSettings,
} from "@/types/tenant";

const SELECTED_BUSINESS_KEY = "patiswiss_selected_business_id";

export function getStoredBusinessId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(SELECTED_BUSINESS_KEY);
  } catch {
    return null;
  }
}

export function setStoredBusinessId(businessId: string) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SELECTED_BUSINESS_KEY, businessId);
  } catch {
    // ignore
  }
}

function mapBusiness(row: Record<string, unknown>): Business {
  return {
    id: String(row.id ?? ""),
    name: String(row.name ?? "").trim() || "Dükkan",
    slug: String(row.slug ?? "").trim(),
    is_active: Boolean(row.is_active ?? true),
    created_at: row.created_at ? String(row.created_at) : undefined,
    updated_at: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function fetchAdminBusinesses(): Promise<AdminBusinessMembership[]> {
  try {
    const { supabase, session } = await requireAuthSession();

    const { data: memberships, error: membershipError } = await supabase
      .from("admin_businesses")
      .select("business_id, role, businesses(*)")
      .eq("user_id", session.user.id);

    if (!membershipError && memberships && memberships.length > 0) {
      return memberships
        .map((row) => {
          const businessRaw = Array.isArray(row.businesses)
            ? row.businesses[0]
            : row.businesses;

          if (!businessRaw) return null;

          return {
            business_id: String(row.business_id),
            role: String(row.role ?? "admin"),
            business: mapBusiness(businessRaw as Record<string, unknown>),
          } satisfies AdminBusinessMembership;
        })
        .filter((item): item is AdminBusinessMembership => Boolean(item));
    }

    // Membership yoksa tum dukkanlari listele (kurulum / tek admin senaryosu)
    const { data: businesses, error } = await supabase
      .from("businesses")
      .select("*")
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (error) {
      console.error("fetchAdminBusinesses failed:", error.message);
      return [
        {
          business_id: PATISWISS_BUSINESS_ID,
          role: "admin",
          business: {
            id: PATISWISS_BUSINESS_ID,
            name: "Patiswiss",
            slug: "patiswiss",
            is_active: true,
          },
        },
      ];
    }

    if (!businesses || businesses.length === 0) {
      return [
        {
          business_id: PATISWISS_BUSINESS_ID,
          role: "admin",
          business: {
            id: PATISWISS_BUSINESS_ID,
            name: "Patiswiss",
            slug: "patiswiss",
            is_active: true,
          },
        },
      ];
    }

    return businesses.map((row) => ({
      business_id: String(row.id),
      role: "admin",
      business: mapBusiness(row as Record<string, unknown>),
    }));
  } catch (error) {
    console.error("fetchAdminBusinesses failed:", error);
    return [
      {
        business_id: PATISWISS_BUSINESS_ID,
        role: "admin",
        business: {
          id: PATISWISS_BUSINESS_ID,
          name: "Patiswiss",
          slug: "patiswiss",
          is_active: true,
        },
      },
    ];
  }
}

export async function fetchRestaurantSettings(
  businessId: string,
): Promise<RestaurantSettings> {
  try {
    const { supabase } = await requireAuthSession();
    const { data, error } = await supabase
      .from("restaurant_settings")
      .select("*")
      .eq("business_id", businessId)
      .maybeSingle();

    if (error) throw new Error(error.message);

    if (!data) {
      return {
        business_id: businessId,
        logo_url: "",
        video_url: "",
        phone: "",
        address: "",
        description: "",
        primary_color: DEFAULT_PRIMARY_COLOR,
        secondary_color: DEFAULT_SECONDARY_COLOR,
        maps_url: "",
        instagram_url: "",
        is_active: true,
      };
    }

    return {
      business_id: String(data.business_id),
      logo_url: String(data.logo_url ?? ""),
      video_url: String(data.video_url ?? ""),
      phone: String(data.phone ?? ""),
      address: String(data.address ?? ""),
      description: String(data.description ?? ""),
      primary_color:
        String(data.primary_color ?? "").trim() || DEFAULT_PRIMARY_COLOR,
      secondary_color:
        String(data.secondary_color ?? "").trim() || DEFAULT_SECONDARY_COLOR,
      maps_url: String(data.maps_url ?? ""),
      instagram_url: String(data.instagram_url ?? ""),
      is_active: data.is_active !== false,
      updated_at: data.updated_at ? String(data.updated_at) : undefined,
    };
  } catch (error) {
    console.error("fetchRestaurantSettings failed:", error);
    throw error;
  }
}

/**
 * Dükkan sahibi ayar güncellemesi.
 * is_active (lisans) ve video_url KASITLI olarak yazılmaz — sadece Süper Admin yönetir.
 */
export async function upsertRestaurantSettings(
  businessId: string,
  payload: Partial<
    Pick<
      RestaurantSettings,
      | "logo_url"
      | "phone"
      | "address"
      | "description"
      | "primary_color"
      | "secondary_color"
      | "maps_url"
      | "instagram_url"
    >
  >,
): Promise<RestaurantSettings> {
  try {
    const { supabase } = await requireAuthSession();

    // Güvenlik: is_active ve video_url istemciden asla yazılmaz
    const brandingPayload = {
      logo_url: payload.logo_url ?? "",
      phone: payload.phone ?? "",
      address: payload.address ?? "",
      description: payload.description ?? "",
      primary_color: payload.primary_color ?? DEFAULT_PRIMARY_COLOR,
      secondary_color: payload.secondary_color ?? DEFAULT_SECONDARY_COLOR,
      maps_url: payload.maps_url ?? "",
      instagram_url: payload.instagram_url ?? "",
      updated_at: new Date().toISOString(),
    };

    const { data: updated, error: updateError } = await supabase
      .from("restaurant_settings")
      .update(brandingPayload)
      .eq("business_id", businessId)
      .select("*")
      .maybeSingle();

    if (updateError) throw new Error(updateError.message);

    let data = updated;

    if (!data) {
      const { data: inserted, error: insertError } = await supabase
        .from("restaurant_settings")
        .insert({
          business_id: businessId,
          ...brandingPayload,
          video_url: "",
          is_active: true,
        })
        .select("*")
        .single();

      if (insertError) throw new Error(insertError.message);
      data = inserted;
    }

    return {
      business_id: String(data.business_id),
      logo_url: String(data.logo_url ?? ""),
      video_url: String(data.video_url ?? ""),
      phone: String(data.phone ?? ""),
      address: String(data.address ?? ""),
      description: String(data.description ?? ""),
      primary_color:
        String(data.primary_color ?? "").trim() || DEFAULT_PRIMARY_COLOR,
      secondary_color:
        String(data.secondary_color ?? "").trim() || DEFAULT_SECONDARY_COLOR,
      maps_url: String(data.maps_url ?? ""),
      instagram_url: String(data.instagram_url ?? ""),
      is_active: data.is_active !== false,
      updated_at: data.updated_at ? String(data.updated_at) : undefined,
    };
  } catch (error) {
    console.error("upsertRestaurantSettings failed:", error);
    throw error;
  }
}

export async function uploadRestaurantLogo(
  businessId: string,
  file: File,
): Promise<string> {
  try {
    const { supabase, session } = await requireAuthSession();
    const { compressImageToWebp } = await import("@/lib/image-compress");
    const blob = await compressImageToWebp(file);
    const fileName = `${businessId}/logo-${session.user.id}-${Date.now()}.webp`;

    const { error } = await supabase.storage
      .from(RESTAURANT_ASSETS_BUCKET)
      .upload(fileName, blob, {
        contentType: "image/webp",
        upsert: true,
        cacheControl: "3600",
      });

    if (error) {
      if (/bucket not found/i.test(error.message)) {
        throw new Error(
          `Storage bucket "${RESTAURANT_ASSETS_BUCKET}" bulunamadi. supabase/multi-tenant-admin.sql dosyasini calistirin.`,
        );
      }
      throw new Error(error.message);
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(RESTAURANT_ASSETS_BUCKET).getPublicUrl(fileName);

    return publicUrl;
  } catch (error) {
    console.error("uploadRestaurantLogo failed:", error);
    throw error;
  }
}

export function buildStockVideoUrl(fileName: string): string {
  const clean = String(fileName ?? "")
    .trim()
    .replace(/^\/+/, "")
    .replace(/^stock\//i, "");
  return buildStockVideoPublicUrl(clean ? `stock/${clean}` : "");
}

export async function listStockVideos(): Promise<
  Array<{ label: string; fileName: string; url: string }>
> {
  try {
    const { supabase } = await requireAuthSession();
    const { data, error } = await supabase.storage
      .from(RESTAURANT_ASSETS_BUCKET)
      .list("stock", { limit: 100 });

    if (error || !data) {
      return STOCK_VIDEO_OPTIONS.map((item) => ({
        label: item.label,
        fileName: item.fileName,
        url: buildStockVideoUrl(item.fileName),
      }));
    }

    const mp4Files = data
      .map((item) => item.name)
      .filter((name) => /\.mp4$/i.test(name));

    if (mp4Files.length === 0) {
      return STOCK_VIDEO_OPTIONS.map((item) => ({
        label: item.label,
        fileName: item.fileName,
        url: buildStockVideoUrl(item.fileName),
      }));
    }

    return mp4Files.map((fileName) => {
      const known = STOCK_VIDEO_OPTIONS.find(
        (item) => item.fileName.toLowerCase() === fileName.toLowerCase(),
      );

      return {
        label: known?.label ?? fileName.replace(/\.mp4$/i, ""),
        fileName,
        url: buildStockVideoUrl(fileName),
      };
    });
  } catch (error) {
    console.error("listStockVideos failed:", error);
    return STOCK_VIDEO_OPTIONS.map((item) => ({
      label: item.label,
      fileName: item.fileName,
      url: buildStockVideoUrl(item.fileName),
    }));
  }
}
