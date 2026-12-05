
import { connectDB } from "@/lib/db";

import Homepage from "@/models/homepage";
import AboutPage from "@/models/about-page";
import Course from "@/models/course";
import GalleryItem from "@/models/gallery-item";
import Testimonial from "@/models/testimonial";
import Article from "@/models/article";

function containsPublicId(value: unknown, publicId: string): boolean {
  if (Array.isArray(value)) {
    return value.some((item) => containsPublicId(item, publicId));
  }

  if (value === null || typeof value !== "object") {
    return false;
  }

  const record = value as Record<string, unknown>;

  for (const [key, nestedValue] of Object.entries(record)) {
    if (key === "publicId" && nestedValue === publicId) {
      return true;
    }

    if (containsPublicId(nestedValue, publicId)) {
      return true;
    }
  }

  return false;
}

export async function isImageInUse(
  publicId: string
): Promise<boolean> {
  await connectDB();

  const [
    homepages,
    aboutPages,
    courses,
    galleryItems,
    testimonials,
    articles,
  ] = await Promise.all([
    Homepage.find({}).lean(),
    AboutPage.find({}).lean(),
    Course.find({}).lean(),
    GalleryItem.find({}).lean(),
    Testimonial.find({}).lean(),
    Article.find({}).lean(),
  ]);

  const collections = [
    homepages,
    aboutPages,
    courses,
    galleryItems,
    testimonials,
    articles,
  ];

  return collections.some((documents) =>
    documents.some((document) =>
      containsPublicId(document, publicId)
    )
  );
}
