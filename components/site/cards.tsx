import Link from "next/link";

import { whatsappMessages } from "@/lib/config";
import type { Cake } from "@/lib/public/cakes";
import { waLink } from "@/lib/public/contact";
import { articleDate, articleMinutes, formatDate, initial } from "@/lib/public/text";
import type { PublicArticle, PublicCourse, PublicTestimonial } from "@/lib/public/types";
import { cn } from "@/lib/utils";

import { ButtonLink, FillImage, PhotoPlaceholder, Tag } from "./primitives";

const tileTone = (index: number) => (index % 2 ? "bg-blush" : "bg-flamingo");

/* ------------------------------------------------------------------ */
/* Courses                                                             */
/* ------------------------------------------------------------------ */

function CourseArch({ course, index }: { course: PublicCourse; index: number }) {
  return (
    <div className="relative mx-2.5 -mt-11 mb-1.5 aspect-[5/4] overflow-hidden rounded-[999px_999px_22px_22px] bg-biscuit">
      {course.coverImage ? (
        <FillImage
          image={{ url: course.coverImage.url, alt: course.coverImage.alt || course.title }}
          sizes="(max-width: 720px) 90vw, 380px"
          priority={index < 3}
        />
      ) : (
        <PhotoPlaceholder biscuit label={`Photo · ${course.title}`} className="size-full rounded-[inherit]" />
      )}
    </div>
  );
}

/** Homepage course card: the whole arched tile links to the class. */
export function CourseTeaser({ course, index }: { course: PublicCourse; index: number }) {
  return (
    <Link
      href={`/classes/${course.slug}`}
      data-reveal
      className="group flex flex-col pt-11 text-merlot no-underline"
    >
      <div className={cn("flex flex-1 flex-col gap-3 rounded-[28px] px-[26px] pb-[26px]", tileTone(index))}>
        <CourseArch course={course} index={index} />
        <span className="eyebrow text-[11px]">{course.isFeatured ? "Featured · In person" : "In person"}</span>
        <h3 className="display text-[32px]">{course.title}</h3>
        <span className="mt-auto text-[14px] font-semibold text-rubi group-hover:underline">View details →</span>
      </div>
    </Link>
  );
}

