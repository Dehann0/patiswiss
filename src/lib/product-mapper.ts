import type { MenuItem } from "@/types/menu";
import type { Product, ProductFormData } from "@/types/product";
import {
  extractNumericValue,
  formatCaloriesForStorage,
  formatPrepTimeForStorage,
  parseDecimalInput,
} from "@/lib/utils";

export function mapProductToMenuItem(product: Product): MenuItem {
  const price = String(product.price ?? "");
  const discounted = product.discounted_price
    ? String(product.discounted_price)
    : "";

  return {
    ID: product.id,
    ANA_KATEGORI: product.main_category,
    ALT_KATEGORI: product.sub_category,
    AD: product.name,
    FIYAT: price,
    INDIRIMLI_FIYAT: discounted,
    HAZIRLANMA_SURESI: product.prep_time ?? "",
    ACIKLAMA: product.description ?? "",
    RESIM_URL: product.image_url ?? "",
    ETIKET: product.tag ?? "",
    KALORI: product.calories ?? "",
    "ÜRÜN ADI": product.name,
    "ÜRÜN FOTOĞRAFI": product.image_url ?? "",
    "FİYAT": price,
    "ANA KATEGORİ": product.main_category,
    "ALT KATEGORİ": product.sub_category,
    "AÇIKLAMASI": product.description ?? "",
    "ETİKET": product.tag ?? "",
    "İndirimli Fiyat": discounted,
    "Hazırlanma Süresi": product.prep_time ?? "",
    "Kalori (Örnek olarak 380 kcal)": product.calories ?? "",
    Durum: product.status ? "TRUE" : "FALSE",
  };
}

export function mapProductToFormData(product: Product): ProductFormData {
  return {
    name: product.name,
    price: String(product.price ?? ""),
    discounted_price: product.discounted_price
      ? String(product.discounted_price)
      : "",
    main_category: product.main_category as ProductFormData["main_category"],
    sub_category: product.sub_category,
    description: product.description ?? "",
    tag: product.tag ?? "",
    calories: extractNumericValue(product.calories),
    prep_time: extractNumericValue(product.prep_time),
    image_url: product.image_url ?? "",
    status: product.status,
  };
}

export function formDataToPayload(form: ProductFormData) {
  const price = parseDecimalInput(form.price);
  const discounted = parseDecimalInput(form.discounted_price);
  const discountedValue = discounted > 0 ? discounted : null;

  let tag = form.tag.trim();
  if (discountedValue && !tag) {
    tag = "İNDİRİMLİ";
  }

  return {
    name: form.name.trim(),
    price,
    discounted_price: discountedValue,
    main_category: form.main_category,
    sub_category: form.sub_category.trim().toLocaleUpperCase("tr-TR"),
    description: form.description.trim(),
    image_url: form.image_url.trim(),
    tag: tag || null,
    calories: formatCaloriesForStorage(form.calories),
    prep_time: formatPrepTimeForStorage(form.prep_time),
    status: form.status,
  };
}
