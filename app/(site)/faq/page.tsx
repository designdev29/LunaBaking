import type { Metadata } from "next";

import { Suspense } from "react";

import { ButtonLink, Crumb, LoadError, StampFrame } from "@/components/site/primitives";
import { whatsappMessages } from "@/lib/config";
import { defaultFaqGroups, faqGroupTitle, type FaqGroupContent } from "@/lib/faq";
import { defaultSiteContact, waLink } from "@/lib/public/contact";
import { attempt, getPublishedFaqs, getSiteContact } from "@/lib/public/content";
import { paragraphs } from "@/lib/public/text";
import { TextSkeleton } from "@/components/site/skeletons";
import type { SiteContact } from "@/lib/public/types";

export const metadata: Metadata = {
  title: { absolute: "Baking Classes & Cake Order FAQs | Luna Baking Academy" },
  description:
    "Answers to common questions about offline baking classes, enrolment, cake orders, pickup and contacting Luna Baking Academy in Kanyakumari.",
  alternates: { canonical: "/faq" },
};

/** Placeholder while the published FAQs are read (no stale questions flash). */
function Fallback() {
  return (
    <section className="wrap flex flex-col gap-8 pb-[104px]">
      <TextSkeleton lines={10} />
    </section>
  );
}

/**
 * The published general FAQs (admin › FAQs). Until they are first
 * published, the page keeps the questions it has always shown.
 */
async function PublishedFaqs() {
  const [contact, published] = await Promise.all([
    attempt("site contact", getSiteContact),
    attempt("faqs", getPublishedFaqs),
  ]);
  const siteContact = contact.ok ? contact.data : defaultSiteContact();
  if (!published.ok) {
    return (
      <section className="wrap pb-[104px]">
        <LoadError what="the FAQs" />
      </section>
    );
  }
  return <FaqSections contact={siteContact} groups={published.data ?? defaultFaqGroups(siteContact)} />;
}

function FaqSections({ contact, groups }: { contact: SiteContact; groups: FaqGroupContent[] }) {
  const shown = groups.filter((group) => group.questions.length > 0);
  return (
    <section className="wrap flex flex-wrap items-start gap-12 pb-[104px]">
      <nav aria-label="FAQ topics" className="flex flex-[1_1_240px] flex-col gap-2.5 md:sticky md:top-[calc(var(--site-header-h,0px)+24px)]">
        {shown.map((group) => (
          <a
            key={group.key}
            href={`#${group.key}`}
            className="flex min-h-12 items-center justify-between rounded-full border-[1.5px] border-rubi px-5 text-[15px] no-underline hover:bg-blush"
          >
            {faqGroupTitle(group.key)}
            <span className="font-serif text-[20px]">{String(group.questions.length).padStart(2, "0")}</span>
          </a>
        ))}
        <StampFrame pad="p-3" className="mt-6" innerClassName="flex flex-col gap-2.5 p-[22px]">
          <span className="script text-[30px]">still curious?</span>
          <ButtonLink href={waLink(contact.whatsappNumber, whatsappMessages.general)}>WhatsApp Us</ButtonLink>
          <a href={contact.phoneHref} className="text-center text-[15px] font-semibold">
            Call {contact.phoneDisplay}
          </a>
        </StampFrame>
      </nav>

      <div className="flex flex-[3_1_560px] flex-col gap-16">
        {shown.map((group) => (
          <div key={group.key} id={group.key} data-reveal className="flex scroll-mt-6 flex-col">
            <h2 className="display border-b-[1.5px] border-rubi pb-[18px] text-[44px]">{faqGroupTitle(group.key)}</h2>
            {group.questions.map((item, index) => (
              <details key={`${index}-${item.question}`} className="faq-item">
                <summary>{item.question}</summary>
                {paragraphs(item.answer).map((paragraph, part) => (
                  <p key={part} className="lede mt-3.5 max-w-[680px]">
                    {paragraph}
                  </p>
                ))}
              </details>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

export default function FaqPage() {
  return (
    <>
      <section className="wrap flex flex-col gap-[18px] pt-12 pb-16">
        <Crumb items={[{ label: "Home", href: "/" }, { label: "FAQs" }]} />
        <h1 className="display text-[clamp(60px,9vw,128px)]">
          Questions, <em>answered</em>
        </h1>
        <p className="lede max-w-[620px]">
          Find answers to common questions about offline baking classes, enrolment, cake orders, pickup and contacting
          Luna Baking Academy in Kanyakumari.
        </p>
      </section>

      <Suspense fallback={<Fallback />}>
        <PublishedFaqs />
      </Suspense>
    </>
  );
}
