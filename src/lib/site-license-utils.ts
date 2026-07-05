import type { SiteLicense } from "@/types/site-license";

export function shouldBlockMenuByLicense(license: SiteLicense): boolean {
  return license.is_active === false;
}
