import { createServerSupabaseClient } from "@/lib/supabase-server";
import { isSupabaseConfigured } from "@/lib/env-config";
import { mapProductToMenuItem } from "@/lib/product-mapper";
import { mapPublicCategoryBanners } from "@/lib/category-banner-utils";
import type { PublicCategoryBanner } from "@/types/banner";
import type { MenuItem } from "@/types/menu";
import type { Product } from "@/types/product";

export async function fetchMenuItemsServer(): Promise<MenuItem[]> {
  try {
    if (!isSupabaseConfigured()) return [];

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("status", true)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Supabase menu fetch error (server):", error.message);
      return [];
    }

    return ((data ?? []) as Product[]).map(mapProductToMenuItem);
  } catch (error) {
    console.error("fetchMenuItemsServer failed:", error);
    return [];
  }
}

export async function fetchCategoryBannersServer(): Promise<
  PublicCategoryBanner[]
> {
  try {
    if (!isSupabaseConfigured()) return [];

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("category_banners")
      .select("category_name, image_url, description")
      .order("category_name", { ascending: true });

    if (error) {
      console.error("Category banners fetch error (server):", error.message);
      return [];
    }

    return mapPublicCategoryBanners(data ?? []);
  } catch (error) {
    console.error("fetchCategoryBannersServer failed:", error);
    return [];
  }
}
