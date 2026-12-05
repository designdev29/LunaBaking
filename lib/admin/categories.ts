/**
 * Category lists from design-reference/Admin.dc.html (`bcats`, `gcats`).
 * The schemas accept any string, so a category saved earlier that is not
 * listed here stays selectable (see `withCurrent`).
 */

export const BLOG_CATEGORIES = [
  "Baking Basics",
  "Cake Baking & Decorating",
  "Cookies & Brownies",
  "Bread & Pizza",
  "Chocolate Making",
  "Festive Baking",
  "Home Baking & Business",
] as const;

/** galleryContentSchema lowercases categories, so values are stored lowercase. */
export const GALLERY_CATEGORIES = [
  "Cake Creations",
  "Cake Decorating",
  "Fondant Designs",
  "Brownies & Cookies",
  "Bread & Pizza",
  "Chocolate Creations",
  "Student Creations",
  "Festive Specials",
].map((label) => ({ value: label.toLowerCase(), label }));

/** Display label for a stored (lowercase) gallery category. */
export function galleryCategoryLabel(value: string): string {
  const known = GALLERY_CATEGORIES.find((category) => category.value === value);
  if (known) return known.label;
  return value.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/** Select options that always include the currently saved value. */
export function withCurrent(
  options: readonly { value: string; label: string }[],
  current: string,
  label = current
) {
  return current && !options.some((option) => option.value === current)
    ? [...options, { value: current, label }]
    : [...options];
}