/** Classes page card with description and enquiry buttons. */
export function CourseCard({
  course,
  index,
  whatsappNumber,
}: {
  course: PublicCourse;
  index: number;
  whatsappNumber: string;
}) {
  return (
    <article data-reveal className="flex flex-col pt-11">
      <div className={cn("flex flex-1 flex-col gap-3.5 rounded-[28px] px-[26px] pb-[26px]", tileTone(index))}>
        <CourseArch course={course} index={index} />
        <div className="flex flex-wrap gap-2">
          <Tag>In person</Tag>
          {course.isFeatured ? <Tag tone="crudo">Featured</Tag> : null}
        </div>
        <h3 className="display text-[34px]">{course.title}</h3>
        <p className="m-0 text-[15px] leading-normal">{course.shortDescription}</p>
        <div className="mt-auto flex flex-wrap gap-2.5 pt-2">
          <ButtonLink href={`/classes/${course.slug}`} aria-label={`View details: ${course.title}`}>
            View Details
          </ButtonLink>
          <ButtonLink
            tone="outline"
            href={waLink(whatsappNumber, whatsappMessages.course(course.title))}
            aria-label={`WhatsApp enquiry: ${course.title}`}
          >
            WhatsApp Enquiry
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Cakes                                                               */
/* ------------------------------------------------------------------ */

/** Homepage cake: circular photo in a flamingo ring. */
export function CakeCircle({ cake }: { cake: Cake }) {
  return (
    <Link href={`/cakes/${cake.slug}`} data-reveal className="group relative flex flex-col gap-3 text-merlot no-underline">
      <div className="relative aspect-square overflow-hidden rounded-full border-8 border-flamingo">
        <FillImage image={cake.images[0]} sizes="300px" />
      </div>
      <span className="display text-center text-[28px] [overflow-wrap:anywhere] ">{cake.name}</span>
      <span className="text-center text-[13px] text-muted-ink">
        {cake.price ? `${cake.price} · availability on enquiry` : "Price & availability on enquiry"}
      </span>
    </Link>
  );
}

/** "You may also like" cake tile. */
export function CakeTile({ cake, index }: { cake: Cake; index: number }) {
  return (
    <Link href={`/cakes/${cake.slug}`} data-reveal className="group flex flex-col gap-3 text-merlot no-underline">
      <div className={cn("rounded-[28px] p-6", tileTone(index))}>
        <div className="relative aspect-square overflow-hidden rounded-full">
          <FillImage image={cake.images[0]} sizes="(max-width: 720px) 80vw, 260px" />
        </div>
      </div>
      <span className="display text-[28px] [overflow-wrap:anywhere] group-hover:underline">{cake.name}</span>
      <span className="text-[14px] text-muted-ink">{cake.price || "Price on enquiry"}</span>
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Journal                                                             */
/* ------------------------------------------------------------------ */

const coverTones = ["bg-flamingo", "bg-biscuit", "bg-blush"];

/** What a journal card needs; computed on the server so article bodies stay there. */
export type JournalSummary = {
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  coverImage: PublicArticle["coverImage"];
  meta: string;
};

export function articleMeta(article: PublicArticle, withAuthor = false): string {
  return [
    withAuthor ? article.author.name : null,
    formatDate(articleDate(article)) || null,
    `${articleMinutes(article)} min read`,
  ]
    .filter(Boolean)
    .join(" · ");
}

export function toJournalSummary(article: PublicArticle): JournalSummary {
  return {
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    category: article.category,
    coverImage: article.coverImage,
    meta: articleMeta(article),
  };
}

export function JournalCard({
  article,
  index,
  compact = false,
}: {
  article: JournalSummary;
  index: number;
  compact?: boolean;
}) {
  return (
    <Link
      href={`/journal/${article.slug}`}
      data-reveal
      className={cn("group flex flex-col text-merlot no-underline", compact ? "gap-3" : "gap-3.5")}
    >
      <div className={cn("relative aspect-[3/2] overflow-hidden rounded-[20px]", coverTones[index % 3])}>
        {article.coverImage ? (
          <FillImage image={{ url: article.coverImage.url, alt: "" }} sizes="(max-width: 720px) 90vw, 400px" />
        ) : null}
      </div>
      <span className="eyebrow text-[11px]">{article.category}</span>
      {compact ? (
        <span className="display text-[28px] leading-[1.05] group-hover:underline">{article.title}</span>
      ) : (
        <h3 className="display text-[30px] leading-[1.02] group-hover:underline">{article.title}</h3>
      )}
      {compact ? null : (
        <>
          <p className="m-0 text-[15px] leading-normal text-muted-ink">{article.excerpt}</p>
          <span className="text-[13px] text-muted-ink">{article.meta}</span>
        </>
      )}
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Testimonials                                                        */
/* ------------------------------------------------------------------ */

export function Avatar({
  name,
  image,
  size = 48,
  className = "",
}: {
  name: string;
  image: PublicTestimonial["studentImage"];
  size?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={cn(
        "relative flex flex-none items-center justify-center overflow-hidden rounded-full bg-flamingo font-serif text-[22px] text-rubi",
        className
      )}
    >
      {image ? <FillImage image={{ url: image.url, alt: "" }} sizes={`${size}px`} /> : initial(name)}
    </span>
  );
}

/** Review stars as text, read out as "Rated 5 out of 5". */
export function Rating({ value, className = "" }: { value: number; className?: string }) {
  const stars = Math.max(0, Math.min(5, Math.round(value)));
  return (
    <span className={cn("text-[15px] tracking-[0.12em] text-rubi", className)}>
      <span aria-hidden="true">{"★".repeat(stars)}{"☆".repeat(5 - stars)}</span>
      <span className="sr-only">Rated {stars} out of 5</span>
    </span>
  );
}

/** Homepage testimonial card on the rubí band. */

/** Homepage testimonial card on the rubí band. */
export function TestimonialCard({
  testimonial,
}: {
  testimonial: PublicTestimonial;
}) {
  return (
    <figure
      data-reveal
      className="m-0 flex h-[520px] w-full flex-col gap-[18px] overflow-hidden rounded-[24px] bg-crudo p-7 text-merlot"
    >
      <span
        aria-hidden="true"
        className="h-[30px] flex-none font-serif text-[72px] leading-[0.5] text-rubi"
      >
        “
      </span>

      <blockquote className="m-0 line-clamp-4 font-serif text-[23px] leading-[1.3] text-rubi">
        {testimonial.review}
      </blockquote>

      {testimonial.studentImage ? (
        <div className="relative h-[180px] w-full flex-none overflow-hidden rounded-2xl">
          <FillImage
            image={{
              url: testimonial.studentImage.url,
              alt:
                testimonial.studentImage.alt ||
                `Photo shared by ${testimonial.studentName}`,
            }}
            sizes="(max-width: 720px) 90vw, 360px"
          />
        </div>
      ) : null}

      <figcaption className="mt-auto flex flex-none items-center gap-3 border-t-[1.5px] border-dashed border-rubi/30 pt-4">
        <Avatar
          name={testimonial.studentName}
          image={null}
        />

        <span className="flex flex-col text-[14px]">
          <strong className="font-semibold">
            {testimonial.studentName}
          </strong>

          {testimonial.courseName ? (
            <span className="text-muted-ink">
              {testimonial.courseName}
            </span>
          ) : null}
        </span>
      </figcaption>
    </figure>
  );
}
