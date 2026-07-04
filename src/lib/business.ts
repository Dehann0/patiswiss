export const BUSINESS = {
  name: "Patiswiss",
  logoPath: "/images/logo.png",
  videoPath: "/videos/patiwissgiri%C5%9F.mp4",
  phone: "0432 222 22 02",
  phoneHref: "tel:+904322222202",
  address:
    "Cevdet Paşa Mahallesi iki Nisan Caddesi Gümüşyaka Konakları Altı 31/A, 65100 İpekyolu/Van",
  mapsUrl: "https://maps.app.goo.gl/mT3qGHAYS8XptsQH9?g_st=ic",
  instagramUrl:
    "https://www.instagram.com/patiswiss.van?igsh=MWZqNHEyNHRubXh3MA==",
  description:
    "Van İkinisan Caddesi'nin kalbinde konumlanan Patiswiss, modern kafe anlayışını zarif bir atmosfer ve özenle hazırlanan lezzetlerle buluşturuyor. Deneyimli ekibimizin hazırladığı her ürün, kahve molalarınızı ve buluşmalarınızı unutulmaz bir keyif anına dönüştürmek için sizlerle buluşuyor.",
} as const;

export const OPENING_HOURS = [
  { day: "Pazartesi", hours: "09:00-00:30" },
  { day: "Salı", hours: "09:00-00:30" },
  { day: "Çarşamba", hours: "09:00-00:30" },
  { day: "Perşembe", hours: "09:00-00:30" },
  { day: "Cuma", hours: "09:00-00:30" },
  { day: "Cumartesi", hours: "09:00-01:00" },
  { day: "Pazar", hours: "09:00-01:00" },
] as const;

export const SERVICE_HOURS = [
  { day: "Pazartesi", hours: "10:00-23:30" },
  { day: "Salı", hours: "10:00-23:30" },
  { day: "Çarşamba", hours: "10:00-23:30" },
  { day: "Perşembe", hours: "10:00-23:30" },
  { day: "Cuma", hours: "10:00-23:30" },
  { day: "Cumartesi", hours: "10:00-23:30" },
  { day: "Pazar", hours: "10:00-23:30" },
] as const;

export const SOCIAL_LINKS = [
  {
    name: "Instagram",
    handle: "@patiswiss.van",
    href: BUSINESS.instagramUrl,
    type: "instagram" as const,
  },
  {
    name: "Google Maps",
    handle: "maps.app.goo.gl",
    href: BUSINESS.mapsUrl,
    type: "maps" as const,
  },
];
