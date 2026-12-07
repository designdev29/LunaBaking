import type { Metadata } from "next";
import { Suspense } from "react";

import { CourseCard } from "@/components/site/cards";
import { CheckCircleIcon, PinIcon } from "@/components/site/icons";
import { ButtonLink, Crumb, EmptyState, InfoNotes, LoadError, Starburst } from "@/components/site/primitives";
import { CourseGridSkeleton } from "@/components/site/skeletons";
import { WithContact } from "@/components/site/with-contact";
import { whatsappMessages } from "@/lib/config";
import { waLink } from "@/lib/public/contact";
import { attempt, getPublishedCourses, getSiteContact } from "@/lib/public/content";

export const metadata: Metadata = {
  title: { absolute: "Offline Baking Classes in Kanyakumari | Luna Baking Academy" },
  description:
    "Explore practical, in-person baking classes at Luna Baking Academy in Villukuri, Kanyakumari: cakes, frosting, fondant, brownies, cookies, bread, pizza, chocolates and festive baking.",
  alternates: { canonical: "/classes" },
};

/** Classes.dc.html */
export default function ClassesPage() {
  return (
    <>
      <section className="wrap flex flex-wrap items-end gap-x-16 gap-y-10 pt-14 pb-[72px]">
        <div className="flex flex-[1.3_1_520px] flex-col gap-[22px]">
          <Crumb items={[{ label: "Home", href: "/" }, { label: "Baking Classes" }]} />
          <h1 className="display text-[clamp(60px,9vw,128px)]">
            Our Baking <em>Classes</em>
          </h1>
          <p className="script m-0 text-[clamp(28px,3vw,40px)]">
            Discover your interest. Develop your skills. Create something wonderful.
          </p>
        </div>
        <div className="flex flex-[1_1_380px] flex-col gap-4">
          <p className="lede">Explore practical, in-person baking classes at Luna Baking Academy.</p>
          <p className="lede">
            Whether you are beginning your baking journey or looking to learn a new speciality, our courses introduce
            you to different baking techniques through guided, practical learning.
          </p>
          <p className="lede">Choose a class that interests you and contact us for details about availability and enrolment.</p>
          <InfoNotes
            items={[
              { icon: <CheckCircleIcon />, label: "All classes are in person" },
              { icon: <PinIcon />, label: "Villukuri, Kanyakumari" },
            ]}
          />
        </div>
      </section>

      <section className="wrap pb-28" aria-labelledby="catalogue-heading">
        <h2 id="catalogue-heading" className="sr-only">
          Course catalogue
        </h2>
        <Suspense fallback={<CourseGridSkeleton count={6} />}>
          <CourseCatalogue />
        </Suspense>
      </section>

      <WithContact>
        {(contact) => (
          <>
            <section className="wrap pb-28">
              <div data-reveal className="relative flex flex-wrap items-center gap-10 overflow-hidden rounded-[32px] bg-rubi p-[clamp(28px,6vw,80px)] text-crudo">
                <div className="flex flex-[1.4_1_420px] flex-col gap-5">
                  <p className="eyebrow text-flamingo">Special baking offers</p>
                  <h2 className="display text-[clamp(42px,5.4vw,72px)] text-crudo">
                    Find a class combination that works for <em>you.</em>
                  </h2>
                  <p className="m-0 text-[17px] leading-normal text-crudo/90">
                    Explore seasonal offers and special combinations of selected baking classes.
                  </p>
                  <p className="m-0 text-[17px] leading-normal text-crudo/90">
                    Whether you are starting with one speciality or interested in learning multiple techniques, contact
                    us to discover the current offers and available combinations.
                  </p>
                  <ButtonLink
                    tone="flamingo"
                    href={waLink(contact.whatsappNumber, whatsappMessages.offers)}
                    className="self-start"
                  >
                    Ask About Current Offers
                  </ButtonLink>
                </div>
                <div className="flex flex-[1_1_280px] justify-center">
                  <Starburst fill="#FFBEC5" className="size-[260px]">
                    <span className="flex flex-col gap-1 text-center text-rubi">
                      <span className="script text-[40px]">Special</span>
                      <span className="font-serif text-[56px] leading-[0.85] tracking-[0.02em]">OFFERS</span>
                      <span className="mt-1.5 text-[11px] font-semibold tracking-[0.14em]">DETAILS ON ENQUIRY</span>
                    </span>
                  </Starburst>
                </div>
              </div>
            </section>

            <section className="wrap pb-[120px]">
              <div data-reveal className="flex flex-wrap items-center justify-between gap-8 border-y-[1.5px] border-dashed border-rubi py-16">
                <div className="flex max-w-[640px] flex-col gap-3.5">
                  <h2 className="display text-[clamp(40px,5vw,64px)]">
                    Not sure which class to <em>choose?</em>
                  </h2>
                  <p className="lede">
                    Tell us what you would like to learn. We will help you explore the available classes and find a
                    suitable starting point.
                  </p>
                </div>
                <ButtonLink href={waLink(contact.whatsappNumber, whatsappMessages.general)}>
                  Talk to Us on WhatsApp
                </ButtonLink>
              </div>
            </section>
          </>
        )}
      </WithContact>
    </>
  );
}

async function CourseCatalogue() {
  const [result, contact] = await Promise.all([attempt("courses", getPublishedCourses), getSiteContact()]);
  if (!result.ok) return <LoadError what="our classes" />;

  if (result.data.length === 0) {
    return (
      <EmptyState
        title="Our class list is being updated"
        action={
          <ButtonLink href={waLink(contact.whatsappNumber, whatsappMessages.general)}>Ask on WhatsApp</ButtonLink>
        }
      >
        New classes are added here soon. Message us for the classes running now, fees and the next batch.
      </EmptyState>
    );
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-x-7 gap-y-16">
      {result.data.map((course, index) => (
        <CourseCard key={course.slug} course={course} index={index} whatsappNumber={contact.whatsappNumber} />
      ))}
    </div>
  );
}
