"use client";

import type { SiteSettingsRecord } from "@/lib/admin/types";
import { TextAreaField, TextField } from "../ui/field";
import { EditorCard, EditorSection, ErrorBanner, FieldGrid, NoteBox, PageHeader } from "../ui/primitives";
import { SaveBar } from "../ui/save-bar";
import { useSingletonEditor } from "../ui/use-singleton-editor";
import { CONTACT_DESCRIPTION } from "./contact-text";

type ContactValues = Pick<SiteSettingsRecord, "contact" | "socialLinks" | "footer" | "seo">;

const PREFILLED_LABELS: Record<SiteSettingsRecord["prefilled"][number], string> = {
  phone: "phone number",
  whatsapp: "WhatsApp number",
  academyName: "academy name",
  address: "address",
};

function listOf(words: string[]): string {
  return words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
}

/**
 * Contact details (Contact details reference): one card with the four
 * sections of the reference, then the other existing site settings (email,
 * social media, footer) so they stay editable.
 */
export function ContactEditor({ settings }: { settings: SiteSettingsRecord }) {
  const editor = useSingletonEditor<ContactValues>({
    initial: {
      contact: settings.contact,
      socialLinks: settings.socialLinks,
      footer: settings.footer,
      seo: settings.seo,
    },
    publication: settings,
    // "Leave the same as the phone number": an empty WhatsApp number is saved as the phone number.
    toPayload: (values) => ({
      ...values,
      contact: { ...values.contact, whatsapp: values.contact.whatsapp.trim() || values.contact.phone.trim() },
    }),
    endpoint: "/api/admin/site-settings",
    noun: "Contact details",
    // Fields filled from the website's built-in details are not stored yet.
    unsaved: settings.prefilled.length > 0,
  });
  const { values, setValues, fieldErrors } = editor;

  function patch<K extends keyof ContactValues>(key: K, value: Partial<ContactValues[K]>) {
    setValues((current) => ({ ...current, [key]: { ...current[key], ...value } }));
  }

  const prefilled = listOf(settings.prefilled.map((key) => PREFILLED_LABELS[key]));

  return (
    <>
      <PageHeader title="Contact details" description={CONTACT_DESCRIPTION} />

      {prefilled ? (
        <NoteBox>
          The {prefilled} below {settings.prefilled.length === 1 ? "is" : "are"} what the website shows today but{" "}
          {settings.prefilled.length === 1 ? "isn't" : "aren't"} saved here yet. Check {settings.prefilled.length === 1 ? "it" : "them"},
          then save and publish to keep {settings.prefilled.length === 1 ? "it" : "them"}.
        </NoteBox>
      ) : null}

      {editor.error ? (
        <ErrorBanner message={editor.error.message} details={editor.error.details} />
      ) : null}

      <EditorCard>
        <EditorSection
          title="Phone & WhatsApp"
          description="Visitors tap these to call or message the academy."
        >
          <FieldGrid>
            <TextField
              label="Phone number"
              type="tel"
              autoComplete="off"
              value={values.contact.phone}
              maxLength={30}
              error={fieldErrors["contact.phone"]}
              onChange={(event) => patch("contact", { phone: event.target.value })}
            />
            <TextField
              label="WhatsApp number"
              type="tel"
              autoComplete="off"
              help="Leave the same as the phone number if it's one line."
              value={values.contact.whatsapp}
              maxLength={30}
              error={fieldErrors["contact.whatsapp"]}
              onChange={(event) => patch("contact", { whatsapp: event.target.value })}
            />
          </FieldGrid>
        </EditorSection>

        <EditorSection title="Address" description="Shown in the contact card and the footer.">
          <TextField
            label="Academy name"
            value={values.contact.academyName}
            maxLength={120}
            error={fieldErrors["contact.academyName"]}
            onChange={(event) => patch("contact", { academyName: event.target.value })}
          />
          <TextAreaField
            label="Address"
            textareaClassName="min-h-[88px]"
            help="One line per row, as it should appear on the website."
            value={values.contact.address}
            maxLength={1000}
            error={fieldErrors["contact.address"]}
            onChange={(event) => patch("contact", { address: event.target.value })}
          />
        </EditorSection>

        <EditorSection
          title="Map & directions"
          description="Used for the map, “Get Directions” and “Open in Google Maps”."
        >
          <TextField
            label="Google Maps link"
            type="url"
            placeholder="Paste the link from Google Maps › Share"
            help="The map on the Contact page appears once this is added."
            value={values.contact.googleMapsUrl}
            maxLength={2000}
            error={fieldErrors["contact.googleMapsUrl"]}
            onChange={(event) => patch("contact", { googleMapsUrl: event.target.value })}
          />
        </EditorSection>

        <EditorSection title="Opening hours" description="Optional. Hidden on the website until filled in.">
          <TextAreaField
            label="Opening hours"
            textareaClassName="min-h-[64px]"
            placeholder="e.g. Monday – Saturday, 10 am – 6 pm"
            value={values.contact.openingHours}
            maxLength={500}
            error={fieldErrors["contact.openingHours"]}
            onChange={(event) => patch("contact", { openingHours: event.target.value })}
          />
        </EditorSection>
      </EditorCard>

      <EditorCard>
        <EditorSection title="Email" description="Optional. Shown on the Contact page and in the footer when filled in.">
          <TextField
            label="Email address"
            type="email"
            autoComplete="off"
            placeholder="Optional"
            value={values.contact.email}
            maxLength={254}
            error={fieldErrors["contact.email"]}
            onChange={(event) => patch("contact", { email: event.target.value })}
          />
        </EditorSection>

        <EditorSection title="Social media" description="Leave a field empty to hide that icon.">
          <TextField
            label="Instagram"
            type="url"
            placeholder="https://instagram.com/…"
            value={values.socialLinks.instagram}
            maxLength={500}
            error={fieldErrors["socialLinks.instagram"]}
            onChange={(event) => patch("socialLinks", { instagram: event.target.value })}
          />
          <TextField
            label="Facebook"
            type="url"
            placeholder="https://facebook.com/…"
            value={values.socialLinks.facebook}
            maxLength={500}
            error={fieldErrors["socialLinks.facebook"]}
            onChange={(event) => patch("socialLinks", { facebook: event.target.value })}
          />
          <TextField
            label="YouTube"
            type="url"
            placeholder="https://youtube.com/…"
            value={values.socialLinks.youtube}
            maxLength={500}
            error={fieldErrors["socialLinks.youtube"]}
            onChange={(event) => patch("socialLinks", { youtube: event.target.value })}
          />
        </EditorSection>

        <EditorSection title="Footer" description="Short text under the logo in the footer.">
          <TextAreaField
            label="Footer text"
            value={values.footer.description}
            maxLength={1000}
            error={fieldErrors["footer.description"]}
            onChange={(event) => patch("footer", { description: event.target.value })}
          />
          <TextField
            label="Copyright line"
            placeholder="e.g. © Luna Baking Academy. All rights reserved."
            value={values.footer.copyrightText}
            maxLength={200}
            error={fieldErrors["footer.copyrightText"]}
            onChange={(event) => patch("footer", { copyrightText: event.target.value })}
          />
        </EditorSection>
      </EditorCard>

      <SaveBar {...editor.saveBar} />
    </>
  );
}
