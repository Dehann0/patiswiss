import type { MenuItem } from "@/types/menu";
import { mapProductToMenuItem } from "@/lib/product-mapper";
import { createClient, requireAuthSession } from "@/lib/supabase";
import { isSupabaseConfigured } from "@/lib/env-config";
import { CATEGORY_BANNERS_BUCKET } from "@/lib/storage-buckets";
import {
  extractUniqueSubCategoriesForBanners,
  normalizeCategoryKey,
} from "@/lib/category-utils";
import { mapPublicCategoryBanners } from "@/lib/category-banner-utils";
import type { CategoryBanner, PublicCategoryBanner } from "@/types/banner";
import type { Product } from "@/types/product";

export async function fetchMenuItems(
  businessId?: string,
): Promise<MenuItem[]> {
  try {
    if (!isSupabaseConfigured()) return [];

    const supabase = createClient();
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
          console.error("Supabase menu fetch error:", fallback.error.message);
          return [];
        }

        return ((fallback.data ?? []) as Product[]).map(mapProductToMenuItem);
      }

      console.error("Supabase menu fetch error:", error.message);
      return [];
    }

    return ((data ?? []) as Product[]).map(mapProductToMenuItem);
  } catch (error) {
    console.error("fetchMenuItems failed:", error);
    return [];
  }
}

export async function fetchAllProducts(
  businessId?: string,
): Promise<Product[]> {
  try {
    const { supabase } = await requireAuthSession();
    let query = supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (businessId) {
      query = query.eq("business_id", businessId);
    }

    const { data, error } = await query;

    if (error) {
      // business_id kolonu henuz yoksa eski tek-dukkan davranisina dus
      if (
        businessId &&
        /business_id|column|schema cache/i.test(error.message)
      ) {
        const fallback = await supabase
          .from("products")
          .select("*")
          .order("created_at", { ascending: false });

        if (fallback.error) throw new Error(fallback.error.message);
        return (fallback.data ?? []) as Product[];
      }

      throw new Error(error.message);
    }

    return (data ?? []) as Product[];
  } catch (error) {
    console.error("fetchAllProducts failed:", error);
    throw error;
  }
}

export async function createProduct(
  payload: ReturnType<
    typeof import("@/lib/product-mapper").formDataToPayload
  >,
  businessId?: string,
) {
  try {
    const { supabase } = await requireAuthSession();
    const insertPayload = businessId
      ? { ...payload, business_id: businessId }
      : payload;

    const { data, error } = await supabase
      .from("products")
      .insert(insertPayload)
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return data as Product;
  } catch (error) {
    console.error("createProduct failed:", error);
    throw error;
  }
}

export async function updateProduct(
  id: string,
  payload: ReturnType<
    typeof import("@/lib/product-mapper").formDataToPayload
  >,
) {
  try {
    const { supabase } = await requireAuthSession();
    const { data, error } = await supabase
      .from("products")
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return data as Product;
  } catch (error) {
    console.error("updateProduct failed:", error);
    throw error;
  }
}

export async function deleteProduct(id: string) {
  try {
    const { supabase } = await requireAuthSession();
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) throw new Error(error.message);
  } catch (error) {
    console.error("deleteProduct failed:", error);
    throw error;
  }
}

export async function toggleProductStatus(id: string, status: boolean) {
  try {
    const { supabase } = await requireAuthSession();
    const { data, error } = await supabase
      .from("products")
      .update({ status })
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return data as Product;
  } catch (error) {
    console.error("toggleProductStatus failed:", error);
    throw error;
  }
}

