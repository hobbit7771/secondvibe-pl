import type { Pathnames } from "next-intl/routing";

export const locales = ["pl", "uk", "ru"] as const;
export const defaultLocale = "pl" as const;

export type AppLocale = (typeof locales)[number];

export const pathnames = {
  "/": "/",
  "/sklep": "/sklep",
  "/produkt/[slug]": "/produkt/[slug]",
  "/koszyk": "/koszyk",
  "/kasa": "/kasa",
  "/sukces": "/sukces",
  "/profil": "/profil",
  "/profil/zamowienia": "/profil/zamowienia",
  "/profil/ulubione": "/profil/ulubione",
} satisfies Pathnames<typeof locales>;
