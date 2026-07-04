"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { StatusToggle } from "@/components/admin/StatusToggle";
import { formDataToPayload } from "@/lib/product-mapper";
import { normalizeDecimalInput } from "@/lib/utils";
import {
  createProduct,
  updateProduct,
} from "@/lib/menu-data";
import { MAIN_CATEGORIES } from "@/types/menu";
import type { ProductFormData } from "@/types/product";
import { PRODUCT_TAGS, SUB_CATEGORY_SUGGESTIONS } from "@/types/product";
import toast from "react-hot-toast";

interface ProductFormModalProps {
  isOpen: boolean;
  initialData?: ProductFormData;
  productId?: string;
  onClose: () => void;
  onSaved: () => void;
}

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
  onClose,
  onSaved,
}: ProductFormModalProps) {
  const [form, setForm] = useState<ProductFormData>(emptyForm());
  const [saving, setSaving] = useState(false);
  const isEditing = Boolean(productId);

  useEffect(() => {
    if (isOpen) {
      setForm(initialData ?? emptyForm());
    }
  }, [isOpen, initialData]);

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

    setSaving(true);
    try {
      const payload = formDataToPayload(form);

      if (isEditing && productId) {
        await updateProduct(productId, payload);
        toast.success(`🎉 ${form.name} basariyla guncellendi!`);
      } else {
        await createProduct(payload);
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
              <input
                list="sub-category-options"
                value={form.sub_category}
                onChange={(event) =>
                  updateField("sub_category", event.target.value)
                }
                className="w-full rounded-2xl border border-neutral-200 px-4 py-3 outline-none focus:border-[#4c7a70]"
                placeholder="Orn: TATLI"
              />
              <datalist id="sub-category-options">
                {SUB_CATEGORY_SUGGESTIONS.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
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
