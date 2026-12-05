import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { TestimonialManager } from "@/components/admin/testimonials/testimonial-manager";
import { LoadErrorState, PageHeader } from "@/components/admin/ui/primitives";
import { TableSkeleton } from "@/components/admin/ui/skeletons";
import {
  ensureAdmin,
  getCourseTitles,
  getTestimonialsForAdmin,
  safeLoad,
} from "@/lib/admin/content-data";

export const metadata: Metadata = {
  title: "Testimonials",
  robots: { index: false, follow: false },
};

const description = "Real feedback from students who agreed to have it published.";

export default function AdminTestimonialsPage() {
  return (
    <AdminShell crumb="Testimonials">
      <Suspense
        fallback={
          <>
            <PageHeader title="Testimonials" description={description} />
            <TableSkeleton rows={3} label="Loading testimonials" />
          </>
        }
      >
        <TestimonialsContent />
      </Suspense>
    </AdminShell>
  );
}

async function TestimonialsContent() {
  await ensureAdmin();
  const result = await safeLoad("testimonials", () =>
    Promise.all([getTestimonialsForAdmin(), getCourseTitles()])
  );
  if (!result.ok) {
    return (
      <>
        <PageHeader title="Testimonials" description={description} />
        <LoadErrorState what="the testimonials" />
      </>
    );
  }
  const [testimonials, courseTitles] = result.data;
  return <TestimonialManager initialTestimonials={testimonials} courseTitles={courseTitles} />;
}
