import { describe, expect, it, afterEach, beforeEach } from "vitest";

import { formatCurrency, formatDate, getBaseUrl } from "@/lib/utils";
import type { AppLocale } from "@/i18n";

const expectedCurrency = (value: number, locale: AppLocale) =>
  new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "PLN",
    minimumFractionDigits: 2,
  }).format(value / 100);

let envBackup: string | undefined;

beforeEach(() => {
  envBackup = process.env.NEXT_PUBLIC_SITE_URL;
});

afterEach(() => {
  if (envBackup === undefined) {
    delete process.env.NEXT_PUBLIC_SITE_URL;
  } else {
    process.env.NEXT_PUBLIC_SITE_URL = envBackup;
  }
});

describe("formatCurrency", () => {
  it("formats cents to PLN for default locale", () => {
    const cents = 1599;
    expect(formatCurrency(cents, "pl")).toBe(expectedCurrency(cents, "pl"));
  });

  it("respects alternative locales", () => {
    const cents = 2500;
    expect(formatCurrency(cents, "uk")).toBe(expectedCurrency(cents, "uk"));
  });
});

describe("formatDate", () => {
  it("formats ISO strings consistently", () => {
    const formatted = formatDate("2024-01-15T00:00:00.000Z", "pl");
    expect(formatted).toMatch(/2024/);
  });
});

describe("getBaseUrl", () => {
  it("returns env URL when present", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://example.com";
    expect(getBaseUrl()).toBe("https://example.com");
  });

  it("falls back to production domain", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    expect(getBaseUrl()).toBe("https://secondvibe.pl");
  });
});
