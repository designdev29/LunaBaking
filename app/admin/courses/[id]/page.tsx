import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { CourseEditor } from "@/components/admin/courses/course-editor";
import { EmptyState, LoadErrorState, PageHeader } from "@/components/admin/ui/primitives";
import { EditorSkeleton } from "@/components/admin/ui/skeletons";
import { btn } from "@/components/admin/ui/styles";
import { ensureAdmin, safeLoad, getCourseForEditor } from "@/lib/admin/content-data";

export const metadata: Metadata = {
  title: "Edit course",
  robots: { index: false, follow: false },
};

type Params = PageProps<"/admin/courses/[id]">["params"];

export default function AdminEditCoursePage({ params }: PageProps<"/admin/courses/[id]">) {
  return (
    <AdminShell
      crumb="Courses"
      sub={
        <Suspense fallback="Edit course">
          <CourseCrumb params={params} />
        </Suspense>
      }
    >
      <Suspense
        fallback={
          <>
            <PageHeader back={{ href: "/admin/courses", label: "Back to courses" }} title="Edit course" />
            <EditorSkeleton rows={5} label="Loading course" />
          </>
        }
      >
        <EditCourseContent params={params} />
      </Suspense>
    </AdminShell>
  );
}

async function CourseCrumb({ params }: { params: Params }) {
  const { id } = await params;
  const result = await safeLoad("course title", () => getCourseForEditor(id));
  return <>{(result.ok && result.data?.title) || "Edit course"}</>;
}

async function EditCourseContent({ params }: { params: Params }) {
  const { id } = await params;
  await ensureAdmin();
  const result = await safeLoad("course", () => getCourseForEditor(id));
  if (!result.ok) return <LoadErrorState what="this course" />;
  const course = result.data;
  if (!course) {
      return (
        <EmptyState
          icon="courses"
          title="Course not found"
          description="It may have been removed. Go back to the list to pick another course."
          action={
            <Link href="/admin/courses" className={btn.primary}>
              Back to courses
            </Link>
          }
        />
      );
    }
  return <CourseEditor key={course.id} course={course} />;
}
