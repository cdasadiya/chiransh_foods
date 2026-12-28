import { addonsForSlug } from "./addons.js";

const bulk = { prep: 1440, min: 5, max: 200 };
export const config = {
  timezone: "Asia/Kolkata",
  enabled: true,
  sameDay: true,
  days: 7,
  prep: 60,
  lead: 0,
  buffer: 0,
  noteLimit: 250,
  min: 1,
  max: 99,
  closedWeekdays: [],
  holidays: [],
  disabled: [],
  slots: [
    { id: "breakfast", start: "10:00", end: "11:00" },
    { id: "morning", start: "11:00", end: "12:00" },
    { id: "snacks", start: "18:00", end: "19:00" },
    { id: "evening", start: "19:00", end: "20:00" },
    { id: "dinner", start: "20:00", end: "21:00" },
  ],
  weekdays: {},
  categories: {
    "Family & Bulk Orders": bulk,
    "Family & Party Packs (Regular)": bulk,
  },
  products: {},
};

export function rulesFor(product, base = config) {
  const category = base.categories[product.category],
    item = base.products[product.slug];
  return {
    ...base,
    ...category,
    ...item,
    weekdays: { ...base.weekdays, ...category?.weekdays, ...item?.weekdays },
  };
}

export function schedule(product, quantity, now, base = config) {
  const r = rulesFor(product, base);
  if (
    !base.enabled ||
    !r.enabled ||
    product.availability !== "available" ||
    product.active === false ||
    product.enquiry_only ||
    product.in_stock === false ||
    !Number.isInteger(quantity) ||
    quantity < r.min ||
    quantity > r.max
  )
    return [];
  // Compare civil times in IST. UTC arithmetic here only advances calendar fields.
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: base.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const { year, month, day, hour, minute, second } = Object.fromEntries(
    parts.map((p) => [p.type, +p.value]),
  );
  const midnight = Date.UTC(year, month - 1, day);
  const ready =
    midnight +
    ((hour * 60 + minute + r.prep + r.lead + r.buffer) * 60 + second) * 1000 +
    (now % 1000);
  return Array.from({ length: r.days }, (_, index) => {
    const date = new Date(midnight + index * 86400000),
      iso = date.toISOString().slice(0, 10),
      weekday = date.getUTCDay();
    const closed =
      (!index && !r.sameDay) ||
      [base, r].some(
        (c) => c.holidays.includes(iso) || c.closedWeekdays.includes(weekday),
      );
    const allowed = r.weekdays[weekday] ?? r.allowed;
    const slots = base.slots
      .map((slot) => {
        const full =
          quantity >
          (r.remaining?.[iso]?.[slot.id] ?? slot.capacity ?? Infinity);
        const unavailable =
          closed ||
          base.disabled.includes(slot.id) ||
          r.disabled.includes(slot.id) ||
          (allowed && !allowed.includes(slot.id)) ||
          Date.parse(iso + "T" + slot.start + "Z") < ready;
        return {
          ...slot,
          date: iso,
          status: unavailable ? "closed" : full ? "full" : "available",
        };
      })
      .sort((a, b) => a.start.localeCompare(b.start));
    return {
      date: iso,
      index,
      slots,
      available: slots.filter((s) => s.status === "available"),
    };
  });
}

export function validateDelivery(input, products, now = Date.now()) {
  const { slug, quantity, addonIds, date, id, note, total } = input ?? {};
  const product = products.find((p) => p.slug === slug);
  if (
    !product ||
    typeof note !== "string" ||
    note.length > config.noteLimit ||
    !Array.isArray(addonIds) ||
    new Set(addonIds).size !== addonIds.length
  )
    return null;
  const addons = addonsForSlug(slug).filter((a) => addonIds.includes(a.id));
  if (addons.length !== addonIds.length) return null;
  const slot = schedule(product, quantity, now)
    .find((d) => d.date === date)
    ?.available.find((s) => s.id === id);
  if (!slot) return null;
  const price = product.price;
  const expected =
    price == null || price === ""
      ? null
      : (Number(price) + addons.reduce((sum, a) => sum + a.price, 0)) *
        quantity;
  if (total !== expected) return null;
  return {
    slug,
    product: product.name,
    quantity,
    addons,
    date,
    id,
    start: slot.start,
    end: slot.end,
    timezone: config.timezone,
    note: note.trim(),
    total: expected,
  };
}
