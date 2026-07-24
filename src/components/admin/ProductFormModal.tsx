"use client";

import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { StatusToggle } from "@/components/admin/StatusToggle";
import { formDataToPayload } from "@/lib/product-mapper";
import { normalizeDecimalInput } from "@/lib/utils";
import {
  createProduct,
  updateProduct,
} from "@/lib/menu-data";
import {
  extractUniqueSubCategoriesForMainCategory,
  normalizeCategoryKey,
} from "@/lib/category-utils";
import { MAIN_CATEGORIES } from "@/types/menu";
import type { Product, ProductFormData } from "@/types/product";
import { PRODUCT_TAGS } from "@/types/product";
import toast from "react-hot-toast";

interface ProductFormModalProps {
  isOpen: boolean;
  initialData?: ProductFormData;
  productId?: string;
  products?: Product[];
  businessId?: string;
  onClose: () => void;
  onSaved: () => void;
}

const NEW_SUB_CATEGORY_VALUE = "__NEW__";

const emptyForm = (): ProductFormData => ({
  name: "",
  price: "",
  discounted_price: "",
  main_category: "YİYECEKLER",
  sub_category: "TATLI",
  description: "",
  tag: "",
  calories: "",
  prep_time: "",
  image_url: "",
  status: true,
});

export function ProductFormModal({
  isOpen,
  initialData,
  productId,
  products = [],
  businessId,
  onClose,
  onSaved,
}: ProductFormModalProps) {
  const [form, setForm] = useState<ProductFormData>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [subCategoryMode, setSubCategoryMode] = useState<"select" | "custom">(
    "select",
  );
  const isEditing = Boolean(productId);

  const subCategoryOptions = useMemo(() => {
    const fromProducts = extractUniqueSubCategoriesForMainCategory(
      products,
      form.main_category,
    );
    const unique = new Set(fromProducts);

    const current = normalizeCategoryKey(form.sub_category);
    if (current) unique.add(current);

    return [...unique].sort((a, b) => a.localeCompare(b, "tr-TR"));
  }, [products, form.main_category, form.sub_category]);

  useEffect(() => {
    if (!isOpen) return;

    const nextForm = initialData ?? emptyForm();
    setForm(nextForm);

    const options = extractUniqueSubCategoriesForMainCategory(
      products,
      nextForm.main_category,
    );
    const normalizedSub = normalizeCategoryKey(nextForm.sub_category);
    const existsInList = options.some(
      (option) => normalizeCategoryKey(option) === normalizedSub,
    );

    setSubCategoryMode(existsInList || !normalizedSub ? "select" : "custom");
  }, [isOpen, initialData, products]);

  useEffect(() => {
    if (!isOpen || subCategoryMode === "custom") return;

    setForm((current) => {
      const normalizedCurrent = normalizeCategoryKey(current.sub_category);
      const stillValid = subCategoryOptions.some(
        (option) => normalizeCategoryKey(option) === normalizedCurrent,
      );

      if (stillValid || subCategoryOptions.length === 0) {
        return current;
      }

      return {
        ...current,
        sub_category: subCategoryOptions[0] ?? "",
      };
    });
  }, [form.main_category, isOpen, subCategoryMode, subCategoryOptions]);

  if (!isOpen) return null;

  const updateField = <K extends keyof ProductFormData>(
    key: K,
    value: ProductFormData[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!form.name.trim()) {
      toast.error("Urun adi zorunludur.");
      return;
    }

    if (!form.sub_category.trim()) {
      toast.error("Alt kategori zorunludur.");
      return;
    }

    setSaving(true);
    try {
      const payload = formDataToPayload({
        ...form,
        sub_category: normalizeCategoryKey(form.sub_category),
      });

      if (isEditing && productId) {
        await updateProduct(productId, payload);
        toast.success(`🎉 ${form.name} basariyla guncellendi!`);
      } else {
        await createProduct(payload, businessId);
        toast.success(`🎉 ${form.name} basariyla eklendi!`);
      }

      onSaved();
      onClose();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Kayit islemi basarisiz.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="animate-slide-up flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
          <div>
            <h2 className="text-xl font-bold text-neutral-900">
              {isEditing ? "Urunu Duzenle" : "Yeni Urun Ekle"}
            </h2>
            <p className="text-sm text-neutral-500">
              Menu kartlari bu bilgilerle guncellenir.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-4 overflow-y-auto px-6 py-5"
        >
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Urun Adi</span>
            <input
              value={form.name}
              onChange={(event) => updateField("name", event.target.value)}
              className="w-full rounded-2xl border border-neutral-200 px-4 py-3 outline-none focus:border-[#4c7a70]"
              placeholder="Orn: BAKLAVA"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Fiyat</span>
              <input
                type="text"
                inputMode="decimal"
                value={form.price}
                onChange={(event) =>
                  updateField("price", normalizeDecimalInput(event.target.value))
                }
                className="w-full rounded-2xl border border-neutral-200 px-4 py-3 outline-none focus:border-[#4c7a70]"
                placeholder="450"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">
                Indirimli Fiyat
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={form.discounted_price}
                onChange={(event) =>
                  updateField(
                    "discounted_price",
                    normalizeDecimalInput(event.target.value),
                  )
                }
                className="w-full rounded-2xl border border-neutral-200 px-4 py-3 outline-none focus:border-[#4c7a70]"
                placeholder="Bos birakilabilir"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">
                Ana Kategori
              </span>
              <select
                value={form.main_category}
                onChange={(event) =>
                  updateField(
                    "main_category",
                    event.target.value as ProductFormData["main_category"],
                  )
                }
                className="w-full rounded-2xl border border-neutral-200 px-4 py-3 outline-none focus:border-[#4c7a70]"
              >
                {MAIN_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">
                Alt Kategori
              </span>
              {subCategoryMode === "custom" ? (
                <div className="space-y-2">
                  <input
                    value={form.sub_category}
                    onChange={(event) =>
                      updateField("sub_category", event.target.value)
                    }
                    className="w-full rounded-2xl border border-neutral-200 px-4 py-3 outline-none focus:border-[#4c7a70]"
                    placeholder="Yeni alt kategori adi (Orn: TATLI)"
                  />
                  {subCategoryOptions.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setSubCategoryMode("select")}
                      className="text-xs font-medium text-[#4c7a70] hover:underline"
                    >
                      Mevcut listeden sec
                    </button>
                  ) : null}
                </div>
              ) : (
                <select
                  value={
                    subCategoryOptions.some(
                      (option) =>
                        normalizeCategoryKey(option) ===
                        normalizeCategoryKey(form.sub_category),
                    )
                      ? form.sub_category
                      : subCategoryOptions[0] ?? ""
                  }
                  onChange={(event) => {
                    if (event.target.value === NEW_SUB_CATEGORY_VALUE) {
                      setSubCategoryMode("custom");
                      updateField("sub_category", "");
                      return;
                    }

                    updateField("sub_category", event.target.value);
                  }}
                  className="w-full rounded-2xl border border-neutral-200 px-4 py-3 outline-none focus:border-[#4c7a70]"
                >
                  {subCategoryOptions.length === 0 ? (
                    <option value="">Alt kategori secin</option>
                  ) : (
                    subCategoryOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))
                  )}
                  <option value={NEW_SUB_CATEGORY_VALUE}>+ Yeni Ekle</option>
                </select>
              )}
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Aciklamasi</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              className="w-full rounded-2xl border border-neutral-200 px-4 py-3 outline-none focus:border-[#4c7a70]"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Etiket</span>
              <select
                value={form.tag}
                onChange={(event) => updateField("tag", event.target.value)}
                className="w-full rounded-2xl border border-neutral-200 px-4 py-3 outline-none focus:border-[#4c7a70]"
              >
                {PRODUCT_TAGS.map((tag) => (
                  <option key={tag || "empty"} value={tag}>
                    {tag || "Etiket yok"}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Kalori</span>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  value={form.calories}
                  onChange={(event) =>
                    updateField("calories", event.target.value.replace(/\D/g, ""))
                  }
                  className="w-full rounded-2xl border border-neutral-200 px-4 py-3 pr-14 outline-none focus:border-[#4c7a70]"
                  placeholder="250"
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-neutral-400">
                  kcal
                </span>
              </div>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">
                Hazirlanma Suresi
              </span>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  value={form.prep_time}
                  onChange={(event) =>
                    updateField("prep_time", event.target.value.replace(/\D/g, ""))
                  }
                  className="w-full rounded-2xl border border-neutral-200 px-4 py-3 pr-12 outline-none focus:border-[#4c7a70]"
                  placeholder="15"
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-neutral-400">
                  DK
                </span>
              </div>
            </label>
          </div>

          <div>
            <span className="mb-2 block text-sm font-medium">Urun Fotografi</span>
            <ImageUploader
              value={form.image_url}
              businessId={businessId}
              onChange={(url) => updateField("image_url", url)}
            />
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-neutral-100 bg-neutral-50 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-neutral-900">Durum</p>
              <p className="text-xs text-neutral-500">
                Pasif urunler musteri menusunde gorunmez.
              </p>
            </div>
            <StatusToggle
              active={form.status}
              onChange={(status) => updateField("status", status)}
            />
          </div>
        </form>

        <div className="border-t border-neutral-100 px-6 py-4">
          <button
            type="button"
            disabled={saving}
            onClick={handleSubmit}
            className="w-full rounded-2xl bg-[#4c7a70] py-3.5 text-sm font-semibold text-white hover:bg-[#3f675f] disabled:opacity-60"
          >
            {saving ? "Kaydediliyor..." : isEditing ? "Guncelle" : "Urunu Kaydet"}
          </button>
        </div>
      </div>
    </div>
  );
}
