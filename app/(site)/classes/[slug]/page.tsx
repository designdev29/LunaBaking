import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { SparkleIcon } from "@/components/site/icons";
import {
  ButtonLink,
  Crumb,
  Emph,
  FillImage,
  PhotoPlaceholder,
  StampFrame,
  Tag,
} from "@/components/site/primitives";
import { SplitSkeleton } from "@/components/site/skeletons";
import { getCoursePreview } from "@/lib/admin/content-data";
import { siteConfig, whatsappMessages } from "@/lib/config";
import { waLink } from "@/lib/public/contact";
import { attempt, getPublishedCourse, getSiteContact } from "@/lib/public/content";
import { formatFee, paragraphs, summary } from "@/lib/public/text";
import type { PublicCourse, SiteContact } from "@/lib/public/types";

type Props = PageProps<"/classes/[slug]">;

/**
 * `?preview=<course id>` shows the saved draft instead of the published
 * version (the admin "Preview course" button). It only works for a
 * signed-in admin; for anyone else the parameter is ignored.
 */
async function previewOf(searchParams: Props["searchParams"]): Promise<PublicCourse | null> {
  const { preview } = await searchParams;
  if (typeof preview !== "string" || !preview) return null;
  const result = await attempt("course preview", () => getCoursePreview(preview));
  return result.ok ? result.data : null;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const preview = await previewOf(searchParams);
  if (preview) {
    return { title: `Preview: ${preview.title}`, robots: { index: false, follow: false } };
  }
  const { slug } = await params;
  const result = await attempt("course metadata", () => getPublishedCourse(slug));
  const course = result.ok ? result.data : null;
  if (!course) return { title: "Baking class" };
  return {
    title: course.seo.title ? { absolute: course.seo.title } : course.title,
    description: course.seo.description || summary(course.shortDescription),
    alternates: { canonical: `/classes/${course.slug}` },
    openGraph: course.coverImage
      ? { images: [{ url: course.coverImage.url, alt: course.coverImage.alt || course.title }] }
      : undefined,
  };
}

/** Photos shown as thumbnails under the hero arch; any further photos get their own section. */
const HERO_THUMBS = 3;

/**
 * CourseDetail.dc.html. Every course fact comes from the published course
 * snapshot (getPublishedCourse reads only `publishedContent`, so drafts are
 * never shown). Optional facts are left out when empty; the design's
 * "[To be confirmed]" rows have no course field and are not rendered.
 */
