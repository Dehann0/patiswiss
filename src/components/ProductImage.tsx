"use client";

import { useState } from "react";

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
  /** @deprecated Artık tüm görseller lazy; prop geriye uyumluluk için tutuluyor */
  highQuality?: boolean;
}

export function ProductImage({
  src,
  alt,
  className = "",
  imageClassName = "h-full w-full object-cover",
}: ProductImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const displaySrc = failed ? "/placeholder.png" : src;

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {!loaded ? (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-neutral-200 via-neutral-100 to-neutral-300" />
      ) : null}

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={displaySrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => {
          setFailed(true);
          setLoaded(true);
        }}
        className={`transition-opacity duration-500 ${
          loaded ? "opacity-100" : "opacity-0"
        } ${imageClassName}`}
      />
    </div>
  );
}
