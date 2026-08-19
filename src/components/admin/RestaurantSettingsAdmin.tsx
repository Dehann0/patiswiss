"use client";

import { useCallback, useEffect, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import {
  fetchRestaurantSettings,
  uploadRestaurantLogo,
  upsertRestaurantSettings,
} from "@/lib/admin-tenant";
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

  const loadSettings = useCallback(async () => {
    if (!businessId) return;

    setLoading(true);
    try {
      const settingsData = await fetchRestaurantSettings(businessId);
      setSettings(settingsData);
    } catch (error) {
      console.error("loadSettings failed:", error);
      toast.error(
        error instanceof Error ? error.message : "Logo bilgisi yuklenemedi.",
      );
    } finally {
      setLoading(false);
    }
  }, [businessId]);

  useEffect(() => {
    if (!isActive || !businessId) return;
    void loadSettings();
  }, [isActive, businessId, loadSettings]);

  const handleLogoUpload = async (file: File | undefined) => {
    if (!file?.type.startsWith("image/") || !businessId) {
      toast.error("Gecerli bir logo secin.");
      return;
    }

    setUploadingLogo(true);
    try {
      const url = await uploadRestaurantLogo(businessId, file);
      setSettings((current) =>
        current ? { ...current, logo_url: url } : current,
      );
      toast.success("Logo yuklendi. Kaydetmeyi unutmayin.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Logo yuklenemedi.");
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSave = async () => {
    if (!settings || !businessId) return;

    if (!settings.logo_url?.trim()) {
      toast.error("Once bir logo secin veya yukleyin.");
      return;
    }

    setSaving(true);
    try {
      const saved = await upsertRestaurantSettings(businessId, {
        logo_url: settings.logo_url,
      });
      setSettings(saved);
      toast.success("Logo kaydedildi.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Logo kaydedilemedi.",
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
        <h2 className="text-xl font-bold text-neutral-900">Logo Yukleme</h2>
        <p className="mt-1 text-sm text-neutral-500">
          {businessName} icin menude gorunecek logoyu yukleyin.
        </p>
      </div>

      <div>
        <span className="mb-1.5 block text-sm font-medium">Logo</span>
        <div
          onClick={() => document.getElementById("restaurant-logo")?.click()}
          className="relative cursor-pointer rounded-2xl border-2 border-dashed border-neutral-200 bg-neutral-50 p-6 transition hover:border-[#4c7a70]/50"
        >
          {settings.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={settings.logo_url}
              alt={`${businessName} logo`}
              loading="lazy"
              decoding="async"
              className="mx-auto h-36 w-auto max-w-full object-contain"
            />
          ) : (
            <div className="flex min-h-36 flex-col items-center justify-center text-neutral-500">
              <ImagePlus className="mb-2 h-8 w-8" />
              <p className="text-sm font-medium">Logo sec / yukle</p>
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

      <button
        type="button"
        disabled={saving || uploadingLogo || !settings.logo_url?.trim()}
        onClick={() => void handleSave()}
        className="mt-5 w-full rounded-2xl bg-[#4c7a70] py-3 text-sm font-semibold text-white hover:bg-[#3f675f] disabled:opacity-60 sm:w-auto sm:px-8"
      >
        {saving ? "Kaydediliyor..." : "Logoyu Kaydet"}
      </button>
    </section>
  );
}
