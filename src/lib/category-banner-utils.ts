import { normalizeCategoryKey } from "@/lib/category-utils";
import { getBannerImageUrl } from "@/lib/utils";
import type { CategoryBannerMeta, PublicCategoryBanner } from "@/types/banner";

export function normalizePublicCategoryBanner(
  row: Partial<PublicCategoryBanner> & { category_name?: string | null },
): PublicCategoryBanner {
  return {
    category_name: String(row.category_name ?? "").trim(),
    image_url: String(row.image_url ?? "").trim(),
    description: String(row.description ?? "").trim(),
  };
}

export function mapPublicCategoryBanners(
  rows: ReadonlyArray<
    Partial<PublicCategoryBanner> & { category_name?: string | null }
  >,
): PublicCategoryBanner[] {
  return rows
    .map(normalizePublicCategoryBanner)
    .filter((row) => row.category_name.length > 0);
}

export function resolveBannerForCategory(
  banners: ReadonlyArray<PublicCategoryBanner>,
  categoryName: string,
): CategoryBannerMeta | undefined {
  if (!categoryName.trim()) return undefined;

  const targetKey = normalizeCategoryKey(categoryName);
  const banner = banners.find(
    (row) => normalizeCategoryKey(row.category_name) === targetKey,
  );

  if (!banner) return undefined;

  return {
    imageUrl: getBannerImageUrl(banner.image_url),
    description: banner.description,
  };
}
