export interface SiteLicense {
  id: number;
  is_active: boolean;
  warning_message: string;
}

export const DEFAULT_SITE_LICENSE: SiteLicense = {
  id: 1,
  is_active: true,
  warning_message: "",
};

export const FALLBACK_WARNING_MESSAGE =
  "Dijital menü hizmetimiz geçici olarak devre dışı bırakılmıştır.";
