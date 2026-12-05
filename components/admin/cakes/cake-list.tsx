"use client";

import Link from "next/link";
import { useState } from "react";

import { adminApi, deleteImagesQuietly, errorMessage } from "@/lib/admin/api-client";
import type { CakeCategory, CakeRecord } from "@/lib/admin/types";
import { PRICE_ON_ENQUIRY } from "@/lib/cake-rules";
import { cn } from "@/lib/utils";
import { AdminIcon } from "../admin-icon";
import { ConfirmDialog } from "../ui/dialogs";
import { Thumb } from "../ui/images";
import { Card, Chip, EmptyState, PageHeader, PublicationChip } from "../ui/primitives";
import { btn } from "../ui/styles";
import { useAdminToast } from "../ui/toast";
import { CakeCategoriesDrawer } from "./cake-categories-drawer";
import { CAKE_SHOP_DESCRIPTION } from "./cake-form";

export function CakeList({
  initialCakes,
  initialCategories,
}: {
  initialCakes: CakeRecord[];
  initialCategories: CakeCategory[];
}) {
  const toast = useAdminToast();
  const [cakes, setCakes] = useState(initialCakes);
  const [categories, setCategories] = useState(initialCategories);
  const [editingCategories, setEditingCategories] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [removing, setRemoving] = useState<CakeRecord | null>(null);
  const [removePending, setRemovePending] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);

  /** Swaps two cakes and saves the whole order; the website follows at once. */
  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= cakes.length || reordering) return;

    const previous = cakes;
    const next = [...cakes];
    [next[index], next[target]] = [next[target], next[index]];
    setCakes(next.map((cake, order) => ({ ...cake, displayOrder: order })));
    setReordering(true);
    try {
      await adminApi.put("/api/admin/cakes/order", { ids: next.map((cake) => cake.id) });
      toast("Order saved. The website is updated.");
    } catch (error) {
      setCakes(previous);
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
      await adminApi.delete(`/api/admin/cakes/${removing.id}`);
      await deleteImagesQuietly(removing.images.map((image) => image.publicId));
      setCakes((current) => current.filter((cake) => cake.id !== removing.id));
      toast(`“${removing.name}” removed.`);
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
        title="Cake Shop"
        description={CAKE_SHOP_DESCRIPTION}
        actions={
          <>
            <button type="button" className={btn.secondary} onClick={() => setEditingCategories(true)}>
              Categories
            </button>
            <Link href="/admin/cakes/new" className={btn.primary}>
              <AdminIcon name="plus" size={16} color="#FFFFFF" />
              Add cake
            </Link>
          </>
        }
      />

      {cakes.length === 0 ? (
        <EmptyState
          icon="cakes"
          title="No cakes yet"
          description="Add each cake customers can order. A cake only appears on the website after you publish it."
          action={
            <Link href="/admin/cakes/new" className={btn.primary}>
              Add the first cake
            </Link>
          }
        />
      ) : (
        <ul
          className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,250px),1fr))] gap-4 p-0"
          aria-busy={reordering}
        >
          {cakes.map((cake, index) => (
            <li key={cake.id} className="min-w-0">
              <Card className="flex h-full flex-col overflow-hidden">
                <Thumb
                  image={cake.images[0] ?? null}
                  label="No photo yet"
                  className="aspect-[4/3] w-full rounded-none"
                >
                  <span className="absolute top-2 left-2 flex flex-wrap gap-1">
                    {cake.isFeatured ? <Chip className="bg-[#7E0F0D] text-white">Featured</Chip> : null}
                    {cake.showOnHomepage ? <Chip tone="biscuit" className="bg-white">On homepage</Chip> : null}
                  </span>
                </Thumb>
                <div className="flex flex-1 flex-col gap-1.5 px-4 pt-3.5 pb-2">
                  <span className="text-[11px] font-semibold tracking-[0.08em] text-[#7A5A5E] uppercase">
                    {cake.category || "No category"}
                  </span>
                  <Link
                    href={`/admin/cakes/${cake.id}`}
                    className="font-semibold break-words text-[#2A1215] no-underline hover:text-[#7E0F0D] hover:underline"
                  >
                    {cake.name}
                  </Link>
                  <span className={cn("text-[13px] break-words", cake.price ? "text-[#2A1215]" : "text-[#7A5A5E]")}>
                    {cake.price || PRICE_ON_ENQUIRY}
                  </span>
                  <span className="mt-1">
                    <PublicationChip isLive={cake.isLive} hasDraftChanges={cake.hasDraftChanges} />
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 border-t border-[#F1E8E0] px-2 py-1.5">
                  <span className="flex gap-0.5">
                    <button
                      type="button"
                      className={btn.icon}
                      onClick={() => void move(index, -1)}
                      disabled={index === 0 || reordering}
                      aria-label={`Move ${cake.name} earlier`}
                      title="Move earlier"
                    >
                      <AdminIcon name="up" size={16} color="#7A5A5E" />
                    </button>
                    <button
                      type="button"
                      className={btn.icon}
                      onClick={() => void move(index, 1)}
                      disabled={index === cakes.length - 1 || reordering}
                      aria-label={`Move ${cake.name} later`}
                      title="Move later"
                    >
                      <AdminIcon name="down" size={16} color="#7A5A5E" />
                    </button>
                  </span>
                  <span className="flex gap-0.5">
                    <Link
                      href={`/admin/cakes/${cake.id}`}
                      className={btn.icon}
                      aria-label={`Edit ${cake.name}`}
                      title="Edit"
                    >
                      <AdminIcon name="edit" size={16} color="#7A5A5E" />
                    </Link>
                    <button
                      type="button"
                      className={btn.icon}
                      onClick={() => {
                        setRemoveError(null);
                        setRemoving(cake);
                      }}
                      aria-label={`Remove ${cake.name}`}
                      title="Remove"
                    >
                      <AdminIcon name="trash" size={16} color="#B42318" />
                    </button>
                  </span>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {removing ? (
        <ConfirmDialog
          title={`Remove “${removing.name}”?`}
          description="The cake and its photos will be deleted, and its cake page will no longer exist on the website. This can't be undone."
          pending={removePending}
          error={removeError}
          onCancel={() => setRemoving(null)}
          onConfirm={() => void confirmRemove()}
        />
      ) : null}

      {editingCategories ? (
        <CakeCategoriesDrawer
          categories={categories}
          cakes={cakes}
          onClose={() => setEditingCategories(false)}
          onSaved={(saved, renames) => {
            setCategories(saved);
            // Mirror the server-side renames in the cards.
            setCakes((current) =>
              current.map((cake) => (renames.has(cake.category) ? { ...cake, category: renames.get(cake.category)! } : cake))
            );
            setEditingCategories(false);
            toast("Categories saved. The website is updated.");
          }}
        />
      ) : null}
    </>
  );
}
