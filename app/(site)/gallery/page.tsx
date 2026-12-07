import type { Metadata } from "next";
import { Suspense } from "react";

import { GalleryBrowser, type GalleryCategory } from "@/components/site/gallery-browser";
import { ButtonLink, Crumb, EmptyState, LoadError } from "@/components/site/primitives";
import { PhotoGridSkeleton } from "@/components/site/skeletons";
import { GALLERY_CATEGORIES, galleryCategoryLabel } from "@/lib/admin/categories";
import { slugify } from "@/lib/admin/slug";
import { attempt, getGalleryItems } from "@/lib/public/content";

export const metadata: Metadata = {
  title: { absolute: "Baking Gallery | Cakes & Student Creations | Luna Baking Academy" },
  description:
    "Cakes, baked treats, chocolate creations and student work from Luna Baking Academy in Villukuri, Kanyakumari.",
  alternates: { canonical: "/gallery" },
};

/** Gallery.dc.html — only photos published as visible on the Gallery. */
export default function GalleryPage({ searchParams }: PageProps<"/gallery">) {
  return (
    <>
      <section className="wrap flex flex-wrap items-end gap-x-16 gap-y-8 pt-12 pb-14">
        <div className="flex flex-[1.3_1_520px] flex-col gap-[18px]">
          <Crumb items={[{ label: "Home", href: "/" }, { label: "Gallery" }]} />
          <h1 className="display text-[clamp(60px,9vw,128px)]">
            Our Baking <em>Gallery</em>
          </h1>
          <p className="script m-0 text-[clamp(26px,3vw,38px)]">
            A taste of what we learn, practise and create at Luna Baking Academy.
          </p>
        </div>
        <p className="lede flex-[1_1_340px]">
          Every creation reflects patience, practice and creativity. Explore our gallery of cakes, baked treats,
          chocolate creations and student work.
        </p>
      </section>

      <section className="wrap flex flex-col gap-8 pb-[104px]">
        <Suspense fallback={<PhotoGridSkeleton />}>
          <GalleryContent searchParams={searchParams} />
        </Suspense>
      </section>

      <section className="bg-rubi text-crudo">
        <div data-reveal className="wrap flex flex-wrap items-center justify-between gap-x-12 gap-y-6 py-[88px]">
          <div className="flex max-w-[640px] flex-col gap-3">
            <h2 className="display text-[clamp(44px,5.4vw,72px)] text-crudo">
              Inspired by what you <em>see?</em>
            </h2>
            <p className="m-0 text-[17px] text-crudo/90">
              Discover the classes where you can learn and create your own baking masterpieces.
            </p>
          </div>
          <ButtonLink tone="flamingo" href="/classes">
            Explore Baking Classes
          </ButtonLink>
        </div>
      </section>
    </>
  );
}

async function GalleryContent({ searchParams }: { searchParams: PageProps<"/gallery">["searchParams"] }) {
  const [result, params] = await Promise.all([attempt("gallery", getGalleryItems), searchParams]);
  if (!result.ok) return <LoadError what="the gallery" />;

  const items = result.data;
  if (items.length === 0) {
    return (
      <EmptyState title="New photos are on their way" action={<ButtonLink href="/classes">Explore Our Classes</ButtonLink>}>
        We are adding photos of our cakes, bakes and student creations. Please check back soon.
      </EmptyState>
    );
  }

  // Chips for the categories that have photos, in the admin's order.
  const used = new Set(items.map((item) => item.category));
  const known = GALLERY_CATEGORIES.filter((category) => used.has(category.value));
  const other = [...used]
    .filter((value) => !GALLERY_CATEGORIES.some((category) => category.value === value))
    .map((value) => ({ value, label: galleryCategoryLabel(value) }));
  const categories: GalleryCategory[] = [...known, ...other].map((category) => ({
    ...category,
    slug: slugify(category.value),
  }));

  const requested = typeof params.category === "string" ? params.category : null;
  const initialCategory = categories.find((category) => category.slug === requested)?.value ?? null;

  return (
    <GalleryBrowser
      categories={categories}
      initialCategory={initialCategory}
      photos={items.map((item) => {
        const title = item.title || item.caption || galleryCategoryLabel(item.category);
        return {
          id: item.id,
          url: item.image.url,
          alt: item.image.alt || title,
          title,
          category: item.category,
          categoryLabel: galleryCategoryLabel(item.category),
        };
      })}
    />
  );
}
