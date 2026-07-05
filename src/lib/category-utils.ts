import type { MainCategory } from "@/types/menu";
import { MAIN_CATEGORIES } from "@/types/menu";

export function normalizeCategoryKey(value: string): string {
  return value.trim().toLocaleUpperCase("tr-TR");
}

const MAIN_CATEGORY_KEYS = new Set(
  MAIN_CATEGORIES.map((category) => normalizeCategoryKey(category)),
);

export function normalizeMainCategory(value: string): MainCategory | string {
  const normalized = normalizeCategoryKey(value).replace(/\s+/g, "");

  if (normalized.includes("YIYECEK") || normalized.includes("YİYECEK")) {
    return "YİYECEKLER";
  }
  if (
    normalized.includes("ICECEK") ||
    normalized.includes("İÇECEK") ||
    normalized.includes("ALKOL") ||
    normalized.includes("SIGNATURE") ||
    normalized.includes("IMZA") ||
    normalized.includes("NARGILE")
  ) {
    return "İÇECEKLER";
  }

  return normalizeCategoryKey(value);
}

export function matchesMainCategory(
  itemCategory: string,
  selectedCategory: MainCategory,
): boolean {
  return (
    normalizeCategoryKey(String(normalizeMainCategory(itemCategory))) ===
    normalizeCategoryKey(selectedCategory)
  );
}

export function matchesSubCategory(
  itemSubCategory: string,
  selectedSubCategory: string,
): boolean {
  return (
    normalizeCategoryKey(itemSubCategory) ===
    normalizeCategoryKey(selectedSubCategory)
  );
}

export function isProductActive(value: string | undefined): boolean {
  if (!value?.trim()) return false;

  const normalized = normalizeCategoryKey(value);

  return (
    normalized === "TRUE" ||
    normalized === "EVET" ||
    normalized === "1" ||
    normalized === "AKTIF" ||
    normalized === "ACTIVE"
  );
}

export function parsePriceValue(value: string | undefined): number {
  if (!value?.trim()) return 0;

  const normalized = value
    .replace(/[^\d,.-]/g, "")
    .replace(/\./g, "")
    .replace(",", ".");

  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function hasValidDiscount(
  originalPrice: string,
  discountedPrice: string,
): boolean {
  if (!discountedPrice?.trim()) return false;

  const discountValue = parsePriceValue(discountedPrice);
  return discountValue > 0;
}

export function getCategoryDescriptionKey(category: string): string {
  return normalizeCategoryKey(category);
}

export function extractUniqueSubCategoriesForBanners(
  products: ReadonlyArray<{ sub_category?: string | null }>,
): string[] {
  const unique = new Set<string>();

  for (const product of products) {
    const subCategory = String(product.sub_category ?? "").trim();
    if (!subCategory) continue;

    const normalized = normalizeCategoryKey(subCategory);
    if (MAIN_CATEGORY_KEYS.has(normalized)) continue;

    unique.add(normalized);
  }

  return [...unique].sort((a, b) => a.localeCompare(b, "tr-TR"));
}

export function extractUniqueSubCategoriesForMainCategory(
  products: ReadonlyArray<{
    main_category?: string | null;
    sub_category?: string | null;
  }>,
  mainCategory: MainCategory,
): string[] {
  const unique = new Set<string>();

  for (const product of products) {
    if (!matchesMainCategory(String(product.main_category ?? ""), mainCategory)) {
      continue;
    }

    const subCategory = String(product.sub_category ?? "").trim();
    if (!subCategory) continue;

    const normalized = normalizeCategoryKey(subCategory);
    if (MAIN_CATEGORY_KEYS.has(normalized)) continue;

    unique.add(normalized);
  }

  return [...unique].sort((a, b) => a.localeCompare(b, "tr-TR"));
}
