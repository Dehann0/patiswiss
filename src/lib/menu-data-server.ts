import { createServerSupabaseClient } from "@/lib/supabase-server";
import { isSupabaseConfigured } from "@/lib/env-config";
import { mapProductToMenuItem } from "@/lib/product-mapper";
import { mapPublicCategoryBanners } from "@/lib/category-banner-utils";
import type { PublicCategoryBanner } from "@/types/banner";
import type { MenuItem } from "@/types/menu";
import type { Product } from "@/types/product";

export async function fetchMenuItemsServer(
  businessId?: string,
): Promise<MenuItem[]> {
  try {
    if (!isSupabaseConfigured()) return [];

    const supabase = await createServerSupabaseClient();
    let query = supabase
      .from("products")
      .select("*")
      .eq("status", true)
      .order("created_at", { ascending: true });

    if (businessId) {
      query = query.eq("business_id", businessId);
    }

    const { data, error } = await query;

    if (error) {
      if (
        businessId &&
        /business_id|column|schema cache/i.test(error.message)
      ) {
        const fallback = await supabase
          .from("products")
          .select("*")
          .eq("status", true)
          .order("created_at", { ascending: true });

        if (fallback.error) {
          console.error(
            "Supabase menu fetch error (server):",
            fallback.error.message,
          );
          return [];
        }

        return ((fallback.data ?? []) as Product[]).map(mapProductToMenuItem);
      }

      console.error("Supabase menu fetch error (server):", error.message);
      return [];
    }

    return ((data ?? []) as Product[]).map(mapProductToMenuItem);
  } catch (error) {
    console.error("fetchMenuItemsServer failed:", error);
    return [];
  }
}

export async function fetchCategoryBannersServer(
  businessId?: string,
): Promise<PublicCategoryBanner[]> {
  try {
    if (!isSupabaseConfigured()) return [];

    const supabase = await createServerSupabaseClient();
    let query = supabase
      .from("category_banners")
      .select("category_name, image_url, description")
      .order("category_name", { ascending: true });

    if (businessId) {
      query = query.eq("business_id", businessId);
    }

    const { data, error } = await query;

    if (error) {
      if (
        businessId &&
        /business_id|column|schema cache/i.test(error.message)
      ) {
        const fallback = await supabase
          .from("category_banners")
          .select("category_name, image_url, description")
          .order("category_name", { ascending: true });

        if (fallback.error) {
          console.error(
            "Category banners fetch error (server):",
            fallback.error.message,
          );
          return [];
        }

        return mapPublicCategoryBanners(fallback.data ?? []);
      }

      console.error("Category banners fetch error (server):", error.message);
      return [];
    }

    return mapPublicCategoryBanners(data ?? []);
  } catch (error) {
    console.error("fetchCategoryBannersServer failed:", error);
    return [];
  }
}
