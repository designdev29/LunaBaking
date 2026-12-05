import type { Metadata } from "next";
import { Suspense } from "react";

import {
  HomeBenefits,
  HomeCakes,
  HomeCallToAction,
  HomeCourseGrid,
  HomeCoursesHeader,
  HomeGallery,
  HomeHero,
  HomeIntroduction,
  HomeTestimonials,
  Ribbon,
} from "@/components/site/home-sections";
import { CourseGridSkeleton, SplitSkeleton } from "@/components/site/skeletons";
import { CAKE_SHOP_PUBLIC } from "@/lib/config";
import { getSiteContact } from "@/lib/public/content";
import { homeSection } from "@/lib/public/defaults";

// Title and description: the site defaults (app/layout.tsx).
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <Suspense fallback={<SplitSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}

/**
 * Main.dc.html (desktop) and HomeMobile.dc.html (the same page at 390px).
 * Section text, buttons and photos are managed in code (HOME_CONTENT in
 * lib/public/defaults.ts). Courses, cakes, gallery photos and testimonials
 * come from their admin modules (published only); phone and WhatsApp
 * numbers from Contact details.
 */
async function HomeContent() {
  const contact = await getSiteContact();
  const section = (key: Parameters<typeof homeSection>[0]) => homeSection(key, contact);

  const hero = section("hero");
  const introduction = section("introduction");
  const benefits = section("benefits");
  const courses = section("featuredCourses");
  const gallery = section("gallery");
  const testimonials = section("testimonials");
  const callToAction = section("callToAction");

  return (
    <>
      {hero ? <HomeHero section={hero} /> : null}
      <Ribbon />
      {introduction ? <HomeIntroduction section={introduction} /> : null}
      {benefits ? <HomeBenefits section={benefits} /> : null}
      {courses ? (
        <section className="wrap flex flex-col gap-14 py-28">
          <HomeCoursesHeader section={courses} />
          <Suspense fallback={<CourseGridSkeleton />}>
            <HomeCourseGrid limit={courses.itemsToShow} />
          </Suspense>
        </section>
      ) : null}
      {CAKE_SHOP_PUBLIC ? <HomeCakes contact={contact} /> : null}
      {gallery ? (
        <Suspense fallback={null}>
          <HomeGallery section={gallery} />
        </Suspense>
      ) : null}
      {testimonials ? (
        <Suspense fallback={null}>
          <HomeTestimonials section={testimonials} />
        </Suspense>
      ) : null}
      {callToAction ? <HomeCallToAction section={callToAction} /> : null}
    </>
  );
}
