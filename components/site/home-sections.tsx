import Image from "next/image";

import { SPOT_SHAPES } from "@/components/admin/gallery/gallery-data";
import { galleryCategoryLabel } from "@/lib/admin/categories";
import { getHomepageCakes } from "@/lib/public/cakes";
import { CAKE_ENQUIRY_MESSAGE, waLink } from "@/lib/public/contact";
import {
  attempt,
  getGalleryItems,
  getHomepageGalleryItems,
  getPublishedCourses,
  getPublishedTestimonials,
} from "@/lib/public/content";
import { BENEFITS, type ResolvedSection } from "@/lib/public/defaults";
import { paragraphs } from "@/lib/public/text";
import type { SiteContact } from "@/lib/public/types";
import { cn } from "@/lib/utils";

import { CakeCircle, CourseTeaser, TestimonialCard } from "./cards";
import { ChatIcon, CurlyArrow, PinIcon } from "./icons";
import {
  ButtonLink,
  ButtonRow,
  Emph,
  FillImage,
  InfoNotes,
  Scallop,
  StampFrame,
  Starburst,
} from "./primitives";
import { zoomSizes } from "@/lib/zoom";

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

/** "Learn it. Bake it. Create it." → one line per sentence, last in italics. */
function HeroHeading({ text }: { text: string }) {
  const lines = text.includes("*") ? [] : text.trim().split(/(?<=[.!?])\s+/);
  if (lines.length < 2) return <Emph text={text} />;
  return (
    <>
      {lines.map((line, index) => (
        <span key={index} className="block">
          {index === lines.length - 1 ? <em>{line}</em> : line}
        </span>
      ))}
    </>
  );
}

