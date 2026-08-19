"use client";

import { useState } from "react";
import { BUSINESS } from "@/lib/business";
import { DEFAULT_PRIMARY_COLOR } from "@/types/tenant";

interface LogoProps {
  className?: string;
  size?: "lg" | "sm";
  variant?: "landing" | "header";
  name?: string;
  logoUrl?: string;
  primaryColor?: string;
}

export function Logo({
  className = "",
  size = "lg",
  variant = "landing",
  name = BUSINESS.name,
  logoUrl = BUSINESS.logoPath,
  primaryColor = DEFAULT_PRIMARY_COLOR,
}: LogoProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const initials = name
    .split(/\s+/)
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (variant === "header") {
    return (
      <div className={`flex items-center gap-3.5 ${className}`}>
        <div className="relative flex h-[3.75rem] w-[3.75rem] shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white/40 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.18)]">
          {!imageFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt={`${name} logosu`}
              loading="lazy"
              decoding="async"
              className="h-[3rem] w-[3rem] object-contain"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <span
              className="px-1 text-center text-[9px] font-bold leading-tight"
              style={{ color: primaryColor }}
            >
              {initials || "QR"}
            </span>
          )}
        </div>

        <div className="min-w-0">
          <p className="truncate text-[1.15rem] font-semibold uppercase leading-none tracking-[0.22em] text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]">
            {name}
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
          className={`relative flex ${dimensions.wrapper} items-center justify-center rounded-full border-4 border-white/20 shadow-2xl`}
          style={{ backgroundColor: primaryColor }}
        >
          <span
            className={`px-2 text-center font-serif font-semibold leading-tight text-white ${dimensions.text}`}
          >
            {name}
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
          src={logoUrl}
          alt={`${name} logosu`}
          loading="lazy"
          decoding="async"
          className={`${dimensions.image} object-contain`}
          onError={() => setImageFailed(true)}
        />
      </div>
    </div>
  );
}
