import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { CourseEditor } from "@/components/admin/courses/course-editor";
import { LoadErrorState, PageHeader } from "@/components/admin/ui/primitives";
import { EditorSkeleton } from "@/components/admin/ui/skeletons";
import { ensureAdmin, safeLoad, getCoursesForAdmin } from "@/lib/admin/content-data";

export const metadata: Metadata = {
  title: "New course",
  robots: { index: false, follow: false },
};

export default function AdminNewCoursePage() {
  return (
    <AdminShell crumb="Courses" sub="New course">
      <Suspense
        fallback={
          <>
            <PageHeader back={{ href: "/admin/courses", label: "Back to courses" }} title="New course" />
            <EditorSkeleton rows={4} label="Loading course editor" />
          </>
        }
      >
        <NewCourseContent />
      </Suspense>
    </AdminShell>
  );
}

async function NewCourseContent() {
  await ensureAdmin();
  const result = await safeLoad("courses", getCoursesForAdmin);
  if (!result.ok) return <LoadErrorState what="the course editor" />;
  // New courses go to the end of the list.
  const nextDisplayOrder = Math.min(
    10000,
    result.data.reduce((max, course) => Math.max(max, course.displayOrder + 1), 0)
  );
  return <CourseEditor course={null} nextDisplayOrder={nextDisplayOrder} />;
}
