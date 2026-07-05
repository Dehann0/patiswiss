"use client";

import { useEffect, useState } from "react";
import { LicenseBlockedScreen } from "@/components/LicenseBlockedScreen";
import { shouldBlockMenuByLicense } from "@/lib/site-license-utils";
import type { SiteLicense } from "@/types/site-license";

interface MenuLicenseGateProps {
  initialLicense: SiteLicense;
  children: React.ReactNode;
}

async function fetchLicenseFromApi(): Promise<SiteLicense | null> {
  try {
    const response = await fetch(`/api/license?t=${Date.now()}`, {
      cache: "no-store",
    });

    if (!response.ok) return null;
    return (await response.json()) as SiteLicense;
  } catch (error) {
    console.error("fetchLicenseFromApi failed:", error);
    return null;
  }
}

export function MenuLicenseGate({
  initialLicense,
  children,
}: MenuLicenseGateProps) {
  const [license, setLicense] = useState<SiteLicense>(initialLicense);

  useEffect(() => {
    let cancelled = false;

    async function syncLicense() {
      const freshLicense = await fetchLicenseFromApi();
      if (!cancelled && freshLicense) {
        setLicense(freshLicense);
      }
    }

    void syncLicense();

    return () => {
      cancelled = true;
    };
  }, []);

  if (shouldBlockMenuByLicense(license)) {
    return <LicenseBlockedScreen message={license.warning_message} />;
  }

  return children;
}
