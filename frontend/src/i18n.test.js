import { describe, expect, it } from "vitest";
import i18n from "./i18n";
import en from "./locales/en/translation.json";
import gu from "./locales/gu/translation.json";
import { FALLBACK_PRODUCTS, MENU_CATEGORIES, CATEGORY_NOTES, absUrl } from "./lib/site";

function collectKeys(obj, prefix = "") {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      return collectKeys(value, path);
    }
    return [path];
  });
}

describe("i18n localization integrity", () => {
  it("keeps English and Gujarati translation keys in parity", () => {
    const enKeys = collectKeys(en).sort();
    const guKeys = collectKeys(gu).sort();
    expect(guKeys).toEqual(enKeys);
  });

  it("switches between English and Gujarati locales", async () => {
    await i18n.changeLanguage("gu");
    expect(i18n.language).toBe("gu");
    expect(i18n.t("nav.menu")).toBe("મેનુ");

    await i18n.changeLanguage("en");
    expect(i18n.language).toBe("en");
    expect(i18n.t("nav.menu")).toBe("Menu");
  });
});

describe("site constants and helpers", () => {
  it("defines category notes for every menu category", () => {
    for (const cat of MENU_CATEGORIES) {
      expect(CATEGORY_NOTES[cat]).toBeTruthy();
    }
  });

  it("provides valid fallback products with required fields", () => {
    expect(FALLBACK_PRODUCTS.length).toBeGreaterThan(0);
    for (const product of FALLBACK_PRODUCTS) {
      expect(product.name).toBeTruthy();
      expect(product.slug).toBeTruthy();
      expect(product.image).toMatch(/^\/images\//);
    }
  });

  it("resolves relative URLs to absolute URLs when window is available", () => {
    const resolved = absUrl("/images/og-image.jpg");
    expect(resolved).toMatch(/^https?:\/\/.+\/images\/og-image\.jpg$/);
    expect(absUrl(null)).toBeNull();
  });
});
