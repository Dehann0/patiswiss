"use client";

import { useEffect, useRef, useState } from "react";
import type { MainCategory } from "@/types/menu";
import { MAIN_CATEGORIES } from "@/types/menu";
import type { TenantContext } from "@/types/tenant";
import { CATEGORY_ICONS } from "@/lib/category-icons";
import { Logo } from "./Logo";

interface LandingScreenProps {
  tenant: TenantContext;
  onCategorySelect: (category: MainCategory) => void;
}

const FALLBACK_BG =
  "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1200&q=80";

export function LandingScreen({
  tenant,
  onCategorySelect,
}: LandingScreenProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const videoSrc = tenant.videoUrl?.trim() ?? "";

  useEffect(() => {
    console.log("Çalıştırılan Canlı Video URL:", videoSrc);
  }, [videoSrc]);

  useEffect(() => {
    setVideoFailed(false);
    const el = videoRef.current;
    if (!el || !videoSrc) return;

    el.muted = true;
    el.defaultMuted = true;
    el.playsInline = true;

    const tryPlay = () => {
      void el.play().catch(() => {
        el.muted = true;
        void el.play().catch(() => setVideoFailed(true));
      });
    };

    tryPlay();
    el.addEventListener("loadeddata", tryPlay);
    return () => el.removeEventListener("loadeddata", tryPlay);
  }, [videoSrc]);

  return (
    <section id="landing" className="relative min-h-screen overflow-hidden">
      {/* Video konteyner içinde kalır (tam viewport fixed degil) */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-black">
        {!videoFailed && videoSrc ? (
          <video
            key={videoSrc}
            ref={videoRef}
            src={videoSrc}
            autoPlay
            loop
            muted
            playsInline
            controls={false}
            preload="auto"
            onError={() => setVideoFailed(true)}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <div
            className="h-full w-full bg-cover bg-center"
            style={{ backgroundImage: `url(${FALLBACK_BG})` }}
          />
        )}
      </div>

      <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-black/50 via-black/40 to-black/70" />

      <div className="container relative z-10 mx-auto flex min-h-screen max-w-lg flex-col px-4 pb-36 pt-10">
        <div className="mx-auto w-full max-w-lg">
          <Logo
            className="mx-auto"
            name={tenant.name}
            logoUrl={tenant.logoUrl}
            primaryColor={tenant.primaryColor}
          />
        </div>

        <div className="container mx-auto mt-36 grid w-full max-w-lg grid-cols-2 gap-4 px-0">
          {MAIN_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category];

            return (
              <button
                key={category}
                type="button"
                onClick={() => onCategorySelect(category)}
                className="flex aspect-[1.05] flex-col items-center justify-center rounded-2xl border border-white/10 bg-neutral-900/40 px-4 py-6 backdrop-blur-md transition hover:scale-[1.02] hover:bg-neutral-900/55"
              >
                <Icon className="mb-4 h-10 w-10 text-white" strokeWidth={1.5} />
                <span className="text-center text-sm font-bold tracking-[0.12em] text-white">
                  {category}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
