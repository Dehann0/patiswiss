"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import {
  extractUniqueSubCategoriesForBanners,
  normalizeCategoryKey,
} from "@/lib/category-utils";
import {
  deleteCategoryBanner,
  fetchAllCategoryBannersAdmin,
  uploadCategoryBannerImage,
  upsertCategoryBanner,
} from "@/lib/menu-data";
import { getBannerImageUrl } from "@/lib/utils";
import type { CategoryBanner } from "@/types/banner";
import type { Product } from "@/types/product";

interface CategoryBannerAdminProps {
  products: Product[];
  productsLoading: boolean;
  isActive: boolean;
  businessId?: string;
}

export function CategoryBannerAdmin({
  products,
  productsLoading,
  isActive,
  businessId,
}: CategoryBannerAdminProps) {
  const [banners, setBanners] = useState<CategoryBanner[]>([]);
  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [bannersLoading, setBannersLoading] = useState(true);
  const [deletingBannerId, setDeletingBannerId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const subCategories = useMemo(
    () => extractUniqueSubCategoriesForBanners(products),
    [products],
  );

  const loadBanners = useCallback(async () => {
    setBannersLoading(true);
    setError(null);

    try {
      const bannerData = await fetchAllCategoryBannersAdmin(businessId);
      setBanners(bannerData);
    } catch (loadError) {
      const message =
        loadError instanceof Error
          ? loadError.message
          : "Afişler yuklenemedi.";
      setError(message);
      toast.error(message);
    } finally {
      setBannersLoading(false);
    }
  }, [businessId]);

  useEffect(() => {
    if (!isActive) return;
    void loadBanners();
  }, [isActive, loadBanners]);

  useEffect(() => {
    setCategoryName((current) => {
      if (current && subCategories.includes(current)) return current;
      return subCategories[0] ?? "";
    });
  }, [subCategories]);

  useEffect(() => {
    if (!categoryName) {
      setDescription("");
      setImageUrl("");
      return;
    }

    const existing = banners.find(
      (banner) =>
        normalizeCategoryKey(banner.category_name) ===
        normalizeCategoryKey(categoryName),
    );

    setDescription(existing?.description ?? "");
    setImageUrl("");
  }, [categoryName, banners]);

  const existingBanner = useMemo(
    () =>
      banners.find(
        (banner) =>
          normalizeCategoryKey(banner.category_name) ===
          normalizeCategoryKey(categoryName),
      ),
    [banners, categoryName],
  );

  const previewImageUrl =
    imageUrl || existingBanner?.image_url
      ? getBannerImageUrl(imageUrl || existingBanner?.image_url)
      : "";

  const handleFile = async (file: File | undefined) => {
    if (!file?.type.startsWith("image/")) {
      toast.error("Gecerli bir resim secin.");
      return;
    }

    setUploading(true);
    try {
      const url = await uploadCategoryBannerImage(file, businessId);
      setImageUrl(url);
      toast.success("Yuksek kalite afis yuklendi (1920px / WebP 0.95).");
    } catch (uploadError) {
      toast.error(
        uploadError instanceof Error ? uploadError.message : "Afiş yuklenemedi.",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteBanner = async (banner: CategoryBanner) => {
    const confirmed = window.confirm(
      `"${banner.category_name}" afisini silmek istediginize emin misiniz?`,
    );
    if (!confirmed) return;

    setDeletingBannerId(banner.id);
    try {
      await deleteCategoryBanner(banner.id);
      toast.success(`${banner.category_name} afisi silindi.`);

      if (
        normalizeCategoryKey(categoryName) ===
        normalizeCategoryKey(banner.category_name)
      ) {
        setDescription("");
        setImageUrl("");
      }

      await loadBanners();
    } catch (deleteError) {
      toast.error(
        deleteError instanceof Error
          ? deleteError.message
          : "Afiş silinemedi.",
      );
    } finally {
      setDeletingBannerId(null);
    }
  };

  const handleSave = async () => {
    if (!categoryName) {
      toast.error("Kayitli alt kategori bulunamadi. Once urun ekleyin.");
      return;
    }

    const finalImageUrl = imageUrl.trim() || existingBanner?.image_url || "";
    if (!finalImageUrl) {
      toast.error("Once bir afis fotografi yukleyin.");
      return;
    }

    setSaving(true);
    try {
      await upsertCategoryBanner(
        categoryName,
        finalImageUrl,
        description,
        businessId,
      );
      toast.success(`🎉 ${categoryName} afisi kaydedildi!`);
      setImageUrl("");
      await loadBanners();
    } catch (saveError) {
      toast.error(saveError instanceof Error ? saveError.message : "Kayit basarisiz.");
    } finally {
      setSaving(false);
    }
  };

  const showInitialLoading =
    (productsLoading && products.length === 0) || (bannersLoading && isActive);

  if (showInitialLoading) {
    return (
      <section className="flex min-h-[320px] items-center justify-center rounded-3xl border border-neutral-200 bg-white">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#4c7a70] border-t-transparent" />
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-neutral-900">Kategori Afisleri</h2>
        <p className="mt-1 text-sm text-neutral-500">
          Alt kategoriler urun tablosundan otomatik gelir. Ana kategoriler
          (YİYECEKLER / İÇECEKLER) listede yer almaz.
        </p>
      </div>

      {error ? (
        <div className="mb-4 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {subCategories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-8 text-center">
          <p className="text-sm leading-relaxed text-neutral-600">
            Henuz afis yuklenecek alt kategori bulunamadi. Lutfen once urunler
            sekmesinden yeni urun ekleyin.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">
                Alt Kategori
              </span>
              <select
                value={categoryName}
                onChange={(event) => setCategoryName(event.target.value)}
                className="w-full rounded-2xl border border-neutral-200 px-4 py-3 outline-none focus:border-[#4c7a70]"
              >
                {subCategories.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">
                Kategori Aciklamasi
              </span>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={3}
                placeholder='Orn: "Gune taze ve ozenle hazirlanmis seceneklerle baslayin."'
                className="w-full resize-none rounded-2xl border border-neutral-200 px-4 py-3 text-sm outline-none focus:border-[#4c7a70]"
              />
            </label>

            <div className="lg:col-span-2">
              <span className="mb-1.5 block text-sm font-medium">
                Afiş Fotografi
              </span>
              <div
                onClick={() => document.getElementById("banner-file")?.click()}
                className="relative cursor-pointer rounded-2xl border-2 border-dashed border-neutral-200 bg-neutral-50 p-4 transition hover:border-[#4c7a70]/50"
              >
                {previewImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewImageUrl}
                    alt="Afiş onizleme"
                    loading="lazy"
                    decoding="async"
                    className="mx-auto h-36 w-full max-w-md rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex min-h-36 flex-col items-center justify-center text-neutral-500">
                    <ImagePlus className="mb-2 h-8 w-8" />
                    <p className="text-sm font-medium">Yuksek kalite afis yukle</p>
                    <p className="mt-1 text-xs text-neutral-400">
                      1920px · WebP 0.95 · bucket: category-banners
                    </p>
                  </div>
                )}
                {uploading ? (
                  <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/40">
                    <Loader2 className="h-8 w-8 animate-spin text-white" />
                  </div>
                ) : null}
              </div>
              <input
                id="banner-file"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => void handleFile(event.target.files?.[0])}
              />
            </div>
          </div>

          <button
            type="button"
            disabled={saving || uploading}
            onClick={() => void handleSave()}
            className="mt-4 w-full rounded-2xl bg-[#4c7a70] py-3 text-sm font-semibold text-white hover:bg-[#3f675f] disabled:opacity-60 sm:w-auto sm:px-8"
          >
            {saving ? "Kaydediliyor..." : "Afişi Kaydet"}
          </button>
        </>
      )}

      {banners.length > 0 ? (
        <div className="mt-8">
          <h3 className="mb-3 text-sm font-semibold text-neutral-700">
            Kayitli Afisler
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {banners.map((banner) => (
              <div
                key={banner.id}
                className="relative overflow-hidden rounded-2xl border border-neutral-100"
              >
                <button
                  type="button"
                  disabled={deletingBannerId === banner.id}
                  onClick={() => void handleDeleteBanner(banner)}
                  className="absolute left-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition hover:bg-red-600 disabled:opacity-60"
                  aria-label={`${banner.category_name} afisini sil`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getBannerImageUrl(banner.image_url)}
                  alt={banner.category_name}
                  loading="lazy"
                  decoding="async"
                  className="h-28 w-full object-cover"
                />
                <div className="px-3 py-2">
                  <p className="text-xs font-semibold text-neutral-700">
                    {banner.category_name}
                  </p>
                  {banner.description ? (
                    <p className="mt-1 line-clamp-2 text-[11px] text-neutral-500">
                      {banner.description}
                    </p>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
