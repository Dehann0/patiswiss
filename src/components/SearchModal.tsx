"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { MenuItem } from "@/types/menu";
import { formatPrice, getProductImageUrl, normalizeText, shuffleArray } from "@/lib/utils";
import { useTypewriterPlaceholder } from "@/hooks/useTypewriterPlaceholder";
import { ProductImage } from "./ProductImage";

interface SearchModalProps {
  isOpen: boolean;
  items: MenuItem[];
  onClose: () => void;
  onProductSelect?: (item: MenuItem) => void;
}

export function SearchModal({
  isOpen,
  items,
  onClose,
  onProductSelect,
}: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [recommended, setRecommended] = useState<MenuItem[]>([]);
  const typewriterText = useTypewriterPlaceholder(isOpen && !query);

  useEffect(() => {
    if (isOpen) {
      setRecommended(shuffleArray(items).slice(0, 8));
      setQuery("");
    }
  }, [isOpen, items]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return [];

    const normalizedQuery = normalizeText(trimmed);

    return items.filter((item) => {
      const name = normalizeText(item.AD ?? "");
      const description = normalizeText(item.ACIKLAMA ?? "");
      return (
        name.includes(normalizedQuery) || description.includes(normalizedQuery)
      );
    });
  }, [items, query]);

  const displayItems = query.trim() ? results : recommended;

  if (!isOpen) return null;

  return (
    <div className="animate-fade-in fixed inset-0 z-50 bg-neutral-100/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-lg flex-col">
        <div className="flex items-center gap-3 border-b border-neutral-200 px-4 py-4">
          <div className="relative flex flex-1 items-center rounded-2xl border border-neutral-200 bg-white px-4 py-3 shadow-sm">
            <Search className="h-5 w-5 shrink-0 text-neutral-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full bg-transparent pl-3 text-base text-neutral-900 outline-none"
              aria-label="Ürün ara"
            />
            {!query ? (
              <span className="pointer-events-none absolute left-12 text-base text-neutral-400">
                {typewriterText}
                <span className="animate-pulse">|</span>
              </span>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 text-sm font-semibold text-[#4c7a70]"
          >
            Kapat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-8 pt-6">
          <h2 className="mb-4 text-center text-xs font-semibold tracking-[0.2em] text-neutral-400">
            {query.trim()
              ? results.length > 0
                ? "SONUÇLAR"
                : "SONUÇ BULUNAMADI"
              : "ÖNERİLEN ÜRÜNLER"}
          </h2>

          {displayItems.length === 0 ? (
            <p className="text-center text-sm text-neutral-500">
              Aramanızla eşleşen ürün bulunamadı.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {displayItems.map((item) => {
                const imgSrc = getProductImageUrl(item["ÜRÜN FOTOĞRAFI"] || item.RESIM_URL);

                return (
                <button
                  type="button"
                  key={item.ID}
                  onClick={() => onProductSelect?.(item)}
                  className="flex items-center gap-3 rounded-2xl border border-neutral-100 bg-white p-2 text-left shadow-sm transition hover:border-[#4c7a70]/30"
                >
                  <ProductImage
                    src={imgSrc}
                    alt={item["ÜRÜN ADI"] || item.AD || "Ürün"}
                    className="h-14 w-14 shrink-0 rounded-xl"
                    imageClassName="h-full w-full object-cover"
                  />
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-neutral-900">
                      {item["ÜRÜN ADI"] || item.AD}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-[#4c7a70]">
                      {formatPrice(item["FİYAT"] || item.FIYAT)}
                    </p>
                  </div>
                </button>
              )})}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
