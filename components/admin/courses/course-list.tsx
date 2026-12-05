"use client";

import Link from "next/link";
import { useState } from "react";

import { adminApi, deleteImagesQuietly, errorMessage } from "@/lib/admin/api-client";
import type { CourseRecord } from "@/lib/admin/types";
import { AdminIcon } from "../admin-icon";
import { ConfirmDialog } from "../ui/dialogs";
import { Thumb } from "../ui/images";
import { Card, Chip, EmptyState, PageHeader, PublicationChip } from "../ui/primitives";
import { btn, tableHeadClass, tableRowClass } from "../ui/styles";
import { useAdminToast } from "../ui/toast";
import { courseRecordToPayload, photoCount } from "./course-form";

export function CourseList({ initialCourses }: { initialCourses: CourseRecord[] }) {
  const toast = useAdminToast();
  const [courses, setCourses] = useState(initialCourses);
  const [reordering, setReordering] = useState(false);
  const [removing, setRemoving] = useState<CourseRecord | null>(null);
  const [removePending, setRemovePending] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);

  /**
   * Swaps two courses and renumbers displayOrder 0…n-1. Each course whose
   * order changed is saved; courses that were fully published are published
   * again so the website order updates straight away.
   */
  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= courses.length || reordering) return;

    const previous = courses;
    const next = [...courses];
    [next[index], next[target]] = [next[target], next[index]];
    const changed = next
      .map((course, order) => ({ course, order }))
      .filter(({ course, order }) => course.displayOrder !== order);

    setCourses(next.map((course, order) => ({ ...course, displayOrder: order })));
    setReordering(true);
    try {
      await Promise.all(
        changed.map(({ course, order }) =>
          adminApi.put(`/api/admin/courses/${course.id}`, {
            ...courseRecordToPayload(course),
            displayOrder: order,
          })
        )
      );
      const republish = changed.filter(({ course }) => course.isLive && !course.hasDraftChanges);
      await Promise.all(
        republish.map(({ course }) => adminApi.post(`/api/admin/courses/${course.id}/publish`))
      );
      const touched = new Set(changed.map(({ course }) => course.id));
      const republished = new Set(republish.map(({ course }) => course.id));
      setCourses((current) =>
        current.map((course) =>
          touched.has(course.id)
            ? { ...course, hasDraftChanges: !republished.has(course.id) }
            : course
        )
      );
      toast(
        republish.length === changed.length
          ? "Order saved. The website is updated."
          : "Order saved. Publish the draft courses to update their position on the website."
      );
    } catch (error) {
      setCourses(previous);
      toast(errorMessage(error), "error");
    } finally {
      setReordering(false);
    }
  }

  async function confirmRemove() {
    if (!removing) return;
    setRemovePending(true);
    setRemoveError(null);
    try {
      await adminApi.delete(`/api/admin/courses/${removing.id}`);
      await deleteImagesQuietly(
        [removing.coverImage, ...removing.images].flatMap((image) =>
          image ? [image.publicId] : []
        )
      );
      setCourses((current) => current.filter((course) => course.id !== removing.id));
      toast(`“${removing.title}” removed.`);
      setRemoving(null);
    } catch (error) {
      setRemoveError(errorMessage(error));
    } finally {
      setRemovePending(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Courses"
        description="All classes are in person at the academy. The order here is the order on the website."
        actions={
          <Link href="/admin/courses/new" className={btn.primary}>
            <AdminIcon name="plus" size={16} color="#FFFFFF" />
            Add course
          </Link>
        }
      />

      {courses.length === 0 ? (
        <EmptyState
          icon="courses"
          title="No courses yet"
          description="Add each class the academy teaches. A course only appears on the website after you publish it."
          action={
            <Link href="/admin/courses/new" className={btn.primary}>
              Add the first course
            </Link>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className={tableHeadClass} aria-hidden="true">
            <span className="w-16">Order</span>
            <span className="flex-1">Course</span>
            <span className="hidden w-[90px] sm:block">Photos</span>
            <span className="w-20 text-right">Actions</span>
          </div>
          <ul className="m-0 list-none p-0" aria-busy={reordering}>
            {courses.map((course, index) => {
              const photos = photoCount(course);
              return (
                <li key={course.id} className={tableRowClass}>
                  <span className="flex w-16 flex-none items-center gap-0.5">
                    <button
                      type="button"
                      className={btn.icon}
                      onClick={() => void move(index, -1)}
                      disabled={index === 0 || reordering}
                      aria-label={`Move ${course.title} up`}
                    >
                      <AdminIcon name="up" size={16} color="#7A5A5E" />
                    </button>
                    <button
                      type="button"
                      className={btn.icon}
                      onClick={() => void move(index, 1)}
                      disabled={index === courses.length - 1 || reordering}
                      aria-label={`Move ${course.title} down`}
                    >
                      <AdminIcon name="down" size={16} color="#7A5A5E" />
                    </button>
                  </span>
                  <span className="flex min-w-0 flex-1 items-center gap-3.5">
                    <Thumb image={course.coverImage} className="h-10 w-12" />
                    <span className="flex min-w-0 flex-col gap-[3px]">
                      <Link
                        href={`/admin/courses/${course.id}`}
                        className="truncate font-semibold text-[#2A1215] no-underline hover:text-[#7E0F0D] hover:underline"
                      >
                        {course.title}
                      </Link>
                      <span className="flex flex-wrap gap-1.5">
                        <Chip tone="rubi">In person</Chip>
                        <PublicationChip
                          isLive={course.isLive}
                          hasDraftChanges={course.hasDraftChanges}
                        />
                      </span>
                    </span>
                  </span>
                  <span
                    className={`hidden w-[90px] flex-none text-[13px] sm:block ${
                      photos === 0 ? "text-[#B46A08]" : "text-[#7A5A5E]"
                    }`}
                  >
                    {photos === 0 ? "No photos" : `${photos} photo${photos === 1 ? "" : "s"}`}
                  </span>
                  <span className="flex w-20 flex-none justify-end gap-0.5">
                    <Link
                      href={`/admin/courses/${course.id}`}
                      className={btn.icon}
                      aria-label={`Edit ${course.title}`}
                    >
                      <AdminIcon name="edit" size={16} color="#7A5A5E" />
                    </Link>
                    <button
                      type="button"
                      className={btn.icon}
                      onClick={() => {
                        setRemoveError(null);
                        setRemoving(course);
                      }}
                      aria-label={`Remove ${course.title}`}
                    >
                      <AdminIcon name="trash" size={16} color="#B42318" />
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      {removing ? (
        <ConfirmDialog
          title={`Remove “${removing.title}”?`}
          description="The course and its page will be removed from the website. This can't be undone."
          pending={removePending}
          error={removeError}
          onCancel={() => setRemoving(null)}
          onConfirm={() => void confirmRemove()}
        />
      ) : null}
    </>
  );
}
