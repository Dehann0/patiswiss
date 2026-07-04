"use client";

import { useState } from "react";
import { BUSINESS } from "@/lib/business";

interface LogoProps {
  className?: string;
  size?: "lg" | "sm";
  variant?: "landing" | "header";
}

export function Logo({
  className = "",
  size = "lg",
  variant = "landing",
}: LogoProps) {
  const [imageFailed, setImageFailed] = useState(false);

  if (variant === "header") {
    return (
      <div className={`flex items-center gap-3.5 ${className}`}>
        <div className="relative flex h-[3.75rem] w-[3.75rem] shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white/40 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.18)]">
          {!imageFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={BUSINESS.logoPath}
              alt={`${BUSINESS.name} logosu`}
              className="h-[3rem] w-[3rem] object-contain"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <span className="px-1 text-center text-[9px] font-bold leading-tight text-[#4c7a70]">
              PS
            </span>
          )}
        </div>

        <div className="min-w-0">
          <p className="text-[1.15rem] font-semibold uppercase leading-none tracking-[0.32em] text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]">
            Patiswiss
          </p>
          <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.45em] text-white/75">
            Van
          </p>
        </div>
      </div>
    );
  }

  const dimensions =
    size === "lg"
      ? { wrapper: "h-32 w-32", image: "h-28 w-28", text: "text-xl" }
      : { wrapper: "h-16 w-16", image: "h-14 w-14", text: "text-xs" };

  if (imageFailed) {
    return (
      <div className={`flex flex-col items-center ${className}`}>
        <div
          className={`relative flex ${dimensions.wrapper} items-center justify-center rounded-full border-4 border-white/20 bg-[#4c7a70] shadow-2xl`}
        >
          <span
            className={`px-2 text-center font-serif font-semibold leading-tight text-white ${dimensions.text}`}
          >
            {BUSINESS.name}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div
        className={`relative flex ${dimensions.wrapper} items-center justify-center overflow-hidden rounded-full border-4 border-white/20 bg-white/95 shadow-2xl`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={BUSINESS.logoPath}
          alt={`${BUSINESS.name} logosu`}
          className={`${dimensions.image} object-contain`}
          onError={() => setImageFailed(true)}
        />
      </div>
    </div>
  );
}
