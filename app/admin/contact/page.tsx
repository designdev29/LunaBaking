import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { ContactEditor } from "@/components/admin/contact/contact-editor";
import { CONTACT_DESCRIPTION } from "@/components/admin/contact/contact-text";
import { LoadErrorState, PageHeader } from "@/components/admin/ui/primitives";
import { EditorSkeleton } from "@/components/admin/ui/skeletons";
import { ensureAdmin, safeLoad, getSiteSettingsForEditor } from "@/lib/admin/content-data";

export const metadata: Metadata = {
  title: "Contact details",
  robots: { index: false, follow: false },
};

export default function AdminContactPage() {
  return (
    <AdminShell crumb="Contact details">
      <Suspense
        fallback={
          <>
            <PageHeader title="Contact details" description={CONTACT_DESCRIPTION} />
            <EditorSkeleton rows={4} label="Loading contact details" />
          </>
        }
      >
        <ContactContent />
      </Suspense>
    </AdminShell>
  );
}

async function ContactContent() {
  await ensureAdmin();
  const result = await safeLoad("site settings", getSiteSettingsForEditor);
  if (!result.ok) return <LoadErrorState what="the contact details" />;
  return <ContactEditor settings={result.data} />;
}