export default function CoursePage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<SplitSkeleton />}>
      <CourseContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function CourseContent({ params, searchParams }: Pick<Props, "params" | "searchParams">) {
  const { slug } = await params;
  const [preview, contact] = await Promise.all([previewOf(searchParams), getSiteContact()]);
  let course = preview;
  if (!course) {
    const result = await attempt("course", () => getPublishedCourse(slug));
    if (!result.ok) throw new Error("The class could not be loaded.");
    course = result.data;
  }
  if (!course) notFound();

  const enquiry = waLink(contact.whatsappNumber, whatsappMessages.course(course.title));

  return (
    <>
      {preview ? (
        <p
          role="status"
          className="sticky top-[var(--site-header-h,0px)] z-50 m-0 bg-merlot px-5 py-2.5 text-center text-[14px] text-crudo"
        >
          <strong className="font-semibold">Preview</strong> · the last saved version of this class. Visitors see it
          after you publish.
        </p>
      ) : null}
      <CourseHero course={course} contact={contact} enquiry={enquiry} />
      <CourseLearning course={course} />
      <CourseModules course={course} />
      <CourseFormat course={course} />
      <MorePhotos course={course} />
      <CourseFaq />
      <section data-reveal className="wrap pb-[120px]">
        <StampFrame innerClassName="flex flex-col items-center gap-5 px-6 py-[clamp(40px,6vw,72px)] text-center">
          <h2 className="display text-[clamp(44px,6vw,80px)]">
            Ready to learn the <Emph text={`${course.title}?`} />
          </h2>
          <p className="lede max-w-[560px]">
            Contact {siteConfig.name} to know more about the class and available enrolment options.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <ButtonLink href={enquiry}>Enquire on WhatsApp</ButtonLink>
            <ButtonLink tone="outline" href={contact.phoneHref}>
              Call {contact.phoneDisplay}
            </ButtonLink>
          </div>
        </StampFrame>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Hero: arch photo + thumbnails | title, description, facts, CTAs     */
/* ------------------------------------------------------------------ */

function CourseHero({
  course,
  contact,
  enquiry,
}: {
  course: PublicCourse;
  contact: SiteContact;
  enquiry: string;
}) {
  const fee = formatFee(course.fee);
  // Only facts the admin has filled in. Prerequisites and materials are in
  // the design as "[To be confirmed]" but have no course field.
  const facts: { label: string; value: string; tone: string }[] = [
    { label: "Class format", value: "In person", tone: "text-rubi" },
    ...(course.duration ? [{ label: "Duration", value: course.duration, tone: "text-merlot" }] : []),
    ...(fee ? [{ label: "Fees", value: fee, tone: "text-merlot" }] : []),
    ...(course.nextBatch ? [{ label: "Upcoming batch", value: course.nextBatch, tone: "text-merlot" }] : []),
    ...(course.certificateOnCompletion
      ? [{ label: "Certificate", value: "On completion", tone: "text-merlot" }]
      : []),
  ];
  const thumbs = course.images.slice(0, HERO_THUMBS);

  return (
    <section className="wrap flex flex-wrap items-start gap-14 pt-12 pb-24">
      <div className="flex flex-[1.1_1_480px] flex-col gap-4">
        <div className="relative box-border flex aspect-[5/4] items-end justify-center rounded-[999px_999px_28px_28px] bg-flamingo pt-8">
          <div className="relative -mb-[8%] aspect-square w-[82%] overflow-hidden rounded-full border-8 border-crudo bg-biscuit">
            {course.coverImage ? (
              <FillImage
                image={{ url: course.coverImage.url, alt: course.coverImage.alt || course.title }}
                sizes="(max-width: 900px) 75vw, 460px"
                priority
              />
            ) : (
              <PhotoPlaceholder biscuit label={`Photo · ${course.title}`} className="size-full" />
            )}
          </div>
        </div>
        {thumbs.length > 0 ? (
          <ul className="m-0 mt-7 grid list-none grid-cols-3 gap-3 p-0" aria-label={`${course.title} photos`}>
            {thumbs.map((image, index) => (
              <li key={`${image.url}-${index}`} className="relative aspect-square overflow-hidden rounded-2xl bg-biscuit">
                <FillImage
                  image={{ url: image.url, alt: image.alt || `${course.title} — photo ${index + 2}` }}
                  sizes="(max-width: 900px) 30vw, 180px"
                />
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="flex flex-[1_1_420px] flex-col gap-[22px]">
        <Crumb
          items={[
            { label: "Home", href: "/" },
            { label: "Baking Classes", href: "/classes" },
            { label: course.title.replace(/\*/g, "") },
          ]}
        />
        <Tag className="self-start px-3 py-[7px]">In-person class · {siteConfig.address.locality}</Tag>
        <h1 className="display text-[clamp(56px,7vw,96px)]">
          <Emph text={course.title} />
        </h1>
        <p className="lede text-[19px]">{course.shortDescription}</p>
        {paragraphs(course.description).map((paragraph, index) => (
          <p key={index} className="lede">
            {paragraph}
          </p>
        ))}
        <dl className="m-0 mt-2 border-t-[1.5px] border-rubi">
          {facts.map((fact) => (
            <div key={fact.label} className="flex justify-between gap-4 border-b border-rubi/18 py-[13px] text-[15px]">
              <dt className="font-semibold">{fact.label}</dt>
              <dd className={`m-0 text-right ${fact.tone}`}>{fact.value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={enquiry}>Enquire About This Class</ButtonLink>
          <ButtonLink tone="outline" href={contact.phoneHref}>
            Call {contact.phoneDisplay}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* What you will learn (learning outcomes)                            */
/* ------------------------------------------------------------------ */

function CourseLearning({ course }: { course: PublicCourse }) {
  if (course.learningOutcomes.length === 0) return null;
  return (
    <section className="border-y border-rubi/12 bg-white">
      <div className="wrap flex flex-wrap gap-14 py-24">
        <div data-reveal className="flex flex-[1_1_300px] flex-col gap-4">
          <p className="eyebrow">The syllabus</p>
          <h2 className="display text-[clamp(44px,5vw,68px)]">
            What You Will <em>Learn</em>
          </h2>
        </div>
        <ol className="m-0 grid flex-[2_1_560px] list-none grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-x-10 p-0">
          {course.learningOutcomes.map((point, index) => (
            <li
              key={`${point}-${index}`}
              data-reveal
              className="flex items-baseline gap-[18px] border-b-[1.5px] border-dashed border-rubi/35 py-[22px]"
            >
              <span aria-hidden="true" className="min-w-10 font-serif text-[34px] text-rubi italic">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="text-[17px] leading-normal">{point}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/**
 * Syllabus modules. Not in CourseDetail.dc.html and not editable in the
 * admin form, but part of the course schema; shown only if a course has them.
 */
function CourseModules({ course }: { course: PublicCourse }) {
  if (course.syllabus.length === 0) return null;
  return (
    <section className="wrap flex flex-wrap gap-14 pt-[104px]">
      <div data-reveal className="flex flex-[1_1_300px] flex-col gap-4">
        <p className="eyebrow">Class outline</p>
        <h2 className="display text-[clamp(40px,4.6vw,60px)]">
          Step by step, <em>bake by bake.</em>
        </h2>
      </div>
      <ol className="m-0 flex flex-[2_1_560px] list-none flex-col p-0">
        {course.syllabus.map((module, index) => (
          <li key={`${module.title}-${index}`} data-reveal className="flex gap-5 border-b-[1.5px] border-dashed border-rubi/35 py-[26px]">
            <span className="min-w-12 font-serif text-[44px] leading-[0.9] text-rubi italic">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="flex flex-col gap-1.5">
              <strong className="font-serif text-[26px] font-normal text-rubi">{module.title}</strong>
              {module.description ? <span className="text-[15.5px] leading-normal">{module.description}</span> : null}
              {module.topics.length > 0 ? (
                <ul className="m-0 mt-1 flex list-none flex-wrap gap-2 p-0">
                  {module.topics.map((topic) => (
                    <li key={topic}>
                      <Tag tone="petal" className="tracking-[0.08em] normal-case">
                        {topic}
                      </Tag>
                    </li>
                  ))}
                </ul>
              ) : null}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Who can join + how the class works                                  */
/* ------------------------------------------------------------------ */

/** The in-person format is the same for every class (classFormat is always "in-person"). */
const HOW_IT_WORKS = ["Demonstration", "Hands-on practice", "Guidance & doubts"];

function CourseFormat({ course }: { course: PublicCourse }) {
  return (
    <section className="wrap grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-6 py-[104px]">
      {course.whoCanJoin.length > 0 ? (
        <div data-reveal className="flex flex-col gap-4 rounded-[28px] bg-flamingo p-[clamp(28px,4vw,40px)]">
          <h2 className="display text-[44px]">
            Who Can <em>Join?</em>
          </h2>
          {/* CourseDetail.dc.html: the first line is the description, any further lines are small notes. */}
          {course.whoCanJoin.map((line, index) => (
            <p
              key={`${line}-${index}`}
              className={index === 0 ? "lede" : "m-0 text-[14px] leading-normal text-muted-ink"}
            >
              {line}
            </p>
          ))}
        </div>
      ) : null}
      <div data-reveal className="flex flex-col gap-4 rounded-[28px] border-[1.5px] border-rubi p-[clamp(28px,4vw,40px)]">
        <h2 className="display text-[44px]">
          How the Class <em>Works</em>
        </h2>
        <p className="lede">Learn through in-person instruction, practical demonstrations and guided baking activities.</p>
        <ul className="m-0 mt-auto flex list-none flex-wrap gap-x-6 gap-y-2.5 border-t-[1.5px] border-dashed border-rubi/30 px-0 pt-4 pb-0">
          {HOW_IT_WORKS.map((label) => (
            <li key={label} className="inline-flex items-center gap-2 text-[15px] font-medium text-rubi">
              <SparkleIcon size={14} strokeWidth={1.4} className="flex-none" />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Photos beyond the hero thumbnails, so no uploaded photo is hidden. */
function MorePhotos({ course }: { course: PublicCourse }) {
  const rest = course.images.slice(HERO_THUMBS);
  if (rest.length === 0) return null;
  return (
    <section className="wrap flex flex-col gap-10 pb-[104px]">
      <h2 data-reveal className="display text-[clamp(40px,4.6vw,60px)]">
        From the <em>class</em>
      </h2>
      <div className="grid auto-rows-[220px] grid-cols-[repeat(auto-fill,minmax(min(100%,240px),1fr))] gap-4 [grid-auto-flow:dense]">
        {rest.map((image, index) => (
          <div
            key={`${image.url}-${index}`}
            data-reveal="fade"
            className={
              index % 3 === 0
                ? "relative row-span-2 overflow-hidden rounded-[999px_999px_20px_20px] bg-biscuit"
                : "relative overflow-hidden rounded-[20px] bg-biscuit"
            }
          >
            <FillImage
              image={{ url: image.url, alt: image.alt || `${course.title} — photo ${index + HERO_THUMBS + 2}` }}
              sizes="(max-width: 600px) 100vw, 300px"
            />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* FAQ (CourseDetail.dc.html; there is no FAQ model, as on /faq)       */
/* ------------------------------------------------------------------ */

const COURSE_FAQ = [
  {
    q: "Do I need previous baking experience?",
    a: "The requirements depend on the selected class. Contact us to confirm whether the course is suitable for beginners.",
  },
  {
    q: "Are the classes conducted in person?",
    a: `Yes. ${siteConfig.name} conducts its baking classes at its location in ${siteConfig.locationShort}.`,
  },
  {
    q: "How can I enrol?",
    a: "Contact the academy by WhatsApp or phone to discuss availability, fees and enrolment.",
  },
];

function CourseFaq() {
  return (
    <section className="wrap flex flex-wrap gap-14 pb-[104px]">
      <div data-reveal className="flex flex-[1_1_300px] flex-col items-start gap-4">
        <p className="eyebrow">Good to know</p>
        <h2 className="display text-[clamp(40px,4.6vw,60px)]">
          Frequently Asked <em>Questions</em>
        </h2>
      <Link
  href="/faq#classes"
  className="text-[15px] font-semibold underline underline-offset-4"
>
  See all FAQs →
</Link>
      </div>
      <div data-reveal className="flex-[2_1_560px] border-t-[1.5px] border-rubi">
        {COURSE_FAQ.map((item, index) => (
          <details key={item.q} className="faq-item" open={index === 0}>
            <summary>{item.q}</summary>
            <p className="lede mt-3">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
