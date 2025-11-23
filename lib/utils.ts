import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { type AppLocale, defaultLocale } from "@/i18n";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatCurrency = (value: number, locale: AppLocale = defaultLocale) =>
  new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "PLN",
    minimumFractionDigits: 2,
  }).format(value / 100);

export const formatDate = (value: string | Date, locale: AppLocale = defaultLocale) =>
  new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(typeof value === "string" ? new Date(value) : value);

export const getBaseUrl = () => process.env.NEXT_PUBLIC_SITE_URL ?? "https://secondvibe.pl";
