"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { uploadProductImage } from "@/lib/menu-data";

interface ImageUploaderProps {
  value: string;
  businessId?: string;
  onChange: (url: string) => void;
}

export function ImageUploader({
  value,
  businessId,
  onChange,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) {
      toast.error("Lutfen gecerli bir resim dosyasi secin.");
      return;
    }

    setUploading(true);
    try {
      const url = await uploadProductImage(file, businessId);
      onChange(url);
      toast.success("Fotograf WebP olarak yuklendi.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Fotograf yuklenemedi.",
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void handleFile(event.dataTransfer.files?.[0]);
        }}
        onClick={() => inputRef.current?.click()}
        className={`relative cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed p-4 transition ${
          dragging
            ? "border-[#4c7a70] bg-[#4c7a70]/10"
            : "border-neutral-200 bg-neutral-50 hover:border-[#4c7a70]/50"
        }`}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt="Urun onizleme"
            loading="lazy"
            decoding="async"
            className="mx-auto h-40 w-full max-w-xs rounded-xl object-cover"
          />
        ) : (
          <div className="flex min-h-40 flex-col items-center justify-center text-neutral-500">
            <ImagePlus className="mb-2 h-8 w-8" />
            <p className="text-sm font-medium">Surukle birak veya tikla</p>
            <p className="mt-1 text-xs text-neutral-400">
              Otomatik WebP sikistirma (~150 KB)
            </p>
          </div>
        )}

        {uploading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          </div>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => void handleFile(event.target.files?.[0])}
      />
    </div>
  );
}
