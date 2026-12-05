import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { CourseList } from "@/components/admin/courses/course-list";
import { LoadErrorState, PageHeader } from "@/components/admin/ui/primitives";
import { TableSkeleton } from "@/components/admin/ui/skeletons";
import { ensureAdmin, safeLoad, getCoursesForAdmin } from "@/lib/admin/content-data";

export const metadata: Metadata = {
  title: "Courses",
  robots: { index: false, follow: false },
};

const description =
  "All classes are in person at the academy. The order here is the order on the website.";

export default function AdminCoursesPage() {
  return (
    <AdminShell crumb="Courses">
      <Suspense
        fallback={
          <>
            <PageHeader title="Courses" description={description} />
            <TableSkeleton rows={6} label="Loading courses" />
          </>
        }
      >
        <CoursesContent />
      </Suspense>
    </AdminShell>
  );
}

async function CoursesContent() {
  await ensureAdmin();
  const result = await safeLoad("courses", getCoursesForAdmin);
  if (!result.ok) {
    return (
      <>
        <PageHeader title="Courses" description={description} />
        <LoadErrorState what="the courses" />
      </>
    );
  }
  return <CourseList initialCourses={result.data} />;
}
