/**
 * Cake Shop rules shared by the admin editor, the API routes and the public
 * pages. Plain constants, safe to import on the server and in the browser.
 */

/** Photos per cake; the first one is the main image. */
export const CAKE_PHOTO_LIMIT = 4;

/** Cakes shown in the homepage cake section (three circles in the design). */
export const HOMEPAGE_CAKE_LIMIT = 3;

/** Cake categories in the editable list. */
export const CAKE_CATEGORY_LIMIT = 30;

/** Shown for every cake: there is no stock management. */
export const CAKE_AVAILABILITY = "Confirm on WhatsApp";

/** Every order is collected from the academy (no delivery). */
export const CAKE_COLLECTION = "Pickup from the academy";

/** Shown when a cake has no price. */
export const PRICE_ON_ENQUIRY = "Price on enquiry";

export const homepageLimitMessage = (names: string[]) =>
  `The homepage shows up to ${HOMEPAGE_CAKE_LIMIT} cakes and ${names.length === 1 ? "this one is" : "these are"} already chosen: ${names.join(", ")}. Turn "Show on homepage" off for one of them first.`;
