import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { CakeEditor } from "@/components/admin/cakes/cake-editor";
import { EmptyState, LoadErrorState, PageHeader } from "@/components/admin/ui/primitives";
import { EditorSkeleton } from "@/components/admin/ui/skeletons";
import { btn } from "@/components/admin/ui/styles";
import {
  ensureAdmin,
  getCakeCategoriesForAdmin,
  getCakeForEditor,
  getCakesForAdmin,
  safeLoad,
} from "@/lib/admin/content-data";

export const metadata: Metadata = {
  title: "Edit cake",
  robots: { index: false, follow: false },
};

type Params = PageProps<"/admin/cakes/[id]">["params"];

export default function AdminEditCakePage({ params }: PageProps<"/admin/cakes/[id]">) {
  return (
    <AdminShell
      crumb="Cake Shop"
      sub={
        <Suspense fallback="Edit cake">
          <CakeCrumb params={params} />
        </Suspense>
      }
    >
      <Suspense
        fallback={
          <>
            <PageHeader back={{ href: "/admin/cakes", label: "Back to Cake Shop" }} title="Edit cake" />
            <EditorSkeleton rows={5} label="Loading cake" />
          </>
        }
      >
        <EditCakeContent params={params} />
      </Suspense>
    </AdminShell>
  );
}

async function CakeCrumb({ params }: { params: Params }) {
  const { id } = await params;
  const result = await safeLoad("cake name", () => getCakeForEditor(id));
  return <>{(result.ok && result.data?.name) || "Edit cake"}</>;
}

async function EditCakeContent({ params }: { params: Params }) {
  const { id } = await params;
  await ensureAdmin();
  const result = await safeLoad("cake", () =>
    Promise.all([getCakeForEditor(id), getCakesForAdmin(), getCakeCategoriesForAdmin()])
  );
  if (!result.ok) return <LoadErrorState what="this cake" />;
  const [cake, cakes, categories] = result.data;
  if (!cake) {
    return (
      <EmptyState
        icon="cakes"
        title="Cake not found"
        description="It may have been removed. Go back to the Cake Shop to pick another cake."
        action={
          <Link href="/admin/cakes" className={btn.primary}>
            Back to Cake Shop
          </Link>
        }
      />
    );
  }
  return (
    <CakeEditor
      key={cake.id}
      cake={cake}
      categories={categories}
      homepageTaken={cakes
        .filter((other) => other.id !== cake.id && other.showOnHomepage)
        .map((other) => other.name)}
    />
  );
}
