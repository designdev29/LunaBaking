import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { GalleryManager } from "@/components/admin/gallery/gallery-manager";
import { LoadErrorState, PageHeader } from "@/components/admin/ui/primitives";
import { GridSkeleton } from "@/components/admin/ui/skeletons";
import { ensureAdmin, safeLoad, getGalleryForAdmin } from "@/lib/admin/content-data";

export const metadata: Metadata = {
  title: "Gallery",
  robots: { index: false, follow: false },
};

export default function AdminGalleryPage() {
  return (
    <AdminShell crumb="Gallery">
      <Suspense
        fallback={
          <>
            <PageHeader title="Gallery" description="Photos on the Gallery page." />
            <GridSkeleton label="Loading gallery" />
          </>
        }
      >
        <GalleryContent />
      </Suspense>
    </AdminShell>
  );
}

async function GalleryContent() {
  await ensureAdmin();
  const result = await safeLoad("gallery", getGalleryForAdmin);
  if (!result.ok) {
    return (
      <>
        <PageHeader title="Gallery" description="Photos on the Gallery page." />
        <LoadErrorState what="the gallery" />
      </>
    );
  }
  return <GalleryManager initialItems={result.data} />;
}
