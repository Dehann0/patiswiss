"use client";

import { useEffect } from "react";
import { Instagram, MapPin, X } from "lucide-react";
import type { TenantContext } from "@/types/tenant";

interface InfoModalProps {
  isOpen: boolean;
  tenant: TenantContext;
  onClose: () => void;
}

function HoursList({
  hours,
}: {
  hours: ReadonlyArray<{ day: string; hours: string }>;
}) {
  return (
    <div className="space-y-3 text-sm">
      {hours.map((row, index) => (
        <div
          key={row.day}
          className={`flex items-center justify-between ${
            index < hours.length - 1
              ? "border-b border-neutral-100 pb-3"
              : ""
          }`}
        >
          <span className="text-neutral-600">{row.day}</span>
          <span className="font-semibold text-neutral-900">{row.hours}</span>
        </div>
      ))}
    </div>
  );
}

export function InfoModal({ isOpen, tenant, onClose }: InfoModalProps) {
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

  if (!isOpen) return null;

  const address = tenant.address?.trim() ?? "";
  const description = tenant.description?.trim() ?? "";
  const phone = tenant.phone?.trim() ?? "";
  const openingHours = tenant.openingHours ?? [];
  const serviceHours = tenant.serviceHours ?? [];

  const socialLinks = [
    tenant.instagramUrl?.trim()
      ? {
          name: "Instagram",
          handle: tenant.instagramUrl.replace(/^https?:\/\//, ""),
          href: tenant.instagramUrl,
          type: "instagram" as const,
        }
      : null,
    tenant.mapsUrl?.trim()
      ? {
          name: "Google Maps",
          handle: "Yol tarifi",
          href: tenant.mapsUrl,
          type: "maps" as const,
        }
      : null,
  ].filter(Boolean) as Array<{
    name: string;
    handle: string;
    href: string;
    type: "instagram" | "maps";
  }>;

  const hasAddressBlock = Boolean(address || phone || tenant.mapsUrl?.trim());
  const hasAboutBlock = Boolean(tenant.name?.trim() || description);

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col bg-black/45 backdrop-blur-sm"
      role="presentation"
    >
      <button
        type="button"
        onClick={onClose}
        className="min-h-[28vh] flex-1"
        aria-label="Bilgi kartını kapat"
      />

      <div
        className="animate-slide-up mx-auto flex w-full max-w-lg max-h-[68vh] flex-col overflow-hidden rounded-t-[32px] bg-white shadow-[0_-12px_40px_rgba(0,0,0,0.18)]"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Bilgi"
      >
        <div className="shrink-0 px-6 pb-2 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full"
            aria-label="Kapat"
          >
            <div className="mx-auto h-1.5 w-14 rounded-full bg-neutral-300" />
          </button>
          <a
            href="tel:05446988842"
            className="mt-2 block text-center text-[13px] font-medium tracking-[0.08em] text-neutral-400 transition hover:opacity-80"
          >
            Eniac Bilişim
          </a>
        </div>

        <div className="flex items-center justify-between px-6 pb-3">
          <h2 className="text-2xl font-bold text-neutral-900">Bilgi</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:opacity-90"
            style={{ backgroundColor: tenant.primaryColor }}
            aria-label="Kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-8 overflow-y-auto px-6 pb-4">
          {openingHours.length > 0 ? (
            <section>
              <HoursList hours={openingHours} />
            </section>
          ) : null}

          {hasAddressBlock ? (
            <section>
              <div className="flex gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-neutral-100">
                  <MapPin
                    className="h-5 w-5"
                    style={{ color: tenant.primaryColor }}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-neutral-900">Adres</h3>
                    {tenant.mapsUrl?.trim() ? (
                      <a
                        href={tenant.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-neutral-400"
                      >
                        Yol Tarifi Al &gt;
                      </a>
                    ) : null}
                  </div>
                  {address ? (
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                      {address}
                    </p>
                  ) : null}
                  {phone && tenant.phoneHref ? (
                    <a
                      href={tenant.phoneHref}
                      className="mt-3 inline-block text-lg font-bold text-neutral-900"
                    >
                      {phone}
                    </a>
                  ) : null}
                </div>
              </div>
            </section>
          ) : null}

          {hasAboutBlock ? (
            <section className="text-center">
              {tenant.name?.trim() ? (
                <h3 className="text-lg font-bold text-neutral-900">
                  {tenant.name}
                </h3>
              ) : null}
              {description ? (
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                  {description}
                </p>
              ) : null}
            </section>
          ) : null}

          {socialLinks.length > 0 ? (
            <section>
              <div className="mb-4 flex items-center gap-3">
                <div className="h-px flex-1 bg-neutral-200" />
                <h3 className="text-xs font-semibold tracking-[0.2em] text-neutral-400">
                  BİZİ TAKİP ET
                </h3>
                <div className="h-px flex-1 bg-neutral-200" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {socialLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-2xl border border-neutral-100 bg-white p-3 shadow-sm transition hover:bg-neutral-50"
                  >
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full bg-neutral-50 ${
                        link.type === "instagram"
                          ? "text-pink-500"
                          : "text-blue-500"
                      }`}
                    >
                      {link.type === "instagram" ? (
                        <Instagram className="h-5 w-5" />
                      ) : (
                        <MapPin className="h-5 w-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-neutral-900">
                        {link.name}
                      </p>
                      <p className="truncate text-xs text-neutral-400">
                        {link.handle}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          ) : null}

          {serviceHours.length > 0 ? (
            <section>
              <div className="mb-4 flex items-center gap-3">
                <div className="h-px flex-1 bg-neutral-200" />
                <h3 className="text-xs font-semibold tracking-[0.2em] text-neutral-400">
                  SERVİS SAATLERİ
                </h3>
                <div className="h-px flex-1 bg-neutral-200" />
              </div>

              <HoursList hours={serviceHours} />
            </section>
          ) : null}
        </div>

        <div className="shrink-0 border-t border-neutral-100 bg-white px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-2xl py-3.5 text-sm font-semibold text-white transition hover:opacity-90"
            style={{ backgroundColor: tenant.primaryColor }}
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
}
