import { it, expect } from "vitest";
import { config, schedule, validateDelivery } from "./delivery";
import products from "../../../backend/data/products.json";
import en from "../locales/en/translation.json";
import gu from "../locales/gu/translation.json";

const dish = products[0];
const at = (date, time = "09:30") => Date.parse(date + "T" + time + "+05:30");
const today = "2028-02-28";
const now = at(today);
const plan = (patch = {}, product = dish, quantity = 1, clock = now) =>
  schedule(product, quantity, clock, { ...config, ...patch });
const first = (days) => days.flatMap((d) => d.available)[0];

it("uses IST civil time with inclusive cutoff and additional lead", () => {
  expect(first(plan()).id).toBe("morning");
  const cutoff = at(today, "09:00");
  expect(first(plan({}, dish, 1, cutoff)).id).toBe("breakfast");
  expect(first(plan({}, dish, 1, cutoff + 1)).id).toBe("morning");
  expect(first(plan({ lead: 20, buffer: 11 })).id).toBe("snacks");
  expect(first(plan({}, dish, 1, at(today, "21:30"))).date).toBe("2028-02-29");
  expect(first(plan({ sameDay: false })).date).toBe("2028-02-29");
});
it("advances over midnight, leap day, month and year end", () => {
  expect(
    plan()
      .slice(0, 3)
      .map((d) => d.date),
  ).toEqual([today, "2028-02-29", "2028-03-01"]);
  const midnight = at("2029-01-01", "00:00");
  expect(plan({}, dish, 1, midnight - 1)[0].date).toBe("2028-12-31");
  expect(plan({}, dish, 1, midnight)[0].date).toBe("2029-01-01");
  expect(plan({ days: 30 })).toHaveLength(30);
  expect(plan({ days: 14 })).toHaveLength(14);
});
it("honours overrides without reopening closures", () => {
  const overrides = {
    categories: { [dish.category]: { allowed: ["evening"] } },
    products: { [dish.slug]: { allowed: ["snacks"], holidays: [] } },
    holidays: ["2028-02-29"],
    closedWeekdays: [1],
  };
  expect(first(plan(overrides))).toMatchObject({
    date: "2028-03-01",
    id: "snacks",
  });
  expect(first(plan(overrides, { ...dish, slug: "new" })).id).toBe("evening");
  expect(first(plan({ weekdays: { 1: ["dinner"] } })).id).toBe("dinner");
  expect(first(plan({ disabled: ["morning"] })).id).toBe("snacks");
  expect(
    first(plan({ remaining: { [today]: { morning: 1 } } }, dish, 2)).id,
  ).toBe("snacks");
  expect(first(plan({ enabled: false }))).toBeUndefined();
  expect(first(plan({ allowed: [] }))).toBeUndefined();
});
it("inherits defaults and protects unavailable dishes and bulk limits", () => {
  expect(first(plan({}, { ...dish, slug: "future", category: "new" })).id).toBe(
    "morning",
  );
  for (const availability of [
    "unavailable",
    "inactive",
    "coming_soon",
    "out_of_stock",
    "enquiry_only",
  ])
    expect(plan({}, { ...dish, availability })).toEqual([]);
  const bulk = products.find((p) => p.category === "Family & Bulk Orders");
  expect(first(plan({}, bulk, 5))).toMatchObject({
    date: "2028-02-29",
    id: "breakfast",
  });
  for (const q of [4, 201]) expect(plan({}, bulk, q)).toEqual([]);
  expect(first(plan({}, bulk, 200))).toBeTruthy();
});
it("recalculates server totals and rejects invalid or expired preferences", () => {
  const draft = {
    slug: dish.slug,
    quantity: 2,
    addonIds: ["extra-sev"],
    total: 230,
    date: today,
    id: "morning",
    note: " ઓછું & <test> ",
  };
  const check = (patch) =>
    validateDelivery({ ...draft, ...patch }, products, now);
  expect(check({})).toMatchObject({
    note: draft.note.trim(),
    total: 230,
    start: "11:00",
  });
  expect(validateDelivery(draft, products, at(today, "10:01"))).toBeNull();
  for (const patch of [
    { date: "2028-02-27" },
    { date: "2028-03-10" },
    { id: "breakfast" },
    { id: "fake" },
    { slug: "unknown" },
    { total: 1 },
    { note: "x".repeat(251) },
    { quantity: -1 },
    { quantity: 0 },
    { quantity: 1.5 },
    { quantity: 100 },
    { addonIds: ["fake"] },
    { addonIds: ["extra-sev", "extra-sev"] },
  ])
    expect(check(patch)).toBeNull();
});
it("translates all delivery labels and configured sessions", () => {
  expect(Object.keys(en.delivery)).toEqual(Object.keys(gu.delivery));
  for (const slot of config.slots) expect(gu.delivery[slot.id]).toBeTruthy();
});
