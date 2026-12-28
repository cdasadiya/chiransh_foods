import { addonsForSlug, priceLabel } from "./site";

export function orderTotal(unitPrice, addonPrices, quantity) {
  if (unitPrice == null || unitPrice === "") return null;
  const unit = Number(unitPrice);
  if (!Number.isFinite(unit)) return null;
  const extras = addonPrices.reduce((sum, price) => sum + Number(price), 0);
  return (unit + extras) * quantity;
}

export function enquirySearch({ slug, quantity, addonIds }) {
  const params = new URLSearchParams();
  params.set("product", slug);
  params.set("qty", String(quantity));
  if (addonIds.length) params.set("addons", addonIds.join(","));
  return params.toString();
}

export function parseEnquirySearch(params, { min = 1, max = 99 } = {}) {
  const slug = params.get("product") || "";
  const qtyRaw = Number.parseInt(params.get("qty") || "1", 10);
  const quantity = Number.isFinite(qtyRaw)
    ? Math.min(max, Math.max(min, qtyRaw))
    : min;
  const allowed = new Set(addonsForSlug(slug).map((addon) => addon.id));
  const addonIds = (params.get("addons") || "")
    .split(",")
    .map((id) => id.trim())
    .filter((id) => allowed.has(id));
  return { slug, quantity, addonIds };
}

/** Order text shared by WhatsApp and the enquiry form. Digits stay in priceLabel. */
export function orderDetailsText(
  t,
  { productName, unitPrice, quantity, addons, preference },
) {
  const unit =
    unitPrice == null || unitPrice === ""
      ? t("menu.price_contact")
      : priceLabel(unitPrice);
  const lines = [
    t("order.summary_intro"),
    t("order.summary_line", { name: productName, price: unit }),
  ];
  for (const addon of addons) {
    lines.push(
      t("order.summary_line", {
        name: addon.name,
        price: priceLabel(addon.price) + " × " + quantity,
      }),
    );
  }
  lines.push(t("order.summary_quantity", { count: String(quantity) }));
  if (preference) lines.push(preference);
  const total = orderTotal(
    unitPrice,
    addons.map((addon) => addon.price),
    quantity,
  );
  if (total != null) {
    lines.push(t("order.summary_total", { total: priceLabel(total) }));
  }
  return lines.join("\n");
}

export function displayDate(date, language, options = { dateStyle: "full" }) {
  return new Intl.DateTimeFormat(language === "gu" ? "gu-IN" : "en-IN", {
    ...options,
    timeZone: "UTC",
    numberingSystem: "latn",
  }).format(new Date(date + "T00:00Z"));
}
export function timeRange(slot, language) {
  const format = new Intl.DateTimeFormat(
    language === "gu" ? "gu-IN" : "en-IN",
    {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "UTC",
      numberingSystem: "latn",
    },
  );
  return [slot.start, slot.end]
    .map((time) => format.format(new Date("1970-01-01T" + time + "Z")))
    .join(" – ");
}
export function preferenceText(t, language, slot, note) {
  return [
    slot && displayDate(slot.date, language),
    slot &&
      [t("delivery." + slot.id), timeRange(slot, language), "IST"].join(" · "),
    note?.trim() && t("delivery.note") + " — " + note.trim(),
  ]
    .filter(Boolean)
    .join("\n");
}
