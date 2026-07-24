"use client";

import { useCallback, useEffect, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import {
  fetchRestaurantSettings,
  listStockVideos,
  uploadRestaurantLogo,
  upsertRestaurantSettings,
} from "@/lib/admin-tenant";
import { StatusToggle } from "@/components/admin/StatusToggle";
import type { RestaurantSettings } from "@/types/tenant";

interface RestaurantSettingsAdminProps {
  businessId: string;
  businessName: string;
  isActive: boolean;
}

export function RestaurantSettingsAdmin({
  businessId,
  businessName,
  isActive,
}: RestaurantSettingsAdminProps) {
  const [settings, setSettings] = useState<RestaurantSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [stockVideos, setStockVideos] = useState<
    Array<{ label: string; fileName: string; url: string }>
  >([]);

  const loadSettings = useCallback(async () => {
    if (!businessId) return;

    setLoading(true);
    try {
      const [settingsData, videos] = await Promise.all([
        fetchRestaurantSettings(businessId),
        listStockVideos(),
      ]);
      setSettings(settingsData);
      setStockVideos(videos);
    } catch (error) {
      console.error("loadSettings failed:", error);
      toast.error(
        error instanceof Error ? error.message : "Ayarlar yuklenemedi.",
      );
    } finally {
      setLoading(false);
    }
  }, [businessId]);

  useEffect(() => {
    if (!isActive || !businessId) return;
    void loadSettings();
  }, [isActive, businessId, loadSettings]);

  const updateField = <K extends keyof RestaurantSettings>(
    key: K,
    value: RestaurantSettings[K],
  ) => {
    setSettings((current) =>
      current ? { ...current, [key]: value } : current,
    );
  };

  const handleLogoUpload = async (file: File | undefined) => {
    if (!file?.type.startsWith("image/") || !businessId) {
      toast.error("Gecerli bir logo secin.");
      return;
    }

    setUploadingLogo(true);
    try {
      const url = await uploadRestaurantLogo(businessId, file);
      updateField("logo_url", url);
      toast.success("Logo yuklendi.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Logo yuklenemedi.");
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSave = async () => {
    if (!settings || !businessId) return;

    setSaving(true);
    try {
      const saved = await upsertRestaurantSettings(businessId, {
        logo_url: settings.logo_url,
        video_url: settings.video_url,
        phone: settings.phone,
        address: settings.address,
        description: settings.description,
        primary_color: settings.primary_color,
        secondary_color: settings.secondary_color,
        maps_url: settings.maps_url,
        instagram_url: settings.instagram_url,
        is_active: settings.is_active,
      });
      setSettings(saved);
      toast.success(`${businessName} ayarlari kaydedildi.`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Ayarlar kaydedilemedi.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return (
      <section className="flex min-h-[320px] items-center justify-center rounded-3xl border border-neutral-200 bg-white">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#4c7a70] border-t-transparent" />
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-neutral-900">Dukkan Ayarlari</h2>
        <p className="mt-1 text-sm text-neutral-500">
          {businessName} icin logo, stok video, lisans ve iletisim bilgilerini
          yonet.
        </p>
      </div>

      <div className="mb-5 flex items-center justify-between rounded-2xl border border-neutral-100 bg-neutral-50 px-4 py-3">
        <div>
          <p className="text-sm font-medium text-neutral-900">
            QR Menu Lisansi
          </p>
          <p className="text-xs text-neutral-500">
            Kapaliysa musteri menusu kilit ekrani gosterir.
          </p>
        </div>
        <StatusToggle
          active={settings.is_active !== false}
          onChange={(active) => updateField("is_active", active)}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div>
          <span className="mb-1.5 block text-sm font-medium">Logo</span>
          <div
            onClick={() => document.getElementById("restaurant-logo")?.click()}
            className="relative cursor-pointer rounded-2xl border-2 border-dashed border-neutral-200 bg-neutral-50 p-4 transition hover:border-[#4c7a70]/50"
          >
            {settings.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={settings.logo_url}
                alt={`${businessName} logo`}
                className="mx-auto h-28 w-auto max-w-full object-contain"
              />
            ) : (
              <div className="flex min-h-28 flex-col items-center justify-center text-neutral-500">
                <ImagePlus className="mb-2 h-8 w-8" />
                <p className="text-sm font-medium">Logo yukle</p>
              </div>
            )}
            {uploadingLogo ? (
              <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/40">
                <Loader2 className="h-8 w-8 animate-spin text-white" />
              </div>
            ) : null}
          </div>
          <input
            id="restaurant-logo"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => void handleLogoUpload(event.target.files?.[0])}
          />
        </div>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">
            Stok Giris Videosu
          </span>
          <select
            value={settings.video_url}
            onChange={(event) => updateField("video_url", event.target.value)}
            className="w-full rounded-2xl border border-neutral-200 px-4 py-3 outline-none focus:border-[#4c7a70]"
          >
            <option value="">Video secilmedi</option>
            {stockVideos.map((video) => (
              <option key={video.fileName} value={video.url}>
                {video.label} ({video.fileName})
              </option>
            ))}
          </select>
          {settings.video_url ? (
            <p className="mt-2 truncate text-xs text-neutral-400">
              {settings.video_url}
            </p>
          ) : null}
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Telefon</span>
          <input
            value={settings.phone}
            onChange={(event) => updateField("phone", event.target.value)}
            className="w-full rounded-2xl border border-neutral-200 px-4 py-3 outline-none focus:border-[#4c7a70]"
            placeholder="0432 222 22 02"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Ana Renk</span>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={settings.primary_color || "#4c7a70"}
              onChange={(event) =>
                updateField("primary_color", event.target.value)
              }
              className="h-12 w-14 cursor-pointer rounded-xl border border-neutral-200 bg-white p-1"
            />
            <input
              value={settings.primary_color}
              onChange={(event) =>
                updateField("primary_color", event.target.value)
              }
              className="w-full rounded-2xl border border-neutral-200 px-4 py-3 outline-none focus:border-[#4c7a70]"
              placeholder="#4c7a70"
            />
          </div>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Ikincil Renk</span>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={settings.secondary_color || "#8fd0c2"}
              onChange={(event) =>
                updateField("secondary_color", event.target.value)
              }
              className="h-12 w-14 cursor-pointer rounded-xl border border-neutral-200 bg-white p-1"
            />
            <input
              value={settings.secondary_color}
              onChange={(event) =>
                updateField("secondary_color", event.target.value)
              }
              className="w-full rounded-2xl border border-neutral-200 px-4 py-3 outline-none focus:border-[#4c7a70]"
              placeholder="#8fd0c2"
            />
          </div>
        </label>

        <label className="block lg:col-span-2">
          <span className="mb-1.5 block text-sm font-medium">Adres</span>
          <textarea
            rows={2}
            value={settings.address}
            onChange={(event) => updateField("address", event.target.value)}
            className="w-full resize-none rounded-2xl border border-neutral-200 px-4 py-3 outline-none focus:border-[#4c7a70]"
          />
        </label>

        <label className="block lg:col-span-2">
          <span className="mb-1.5 block text-sm font-medium">Aciklama</span>
          <textarea
            rows={3}
            value={settings.description}
            onChange={(event) => updateField("description", event.target.value)}
            className="w-full resize-none rounded-2xl border border-neutral-200 px-4 py-3 outline-none focus:border-[#4c7a70]"
          />
        </label>
      </div>

      <button
        type="button"
        disabled={saving || uploadingLogo}
        onClick={() => void handleSave()}
        className="mt-5 w-full rounded-2xl bg-[#4c7a70] py-3 text-sm font-semibold text-white hover:bg-[#3f675f] disabled:opacity-60 sm:w-auto sm:px-8"
      >
        {saving ? "Kaydediliyor..." : "Ayarlari Kaydet"}
      </button>
    </section>
  );
}
