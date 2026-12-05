"use client";

import { useState } from "react";

import { adminApi, errorMessage } from "@/lib/admin/api-client";
import type { CakeCategory, CakeRecord } from "@/lib/admin/types";
import { CAKE_CATEGORY_LIMIT } from "@/lib/cake-rules";
import { cn } from "@/lib/utils";
import { AdminIcon } from "../admin-icon";
import { Drawer } from "../ui/dialogs";
import { btn, helpClass, inputClass } from "../ui/styles";

type Row = { key: string; id?: string; name: string };

let nextKey = 0;
const newKey = () => `new-${nextKey++}`;

/**
 * Categories dialog: add, rename, reorder and remove cake categories. Saved
 * once for the whole list; a rename is applied to every cake that uses it.
 */
export function CakeCategoriesDrawer({
  categories,
  cakes,
  onClose,
  onSaved,
}: {
  categories: CakeCategory[];
  cakes: CakeRecord[];
  onClose: () => void;
  /** `renames` maps old name → new name. */
  onSaved: (categories: CakeCategory[], renames: Map<string, string>) => void;
}) {
  const [rows, setRows] = useState<Row[]>(() => categories.map((c) => ({ key: c.id, id: c.id, name: c.name })));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});

  const originalName = new Map(categories.map((c) => [c.id, c.name]));
  const usage = (row: Row) => {
    const name = row.id ? originalName.get(row.id) : undefined;
    return name ? cakes.filter((cake) => cake.category === name).length : 0;
  };

  function setName(key: string, name: string) {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, name } : row)));
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    [next[index], next[target]] = [next[target], next[index]];
    setRows(next);
  }

  function check(): boolean {
    const problems: Record<string, string> = {};
    const seen = new Set<string>();
    for (const row of rows) {
      const name = row.name.trim();
      if (!name) problems[row.key] = "Enter a name or remove this category.";
      else if (seen.has(name.toLowerCase())) problems[row.key] = "This name is already in the list.";
      seen.add(name.toLowerCase());
    }
    setRowErrors(problems);
    return Object.keys(problems).length === 0;
  }

  async function save() {
    if (!check()) return;
    setSaving(true);
    setError(null);
    try {
      const saved = await adminApi.put<CakeCategory[]>("/api/admin/cake-categories", {
        categories: rows.map((row) => ({ ...(row.id ? { id: row.id } : {}), name: row.name.trim() })),
      });
      const renames = new Map<string, string>();
      for (const row of rows) {
        const before = row.id ? originalName.get(row.id) : undefined;
        if (before && before !== row.name.trim()) renames.set(before, row.name.trim());
      }
      onSaved(saved, renames);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer
      title="Cake categories"
      busy={saving}
      onClose={onClose}
      footer={
        <>
          <button type="button" className={btn.secondary} onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="button" className={btn.primary} onClick={() => void save()} disabled={saving}>
            {saving ? "Saving…" : "Save categories"}
          </button>
        </>
      }
    >
      <p className={cn(helpClass, "text-[13px]")}>
        Customers filter the Cake Shop by these categories, in this order. Renaming a category renames it on every
        cake. A category can only be removed when no cake uses it.
      </p>

      {rows.length === 0 ? (
        <p className="m-0 rounded-[10px] bg-[#FBF7F2] p-3.5 text-[13px] text-[#5E3237]">
          No categories yet. Add the first one below.
        </p>
      ) : (
        <ol className="m-0 flex list-none flex-col gap-3 p-0">
          {rows.map((row, index) => {
            const used = usage(row);
            const errorId = `cake-category-${row.key}-error`;
            return (
              <li key={row.key} className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5">
                  <input
                    className={inputClass}
                    value={row.name}
                    maxLength={60}
                    aria-label={`Category ${index + 1} name`}
                    aria-invalid={rowErrors[row.key] ? true : undefined}
                    aria-describedby={rowErrors[row.key] ? errorId : undefined}
                    onChange={(event) => setName(row.key, event.target.value)}
                  />
                  <button
                    type="button"
                    className={btn.icon}
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label={`Move ${row.name || `category ${index + 1}`} up`}
                  >
                    <AdminIcon name="up" size={16} color="#7A5A5E" />
                  </button>
                  <button
                    type="button"
                    className={btn.icon}
                    onClick={() => move(index, 1)}
                    disabled={index === rows.length - 1}
                    aria-label={`Move ${row.name || `category ${index + 1}`} down`}
                  >
                    <AdminIcon name="down" size={16} color="#7A5A5E" />
                  </button>
                  <button
                    type="button"
                    className={btn.icon}
                    onClick={() => setRows((current) => current.filter((item) => item.key !== row.key))}
                    disabled={used > 0}
                    aria-label={`Remove ${row.name || `category ${index + 1}`}`}
                    title={used > 0 ? "In use: choose another category for its cakes first" : "Remove"}
                  >
                    <AdminIcon name="trash" size={16} color="#B42318" />
                  </button>
                </div>
                {rowErrors[row.key] ? (
                  <p id={errorId} className="m-0 text-[12px] text-[#B42318]">
                    {rowErrors[row.key]}
                  </p>
                ) : used > 0 ? (
                  <p className={helpClass}>
                    Used by {used} cake{used === 1 ? "" : "s"}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ol>
      )}

      <button
        type="button"
        className={cn(btn.secondary, "self-start")}
        disabled={rows.length >= CAKE_CATEGORY_LIMIT}
        onClick={() => setRows((current) => [...current, { key: newKey(), name: "" }])}
      >
        <AdminIcon name="plus" size={16} color="#2A1215" />
        Add category
      </button>

      {error ? (
        <p role="alert" className="m-0 text-[13px] text-[#B42318]">
          {error}
        </p>
      ) : null}
    </Drawer>
  );
}
