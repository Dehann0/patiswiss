"use client";

import {
  BookOpen,
  Info,
  Search,
} from "lucide-react";

interface BottomNavProps {
  onInfoClick: () => void;
  onSearchClick: () => void;
  onMenuClick: () => void;
  primaryColor?: string;
}

export function BottomNav({
  onInfoClick,
  onSearchClick,
  onMenuClick,
  primaryColor = "#4c7a70",
}: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-1/2 z-40 w-full max-w-lg -translate-x-1/2">
      <div className="relative mx-auto w-full max-w-lg">
        <svg
          viewBox="0 0 390 88"
          className="absolute -top-6 left-0 right-0 w-full drop-shadow-[0_-4px_20px_rgba(0,0,0,0.08)]"
          preserveAspectRatio="none"
          aria-hidden
        >
          <path
            d="M0 32 Q97.5 8 195 32 Q292.5 56 390 32 L390 88 L0 88 Z"
            fill="white"
            fillOpacity="0.95"
          />
        </svg>

        <div className="relative flex items-end justify-between bg-white/95 px-8 pb-4 pt-2 backdrop-blur-md">
          <div className="flex items-center gap-3 pb-1">
            <button
              type="button"
              onClick={onInfoClick}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-600 transition hover:bg-neutral-50"
              aria-label="Bilgi"
            >
              <Info className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={onSearchClick}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-600 transition hover:bg-neutral-50"
              aria-label="Ara"
            >
              <Search className="h-5 w-5" />
            </button>
          </div>

          <div className="absolute left-1/2 top-0 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
            <button
              type="button"
              onClick={onMenuClick}
              className="flex h-16 w-16 items-center justify-center rounded-full text-white shadow-xl transition hover:opacity-90"
              style={{ backgroundColor: primaryColor }}
              aria-label="Menü"
            >
              <BookOpen className="h-7 w-7" />
            </button>
            <span className="mt-1 text-[10px] font-semibold tracking-[0.15em] text-neutral-800">
              MENU
            </span>
            <a
              href="tel:05446988842"
              className="mt-px text-[12px] font-medium leading-none tracking-wide text-neutral-400 transition hover:opacity-80"
              style={{ ["--hover-brand" as string]: primaryColor }}
            >
              Eniac Bilişim
            </a>
          </div>

          <div className="w-[92px]" aria-hidden />
        </div>
      </div>
    </nav>
  );
}