export async function uploadProductImage(
  file: File,
  businessId?: string,
): Promise<string> {
  try {
    const { supabase, session } = await requireAuthSession();
    const { compressImageToWebp } = await import("@/lib/image-compress");
    const blob = await compressImageToWebp(file);
    const folder = businessId || session.user.id;
    const fileName = `${folder}/${Date.now()}.webp`;

    const { error } = await supabase.storage
      .from("product-images")
      .upload(fileName, blob, {
        contentType: "image/webp",
        upsert: false,
        cacheControl: "3600",
      });

    if (error) {
      if (error.message.includes("row-level security")) {
        throw new Error(
          "Storage izni yok. Supabase SQL Editor'de supabase/fix-rls.sql dosyasini calistirin.",
        );
      }
      throw new Error(error.message);
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("product-images").getPublicUrl(fileName);

    return publicUrl;
  } catch (error) {
    console.error("uploadProductImage failed:", error);
    throw error;
  }
}

export async function fetchCategoryBanners(): Promise<PublicCategoryBanner[]> {
  try {
    if (!isSupabaseConfigured()) return [];

    const supabase = createClient();
    const { data, error } = await supabase
      .from("category_banners")
      .select("category_name, image_url, description")
      .order("category_name", { ascending: true });

    if (error) {
      console.error("Category banners fetch error:", error.message);
      return [];
    }

    return mapPublicCategoryBanners(data ?? []);
  } catch (error) {
    console.error("fetchCategoryBanners failed:", error);
    return [];
  }
}

export async function fetchAllCategoryBannersAdmin(
  businessId?: string,
): Promise<CategoryBanner[]> {
  try {
    const { supabase } = await requireAuthSession();
    let query = supabase
      .from("category_banners")
      .select(
        "category_name, image_url, description, id, created_at, updated_at, business_id",
      )
      .order("updated_at", { ascending: false });

    if (businessId) {
      query = query.eq("business_id", businessId);
    }

    const { data, error } = await query;

    if (error) throw new Error(error.message);

    return (data ?? []).map((row) => ({
      ...row,
      category_name: String(row.category_name ?? "").trim(),
      image_url: String(row.image_url ?? "").trim(),
      description: String(row.description ?? "").trim(),
      business_id: row.business_id ? String(row.business_id) : null,
    })) as CategoryBanner[];
  } catch (error) {
    console.error("fetchAllCategoryBannersAdmin failed:", error);
    throw error;
  }
}

export async function fetchUniqueSubCategoriesForBanners(
  businessId?: string,
): Promise<string[]> {
  try {
    const products = await fetchAllProducts(businessId);
    return extractUniqueSubCategoriesForBanners(products);
  } catch (error) {
    console.error("fetchUniqueSubCategoriesForBanners failed:", error);
    return [];
  }
}

export async function uploadCategoryBannerImage(
  file: File,
  businessId?: string,
): Promise<string> {
  try {
    const { supabase, session } = await requireAuthSession();
    const { compressBannerImageToWebp } = await import("@/lib/image-compress");
    const blob = await compressBannerImageToWebp(file);
    const folder = businessId || session.user.id;
    const fileName = `${folder}/banner-${Date.now()}.webp`;

    const { error } = await supabase.storage
      .from(CATEGORY_BANNERS_BUCKET)
      .upload(fileName, blob, {
        contentType: "image/webp",
        upsert: false,
        cacheControl: "86400",
      });

    if (error) {
      if (/bucket not found/i.test(error.message)) {
        throw new Error(
          `Storage bucket "${CATEGORY_BANNERS_BUCKET}" bulunamadi. Supabase SQL Editor'de supabase/category-banners.sql dosyasini calistirin.`,
        );
      }
      throw new Error(error.message);
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(CATEGORY_BANNERS_BUCKET).getPublicUrl(fileName);

    return publicUrl;
  } catch (error) {
    console.error("uploadCategoryBannerImage failed:", error);
    throw error;
  }
}

export async function upsertCategoryBanner(
  categoryName: string,
  imageUrl: string,
  description = "",
  businessId?: string,
): Promise<CategoryBanner> {
  try {
    const { supabase } = await requireAuthSession();
    const normalized = categoryName.trim().toLocaleUpperCase("tr-TR");

    const payload: Record<string, string> = {
      category_name: normalized,
      image_url: imageUrl,
      description: description.trim(),
    };

    if (businessId) {
      payload.business_id = businessId;
    }

    const { data, error } = await supabase
      .from("category_banners")
      .upsert(payload, {
        onConflict: businessId ? "business_id,category_name" : "category_name",
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return data as CategoryBanner;
  } catch (error) {
    console.error("upsertCategoryBanner failed:", error);
    throw error;
  }
}

export async function deleteCategoryBanner(id: string): Promise<void> {
  try {
    const { supabase } = await requireAuthSession();
    const { error } = await supabase
      .from("category_banners")
      .delete()
      .eq("id", id);

    if (error) throw new Error(error.message);
  } catch (error) {
    console.error("deleteCategoryBanner failed:", error);
    throw error;
  }
}

export async function cleanupEmptyCategoryBanners(
  products: Product[],
  businessId?: string,
): Promise<void> {
  try {
    const banners = await fetchAllCategoryBannersAdmin(businessId);
    const activeSubCategories = new Set<string>();

    for (const product of products ?? []) {
      if (!product.status) continue;

      const subCategory = String(product.sub_category ?? "").trim();
      if (!subCategory) continue;

      activeSubCategories.add(normalizeCategoryKey(subCategory));
    }

    await Promise.all(
      banners
        .filter(
          (banner) =>
            !activeSubCategories.has(normalizeCategoryKey(banner.category_name)),
        )
        .map((banner) => deleteCategoryBanner(banner.id)),
    );
  } catch (error) {
    console.error("cleanupEmptyCategoryBanners failed:", error);
  }
}
