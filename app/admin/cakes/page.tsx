import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { CAKE_SHOP_DESCRIPTION } from "@/components/admin/cakes/cake-form";
import { CakeList } from "@/components/admin/cakes/cake-list";
import { LoadErrorState, PageHeader } from "@/components/admin/ui/primitives";
import { TableSkeleton } from "@/components/admin/ui/skeletons";
import {
  ensureAdmin,
  getCakeCategoriesForAdmin,
  getCakesForAdmin,
  safeLoad,
} from "@/lib/admin/content-data";

export const metadata: Metadata = {
  title: "Cake Shop",
  robots: { index: false, follow: false },
};

export default function AdminCakesPage() {
  return (
    <AdminShell crumb="Cake Shop">
      <Suspense
        fallback={
          <>
            <PageHeader title="Cake Shop" description={CAKE_SHOP_DESCRIPTION} />
            <TableSkeleton rows={6} label="Loading cakes" />
          </>
        }
      >
        <CakesContent />
      </Suspense>
    </AdminShell>
  );
}

async function CakesContent() {
  await ensureAdmin();
  const result = await safeLoad("cakes", () =>
    Promise.all([getCakesForAdmin(), getCakeCategoriesForAdmin()])
  );
  if (!result.ok) {
    return (
      <>
        <PageHeader title="Cake Shop" description={CAKE_SHOP_DESCRIPTION} />
        <LoadErrorState what="the cakes" />
      </>
    );
  }
  const [cakes, categories] = result.data;
  return <CakeList initialCakes={cakes} initialCategories={categories} />;
}
