import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { CakeEditor } from "@/components/admin/cakes/cake-editor";
import { LoadErrorState, PageHeader } from "@/components/admin/ui/primitives";
import { EditorSkeleton } from "@/components/admin/ui/skeletons";
import {
  ensureAdmin,
  getCakeCategoriesForAdmin,
  getCakesForAdmin,
  safeLoad,
} from "@/lib/admin/content-data";

export const metadata: Metadata = {
  title: "New cake",
  robots: { index: false, follow: false },
};

export default function AdminNewCakePage() {
  return (
    <AdminShell crumb="Cake Shop" sub="New cake">
      <Suspense
        fallback={
          <>
            <PageHeader back={{ href: "/admin/cakes", label: "Back to Cake Shop" }} title="New cake" />
            <EditorSkeleton rows={5} label="Loading cake editor" />
          </>
        }
      >
        <NewCakeContent />
      </Suspense>
    </AdminShell>
  );
}

async function NewCakeContent() {
  await ensureAdmin();
  const result = await safeLoad("cake editor", () =>
    Promise.all([getCakesForAdmin(), getCakeCategoriesForAdmin()])
  );
  if (!result.ok) return <LoadErrorState what="the cake editor" />;
  const [cakes, categories] = result.data;
  return (
    <CakeEditor
      cake={null}
      categories={categories}
      homepageTaken={cakes.filter((cake) => cake.showOnHomepage).map((cake) => cake.name)}
    />
  );
}
