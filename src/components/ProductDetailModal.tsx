"use client";

import { useEffect } from "react";
import { Clock, Flame, X } from "lucide-react";
import type { MenuItem } from "@/types/menu";
import { hasValidDiscount } from "@/lib/category-utils";
import { formatBadgeLabel, getBadgeClasses } from "@/lib/badge-styles";
import {
  formatCaloriesDisplay,
  formatPrepTimeDisplay,
  formatPrice,
  getProductImageUrl,
} from "@/lib/utils";
import { ProductImage } from "./ProductImage";

interface ProductDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

export function ProductDetailModal({ item, onClose }: ProductDetailModalProps) {
  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [item, onClose]);

  if (!item) return null;

  const discounted = hasValidDiscount(item.FIYAT, item.INDIRIMLI_FIYAT);
  const showBadge = Boolean(item.ETIKET?.trim());
  const imgSrc = getProductImageUrl(item["ÜRÜN FOTOĞRAFI"] || item.RESIM_URL);
  const calories = formatCaloriesDisplay(item.KALORI);
  const prepTime = formatPrepTimeDisplay(
    item["Hazırlanma Süresi"] || item.HAZIRLANMA_SURESI,
  );

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[70] flex items-end justify-center bg-black/40 p-0 pb-14 backdrop-blur-sm sm:items-center sm:p-4 sm:pb-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-rise relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-[32px] border border-white/50 bg-[#fbf9f5]/85 shadow-2xl backdrop-blur-xl sm:max-h-[92vh]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative h-[28vh] min-h-[160px] max-h-[220px] shrink-0 bg-neutral-100 sm:h-[42vh] sm:min-h-[240px] sm:max-h-[420px]">
          <ProductImage
            src={imgSrc}
            alt={item["ÜRÜN ADI"] || item.AD || "Ürün"}
            className="h-full w-full"
            imageClassName="h-full w-full object-cover"
            highQuality
          />

          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-white/80 text-neutral-700 shadow-lg backdrop-blur-md transition hover:bg-white"
            aria-label="Kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 pb-28 text-neutral-800 sm:py-6 sm:pb-6">
          {showBadge ? (
            <span
              className={`mb-3 inline-block rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide ${getBadgeClasses(item.ETIKET)}`}
            >
              {formatBadgeLabel(item.ETIKET)}
            </span>
          ) : null}

          <div className="flex items-start justify-between gap-4">
            <h2 className="text-2xl font-bold leading-tight text-neutral-800">
              {item["ÜRÜN ADI"] || item.AD}
            </h2>

            <div className="shrink-0 text-right">
              {discounted ? (
                <div className="flex flex-col items-end">
                  <span className="text-sm text-neutral-400 line-through">
                    {formatPrice(item["FİYAT"] || item.FIYAT)}
                  </span>
                  <span className="text-2xl font-bold text-[#4c7a70]">
                    {formatPrice(
                      item["İndirimli Fiyat"] || item.INDIRIMLI_FIYAT,
                    )}
                  </span>
                </div>
              ) : (
                <span className="text-2xl font-bold text-neutral-800">
                  {formatPrice(item["FİYAT"] || item.FIYAT)}
                </span>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {calories ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-200/60 px-3 py-1.5 text-xs font-medium text-neutral-700">
                <Flame className="h-3.5 w-3.5 text-amber-600" />
                {calories}
              </span>
            ) : null}

            {prepTime ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-200/60 px-3 py-1.5 text-xs font-medium text-neutral-700">
                <Clock className="h-3.5 w-3.5 text-[#4c7a70]" />
                {prepTime}
              </span>
            ) : null}
          </div>

          {item["AÇIKLAMASI"] || item.ACIKLAMA ? (
            <p className="mt-4 text-base font-medium leading-7 text-neutral-700 sm:mt-5 sm:text-lg sm:leading-8">
              {item["AÇIKLAMASI"] || item.ACIKLAMA}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