export function HomeHero({ section }: { section: ResolvedSection }) {
  const [lead, ...rest] = paragraphs(section.description);
  return (
    <section className="wrap flex flex-wrap items-center gap-12 pt-[72px] pb-[88px]">
      <div className="flex flex-[1_1_480px] flex-col gap-7">
        {section.subheading ? <p className="eyebrow">{section.subheading}</p> : null}
        <h1 className="display text-[clamp(64px,9vw,132px)]">
          <HeroHeading text={section.heading} />
        </h1>
        {lead ? <p className="lede max-w-[520px]">{lead}</p> : null}
        {rest.map((text, index) => (
          <p key={index} className="lede max-w-[520px] text-muted-ink">
            {text}
          </p>
        ))}
        <ButtonRow buttons={section.buttons} />
      </div>

      <div className="relative flex flex-[1_1_420px] justify-center pt-10">
        <div className="relative aspect-[4/5] w-[min(100%,460px)] rounded-[999px_999px_32px_32px] bg-flamingo p-3.5">
          <div className="relative size-full overflow-hidden rounded-[999px_999px_22px_22px]">
            {section.image ? (
              <FillImage image={section.image} sizes="(max-width: 900px) 90vw, 460px" priority />
            ) : null}
          </div>
          <div className="absolute bottom-[9%] -left-12 size-[150px] overflow-hidden rounded-full border-[6px] border-crudo">
            <Image
              src="/images/hero/piping-sugar-flowers.jpg"
              alt="Piping sugar flowers onto a cake"
              fill
              sizes={zoomSizes("150px")}
              className="object-cover"
            />
          </div>
        </div>
        <Starburst className="absolute top-[32%] -right-1 size-[132px]">
          <span className="block text-center text-[11px] leading-[1.35] font-semibold tracking-[0.12em] text-crudo">
            IN-PERSON
            <br />
            <span className="font-serif text-[22px] font-normal tracking-normal">classes</span>
            <br />
            VILLUKURI
          </span>
        </Starburst>
        <div aria-hidden="true" className="absolute top-[6%] left-0 flex flex-col items-start">
          <span className="script text-[30px]">from your first sponge</span>
          <CurlyArrow className="ml-[70px]" />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Ribbon                                                              */
/* ------------------------------------------------------------------ */

const RIBBON = [
  "Cakes",
  "Frostings",
  "Fondant",
  "Brownies",
  "Cookies",
  "Breads & pizzas",
  "Chocolates",
  "Tea-time cakes",
  "Festive treats",
];

export function Ribbon() {
  const row = (
    <div className="flex gap-7 pr-7 font-serif text-[30px] leading-none italic">
      {RIBBON.map((item) => (
        <span key={item} className="flex gap-7">
          <span>{item}</span>
          <span className="text-flamingo">✦</span>
        </span>
      ))}
    </div>
  );
  return (
    <div
      role="region"
      aria-label="Cakes, frostings, fondant, brownies, cookies, breads and pizzas, chocolates, tea-time cakes and festive treats"
      className="marquee-wrap overflow-hidden bg-rubi py-5 whitespace-nowrap text-crudo"
    >
      <div className="marquee" aria-hidden="true">
        {row}
        {row}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Introduction                                                        */
/* ------------------------------------------------------------------ */

export function HomeIntroduction({ section }: { section: ResolvedSection }) {
  return (
    <section className="wrap flex flex-wrap items-center gap-16 py-28">
      <div data-reveal className="relative flex-[1_1_380px]">
        <StampFrame innerClassName="p-3.5">
          <div className="relative aspect-[4/5] overflow-hidden">
            {section.image ? <FillImage image={section.image} sizes="(max-width: 900px) 90vw, 480px" /> : null}
          </div>
        </StampFrame>
        <span aria-hidden="true" className="script absolute -right-3 -bottom-[26px] rotate-[-6deg] text-[40px]">
          Learn. Bake. Create.
        </span>
      </div>
      <div data-reveal className="flex flex-[1_1_480px] flex-col gap-[22px]">
        {section.subheading ? <p className="eyebrow">{section.subheading}</p> : null}
        <h2 className="display text-[clamp(40px,5vw,64px)]">
          <Emph text={section.heading} />
        </h2>
        {paragraphs(section.description).map((text, index) => (
          <p key={index} className="lede">
            {text}
          </p>
        ))}
        <ButtonRow buttons={section.buttons} first="outline" className="self-start" />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Why Luna                                                            */
/* ------------------------------------------------------------------ */

export function HomeBenefits({ section }: { section: ResolvedSection }) {
  return (
    <section className="border-y border-rubi/12 bg-white">
      <div className="wrap flex flex-wrap gap-14 py-[104px]">
        <div data-reveal className="flex flex-[1_1_300px] flex-col gap-5">
          {section.subheading ? <p className="eyebrow">{section.subheading}</p> : null}
          <h2 className="display text-[clamp(40px,4.6vw,60px)]">
            <Emph text={section.heading} plain={!section.heading.includes("*")} />
          </h2>
          {paragraphs(section.description).map((text, index) => (
            <p key={index} className="lede">
              {text}
            </p>
          ))}
          <span aria-hidden="true" className="script mt-3 text-[34px]">
            six reasons to begin here
          </span>
          <ButtonRow buttons={section.buttons} first="outline" className="mt-2" />
        </div>
        <ol className="m-0 grid flex-[2_1_560px] list-none grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-x-12 p-0">
          {BENEFITS.map((item, index) => (
            <li key={item.title} data-reveal className="rule-dashed flex gap-5 border-b-[1.5px] py-[26px]">
              <span className="min-w-12 font-serif text-[44px] leading-[0.9] text-rubi italic">0{index + 1}</span>
              <span className="flex flex-col gap-1.5">
                <strong className="font-serif text-[26px] font-normal text-rubi">{item.title}</strong>
                <span className="text-[15.5px] leading-normal">{item.description}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Featured courses                                                    */
/* ------------------------------------------------------------------ */

export function HomeCoursesHeader({ section }: { section: ResolvedSection }) {
  const [first] = section.buttons;
  return (
    <div data-reveal className="flex flex-wrap items-end justify-between gap-6">
      <div className="flex max-w-[640px] flex-col gap-[18px]">
        {section.subheading ? <p className="eyebrow">{section.subheading}</p> : null}
        <h2 className="display text-[clamp(40px,5vw,64px)]">
          <Emph text={section.heading} />
        </h2>
        {paragraphs(section.description).map((text, index) => (
          <p key={index} className="lede">
            {text}
          </p>
        ))}
      </div>
      {first ? <ButtonLink href={first.href}>{first.label}</ButtonLink> : null}
    </div>
  );
}

/**
 * Featured courses when any are marked featured, otherwise every published
 * course, in display order (limited by the section's "items to show").
 */
export async function HomeCourseGrid({ limit }: { limit: number | null }) {
  const result = await attempt("homepage courses", getPublishedCourses);
  if (!result.ok) return null;
  const featured = result.data.filter((course) => course.isFeatured);
  const courses = (featured.length > 0 ? featured : result.data).slice(0, limit ?? 9);

  if (courses.length === 0) {
    return (
      <p className="lede rounded-[28px] border-[1.5px] border-dashed border-rubi/40 px-6 py-10 text-center">
        Our class list is being updated. Call or WhatsApp us to hear about the classes running now.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-x-7 gap-y-14">
      {courses.map((course, index) => (
        <CourseTeaser key={course.slug} course={course} index={index} />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Cakes                                                               */
/* ------------------------------------------------------------------ */

async function CakeCircles() {
  const result = await attempt("homepage cakes", getHomepageCakes);
  const cakes = result.ok ? result.data : [];
  // Nothing to show until a published cake is marked "Show on homepage".
  if (cakes.length === 0) return null;
  // Two circles per row (the third sits under the first), one per row on small phones.
  return (
    <div className="mx-auto grid w-full max-w-[300px] flex-[1.4_1_520px] grid-cols-1 gap-x-6 gap-y-9 min-[520px]:max-w-[620px] min-[520px]:grid-cols-2">
      {cakes.map((cake) => (
        <CakeCircle key={cake.id} cake={cake} />
      ))}
    </div>
  );
}

/**
 * "Made with care" cake section. The homepage schema has no cake section,
 * so the copy is the design's; the cakes are the published cakes marked
 * "Show on homepage" in Admin › Cake Shop (up to three).
 */
export function HomeCakes({ contact }: { contact: SiteContact }) {
  return (
    <section className="border-y border-rubi/12 bg-white">
      <div className="wrap flex flex-wrap items-center gap-14 py-[104px]">
        <div data-reveal className="flex flex-[1_1_360px] flex-col gap-5">
          <p className="eyebrow">Made with care</p>
         <h2 className="display text-[clamp(36px,5vw,64px)]">
  <span className="whitespace-nowrap">Something special</span>
  <br />
  for every
  <br />
  <em>celebration.</em>
</h2>
          <p className="lede">
            Explore our cake creations and discover something delicious for your next celebration or special occasion.
          </p>
          <p className="lede">
            From attractive designs to delightful flavours, our cakes are prepared with care. Browse the available
            creations and contact us directly to enquire about an order.
          </p>
          <InfoNotes
            items={[
              { icon: <ChatIcon />, label: "Orders via WhatsApp" },
              { icon: <PinIcon />, label: "Pickup from the academy" },
            ]}
          />
          <div className="mt-1.5 flex flex-wrap gap-3">
            <ButtonLink href="/cakes">Explore Our Cakes</ButtonLink>
            <ButtonLink tone="outline" href={waLink(contact.whatsappNumber, CAKE_ENQUIRY_MESSAGE)}>
              Order on WhatsApp
            </ButtonLink>
          </div>
        </div>
        <CakeCircles />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Gallery preview                                                     */
/* ------------------------------------------------------------------ */

const spotClass = {
  tall: "row-span-2 rounded-[20px]",
  square: "rounded-[20px]",
  arch: "row-span-2 rounded-[999px_999px_20px_20px]",
} as const;

/**
 * The admin's 8 homepage spots (Admin.dc.html), filled in display order.
 * Until the admin picks photos for the homepage, the spots are filled with
 * the photos published on the Gallery page, so the section is not left out.
 */
export async function HomeGallery({ section }: { section: ResolvedSection }) {
  const picked = await attempt("homepage gallery", getHomepageGalleryItems);
  let photos = picked.ok ? picked.data : [];
  if (picked.ok && photos.length === 0) {
    const gallery = await attempt("homepage gallery fallback", getGalleryItems);
    photos = gallery.ok ? gallery.data : [];
  }
  const items = photos.slice(0, SPOT_SHAPES.length);
  if (items.length === 0) return null;

  const [button] = section.buttons;
  return (
    <section className="wrap flex flex-col gap-12 pt-28 pb-[120px]">
      <div data-reveal className="mx-auto flex max-w-[720px] flex-col items-center gap-[18px] text-center">
        {section.subheading ? <p className="eyebrow">{section.subheading}</p> : null}
        <h2 className="display text-[clamp(44px,6vw,80px)]">
          <Emph text={section.heading} />
        </h2>
        {paragraphs(section.description).map((text, index) => (
          <p key={index} className="lede">
            {text}
          </p>
        ))}
      </div>
      <div className="grid auto-rows-[220px] grid-cols-[repeat(auto-fill,minmax(min(100%,240px),1fr))] gap-4 [grid-auto-flow:dense]">
        {items.map((item, index) => (
          <figure key={item.id} data-reveal="fade" className={cn("relative m-0 overflow-hidden", spotClass[SPOT_SHAPES[index]])}>
            <FillImage
              image={{ url: item.image.url, alt: item.image.alt || item.caption || item.title }}
              sizes={zoomSizes("(max-width: 600px) 100vw, 300px")}
            />
            <figcaption className="absolute bottom-3 left-3 rounded-[4px] bg-crudo px-3 py-1.5 text-[12px] font-semibold text-rubi">
              {galleryCategoryLabel(item.category)}
            </figcaption>
          </figure>
        ))}
      </div>
      {button ? (
        <ButtonLink tone="outline" href={button.href} className="self-center">
          {button.label}
        </ButtonLink>
      ) : null}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Testimonials                                                        */
/* ------------------------------------------------------------------ */

export async function HomeTestimonials({ section }: { section: ResolvedSection }) {
  const result = await attempt("homepage testimonials", getPublishedTestimonials);
  const testimonials = result.ok ? result.data.slice(0, section.itemsToShow ?? 3) : [];
  if (testimonials.length === 0) return null;

  const [button] = section.buttons;
  return (
    <section className="relative">
      <Scallop color="#7E0F0D" id="testimonials-scallop" />
      <div className="bg-rubi text-crudo">
        <div className="wrap flex flex-col gap-12 pt-[88px] pb-[104px]">
          <div data-reveal className="flex flex-wrap items-end justify-between gap-x-16 gap-y-6">
            <div className="flex max-w-[640px] flex-col gap-[18px]">
              {section.subheading ? <p className="eyebrow text-flamingo">{section.subheading}</p> : null}
              <h2 className="display text-[clamp(42px,5.4vw,72px)] text-crudo">
                <Emph text={section.heading} />
              </h2>
            </div>
            {section.description ? (
              <p className="m-0 max-w-[420px] text-[16px] leading-normal text-crudo/86">{section.description}</p>
            ) : null}
          </div>
         <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),380px))] gap-6">
            {testimonials.map((testimonial) => (
              <TestimonialCard key={testimonial.id} testimonial={testimonial} />
            ))}
          </div>
          {button ? (
            <ButtonLink tone="flamingo" href={button.href} className="self-start">
              {button.label}
            </ButtonLink>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Final call to action                                                */
/* ------------------------------------------------------------------ */

export function HomeCallToAction({ section }: { section: ResolvedSection }) {
  return (
    <section data-reveal className="wrap pt-28 pb-[120px]">
      <StampFrame innerClassName="flex flex-col items-center gap-[22px] px-[clamp(24px,5vw,64px)] py-[clamp(40px,6vw,80px)] text-center">
        {section.subheading ? (
          <p className="script m-0 text-[44px]">{section.subheading}</p>
        ) : null}
        <h2 className="display max-w-[860px] text-[clamp(44px,6vw,84px)]">
          <Emph text={section.heading} plain={!section.heading.includes("*")} />
        </h2>
        {paragraphs(section.description).map((text, index) => (
          <p key={index} className="lede max-w-[640px]">
            {text}
          </p>
        ))}
        <ButtonRow buttons={section.buttons} className="mt-2 justify-center" />
      </StampFrame>
    </section>
  );
}
