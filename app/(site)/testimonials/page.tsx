import type { Metadata } from "next";
import { Suspense } from "react";

import { Avatar, Rating } from "@/components/site/cards";
import { CheckCircleIcon } from "@/components/site/icons";
import { ButtonLink, Crumb, EmptyState, FillImage, LoadError, StampFrame } from "@/components/site/primitives";
import { CardGridSkeleton } from "@/components/site/skeletons";
import { WithContact } from "@/components/site/with-contact";
import { whatsappMessages } from "@/lib/config";
import { waLink } from "@/lib/public/contact";
import { attempt, getPublishedTestimonials } from "@/lib/public/content";
import { formatDate } from "@/lib/public/text";
import type { PublicTestimonial } from "@/lib/public/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Student Experiences",
  description:
    "Read about the experiences of students who have learned, practised and created at Luna Baking Academy in Villukuri, Kanyakumari.",
  alternates: { canonical: "/testimonials" },
};

/** Testimonials.dc.html — published testimonials only. */
export default function TestimonialsPage() {
  return (
    <>
      <section className="wrap flex flex-col items-center gap-[18px] pt-12 pb-[72px] text-center">
        <Crumb items={[{ label: "Home", href: "/" }, { label: "Testimonials" }]} />
        <p className="eyebrow">Experiences at Luna</p>
        <h1 className="display max-w-[1040px] text-[clamp(56px,8.4vw,120px)]">
          Stories from Our Baking <em>Community</em>
        </h1>
        <div className="flex max-w-[660px] flex-col items-center gap-3">
          <p className="lede">
            Every student has a different reason for starting their baking journey. We are happy to be part of their
            learning experience.
          </p>
          <p className="lede">
            Read about the experiences of students who have learned, practised and created at Luna Baking Academy.
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <section className="wrap pb-24">
            <CardGridSkeleton />
          </section>
        }
      >
        <TestimonialsContent />
      </Suspense>

      <section data-reveal className="wrap pb-[120px]">
        <StampFrame innerClassName="flex flex-col items-center gap-[18px] px-6 py-[clamp(40px,6vw,72px)] text-center">
          <h2 className="display text-[clamp(44px,6vw,80px)]">
            Learning is better when we grow <em>together.</em>
          </h2>
          <div className="flex flex-wrap justify-center gap-3">
            <ButtonLink href="/classes">Explore Our Classes</ButtonLink>
            <WithContact>
              {(contact) => (
                <ButtonLink tone="outline" href={waLink(contact.whatsappNumber, whatsappMessages.general)}>
                  Ask About Classes
                </ButtonLink>
              )}
            </WithContact>
          </div>
        </StampFrame>
      </section>
    </>
  );
}

async function TestimonialsContent() {
  const result = await attempt("testimonials", getPublishedTestimonials);
  if (!result.ok) {
    return (
      <section className="wrap pb-24">
        <LoadError what="student experiences" />
      </section>
    );
  }
  const [featured, ...rest] = result.data;
  if (!featured) {
    return (
      <section className="wrap pb-24">
        <EmptyState title="Student stories are on their way">
          We share experiences only with our students&apos; permission. Please check back soon.
        </EmptyState>
      </section>
    );
  }

  return (
    <>
      <section className="wrap pb-20">
        <FeaturedTestimonial testimonial={featured} />
      </section>
      <section className="wrap pb-24">
        {rest.length > 0 ? (
          <div className="columns-[300px] gap-6">
            {rest.map((testimonial, index) => (
              <TestimonialTile key={testimonial.id} testimonial={testimonial} index={index} />
            ))}
          </div>
        ) : null}
        <p className="mx-auto mt-2 flex max-w-[640px] items-center justify-center gap-2.5 text-center text-[14.5px] text-[#6B4146] italic">
          <CheckCircleIcon className="text-rubi" />
          Every experience is shared by a real student and published only with their permission.
        </p>
      </section>
    </>
  );
}

function FeaturedTestimonial({ testimonial }: { testimonial: PublicTestimonial }) {
  const date = formatDate(testimonial.publishedAt);
  return (
    <figure data-reveal className="m-0 flex flex-wrap items-center gap-12 rounded-[32px] bg-rubi p-[clamp(28px,5vw,64px)] text-crudo">
      {testimonial.studentImage ? (
        <StampFrame pad="p-3.5" className="flex-[1_1_300px]" innerClassName="p-3">
          <div className="relative aspect-square overflow-hidden">
            <FillImage
              image={{
                url: testimonial.studentImage.url,
                alt: testimonial.studentImage.alt || `Photo shared by ${testimonial.studentName}`,
              }}
              sizes="(max-width: 900px) 90vw, 400px"
            />
          </div>
        </StampFrame>
      ) : null}
      <div className="flex flex-[1.5_1_420px] flex-col gap-[22px]">
        <span className="eyebrow text-flamingo">{testimonial.isFeatured ? "Featured experience" : "Student experience"}</span>
        <Rating value={testimonial.rating} className="text-flamingo" />
        <blockquote className="m-0 font-serif text-[clamp(30px,3.4vw,46px)] leading-[1.15] [overflow-wrap:anywhere]">
          “{testimonial.review}”
        </blockquote>
        <figcaption className="flex items-center gap-3.5 border-t-[1.5px] border-dashed border-flamingo/50 pt-[18px]">
          <Avatar name={testimonial.studentName} image={null} size={56} />
          <span className="flex min-w-0 flex-col text-[15px] [overflow-wrap:anywhere]">
            <strong>{testimonial.studentName}</strong>
            {testimonial.courseName || date ? (
              <span className="text-crudo/80">{[testimonial.courseName, date].filter(Boolean).join(" · ")}</span>
            ) : null}
          </span>
        </figcaption>
      </div>
    </figure>
  );
}

const tileStyle = [
  "bg-white border-[1.5px] border-rubi/25",
  "bg-flamingo",
  "bg-white border-[1.5px] border-rubi/25",
  "bg-blush",
  "bg-white border-[1.5px] border-rubi/25",
  "bg-flamingo",
];

function TestimonialTile({ testimonial, index }: { testimonial: PublicTestimonial; index: number }) {
  return (
    <figure data-reveal className={cn("m-0 mb-6 flex break-inside-avoid flex-col gap-4 rounded-[24px] p-7", tileStyle[index % tileStyle.length])}>
      {testimonial.studentImage ? (
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
          <FillImage
            image={{
              url: testimonial.studentImage.url,
              alt: testimonial.studentImage.alt || `Photo shared by ${testimonial.studentName}`,
            }}
            sizes="(max-width: 700px) 90vw, 380px"
          />
        </div>
      ) : null}
      <Rating value={testimonial.rating} />
      <blockquote className="m-0 font-serif text-[23px] leading-[1.3] text-rubi [overflow-wrap:anywhere]">“{testimonial.review}”</blockquote>
      <figcaption className="border-t-[1.5px] border-dashed border-rubi/30 pt-3.5 text-[14px] [overflow-wrap:anywhere]">
        <strong>{testimonial.studentName}</strong>
        {testimonial.courseName ? (
          <>
            <br />
            <span className="text-muted-ink">{testimonial.courseName}</span>
          </>
        ) : null}
      </figcaption>
    </figure>
  );
}
