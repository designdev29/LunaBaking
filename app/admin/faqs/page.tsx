import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { FaqEditor } from "@/components/admin/faqs/faq-editor";
import { LoadErrorState, PageHeader } from "@/components/admin/ui/primitives";
import { EditorSkeleton } from "@/components/admin/ui/skeletons";
import { ensureAdmin, getFaqsForEditor, safeLoad } from "@/lib/admin/content-data";
import { FAQ_DESCRIPTION } from "@/lib/faq";

export const metadata: Metadata = {
  title: "FAQs",
  robots: { index: false, follow: false },
};

export default function AdminFaqsPage() {
  return (
    <AdminShell crumb="FAQs">
      <Suspense
        fallback={
          <>
            <PageHeader title="FAQs" description={FAQ_DESCRIPTION} />
            <EditorSkeleton rows={4} label="Loading FAQs" />
          </>
        }
      >
        <FaqsContent />
      </Suspense>
    </AdminShell>
  );
}

async function FaqsContent() {
  await ensureAdmin();
  const result = await safeLoad("faqs", getFaqsForEditor);
  if (!result.ok) {
    return (
      <>
        <PageHeader title="FAQs" description={FAQ_DESCRIPTION} />
        <LoadErrorState what="the FAQs" />
      </>
    );
  }
  return <FaqEditor faqs={result.data} />;
}
