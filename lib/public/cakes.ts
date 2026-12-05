import "server-only";

import { connection } from "next/server";
import { cache } from "react";

import { HOMEPAGE_CAKE_LIMIT } from "@/lib/cake-rules";
import { connectDB } from "@/lib/db";
import Cake from "@/models/cake";
import CakeCategoryList from "@/models/cake-category-list";

import type { PublicImage } from "./types";

/*
 * Published cakes for the Cake Shop, the cake pages and the homepage cake
 * section. Only the `publishedContent` snapshot is read (drafts never show);
 * the order is the admin list order (displayOrder). Ordering is a WhatsApp
 * enquiry with pickup from the academy: no cart, payment or stock.
 */

export type Cake = {
  id: string;
  slug: string;
  name: string;
  category: string;
  shortDescription: string;
  description: string;
  /** First photo = main image. Published cakes always have one. */
  images: PublicImage[];
  noteLeft: string;
  noteRight: string;
  flavour: string;
  size: string;
  /** Empty = "Price on enquiry". */
  price: string;
  isFeatured: boolean;
  showOnHomepage: boolean;
};

type Doc = Record<string, unknown>;

const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const obj = (value: unknown): Doc => (value && typeof value === "object" ? (value as Doc) : {});

function toCake(id: string, content: Doc): Cake | null {
  const images = (Array.isArray(content.images) ? content.images : [])
    .map(obj)
    .filter((image) => str(image.url))
    .map((image) => ({ url: str(image.url), alt: str(image.alt) }));
  const name = str(content.name);
  const slug = str(content.slug);
  if (!name || !slug || images.length === 0) return null;
  return {
    id,
    slug,
    name,
    category: str(content.category),
    shortDescription: str(content.shortDescription),
    description: str(content.description),
    images: images.map((image) => ({ url: image.url, alt: image.alt || name })),
    noteLeft: str(content.noteLeft),
    noteRight: str(content.noteRight),
    flavour: str(content.flavour),
    size: str(content.size),
    price: str(content.price),
    isFeatured: content.isFeatured === true,
    showOnHomepage: content.showOnHomepage === true,
  };
}

async function db() {
  await connection();
  await connectDB();
}

/** Every published cake, in the admin list order. */
export const getCakes = cache(async (): Promise<Cake[]> => {
  await db();
  const docs = (await Cake.find({ publishedContent: { $ne: null } })
    .sort({ displayOrder: 1, createdAt: -1 })
    .select("publishedContent")
    .lean()) as unknown as Doc[];
  return docs
    .map((doc) => toCake(String(doc._id), obj(doc.publishedContent)))
    .filter((cake): cake is Cake => cake !== null);
});

/** One published cake by its page address, or null (not found / not published). */
export const getCake = cache(async (slug: string): Promise<Cake | null> => {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 160) return null;
  const cakes = await getCakes();
  return cakes.find((cake) => cake.slug === slug) ?? null;
});

/** Cakes marked "Show on homepage" (published), up to the homepage limit. */
export const getHomepageCakes = cache(async (): Promise<Cake[]> => {
  const cakes = await getCakes();
  return cakes.filter((cake) => cake.showOnHomepage).slice(0, HOMEPAGE_CAKE_LIMIT);
});

/**
 * Category chips for the Cake Shop: the admin's category list, in its
 * order, limited to categories that published cakes use.
 */
export const getCakeCategories = cache(async (): Promise<string[]> => {
  const cakes = await getCakes();
  const list = await CakeCategoryList.findOne({ singletonKey: "primary" }).select("categories").lean();
  const used = new Set(cakes.map((cake) => cake.category).filter(Boolean));
  const ordered = (list?.categories ?? []).map((category) => category.name).filter((name) => used.has(name));
  return [...ordered, ...[...used].filter((name) => !ordered.includes(name))];
});
