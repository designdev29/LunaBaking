import { SLUG_PATTERN } from "@/lib/admin/slug";
import type { CakeContent, CakeRecord, ImageValue } from "@/lib/admin/types";

/** Admin Cake Shop page description. */
export const CAKE_SHOP_DESCRIPTION =
  "Shows on the Cake Shop page, each cake page and the homepage cake section. Customers order on WhatsApp and collect from the academy.";

/** Cake editor values: the API payload as typed in the form. */
export type CakeForm = {
  name: string;
  slug: string;
  category: string;
  shortDescription: string;
  description: string;
  /** First photo = main image. */
  photos: ImageValue[];
  noteLeft: string;
  noteRight: string;
  flavour: string;
  size: string;
  /** As typed; empty = "Price on enquiry". */
  price: string;
  isFeatured: boolean;
  showOnHomepage: boolean;
};

export function toCakeForm(cake: CakeRecord | null): CakeForm {
  return {
    name: cake?.name ?? "",
    slug: cake?.slug ?? "",
    category: cake?.category ?? "",
    shortDescription: cake?.shortDescription ?? "",
    description: cake?.description ?? "",
    photos: cake?.images ?? [],
    noteLeft: cake?.noteLeft ?? "",
    noteRight: cake?.noteRight ?? "",
    flavour: cake?.flavour ?? "",
    size: cake?.size ?? "",
    price: cake?.price ?? "",
    isFeatured: cake?.isFeatured ?? false,
    showOnHomepage: cake?.showOnHomepage ?? false,
  };
}

export function cakeFormToPayload(form: CakeForm): CakeContent {
  return {
    name: form.name.trim(),
    slug: form.slug.trim(),
    category: form.category,
    shortDescription: form.shortDescription.trim(),
    description: form.description.trim(),
    images: form.photos,
    noteLeft: form.noteLeft.trim(),
    noteRight: form.noteRight.trim(),
    flavour: form.flavour.trim(),
    size: form.size.trim(),
    price: form.price.trim(),
    isFeatured: form.isFeatured,
    showOnHomepage: form.showOnHomepage,
  };
}

/** Same rules as cakeContentSchema, checked before sending. */
export function validateCakeForm(form: CakeForm): Record<string, string> {
  const problems: Record<string, string> = {};
  if (!form.name.trim()) problems.name = "Add the cake name.";
  if (!form.slug.trim()) problems.slug = "Add a page address.";
  else if (!SLUG_PATTERN.test(form.slug.trim()))
    problems.slug = "Use lowercase letters, numbers and hyphens only.";
  if (!form.shortDescription.trim()) problems.shortDescription = "Add a short description.";
  return problems;
}

