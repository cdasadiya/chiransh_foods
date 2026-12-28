export const ADDONS = [
  { id: "extra-sev", price: 15 },
  { id: "extra-garlic-red-chutney", price: 15 },
];

/** Optional add-ons are offered only on these two dishes. */
export const DISH_ADDONS = {
  "baroda-style-sev-usal": ["extra-sev", "extra-garlic-red-chutney"],
  "tuvar-totha": ["extra-sev", "extra-garlic-red-chutney"],
};

export function addonsForSlug(slug) {
  const ids = DISH_ADDONS[slug] || [];
  return ADDONS.filter((addon) => ids.includes(addon.id));
}
