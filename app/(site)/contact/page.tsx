import type { Metadata } from "next";
import Link from "next/link";

import { MailIcon, PhoneIcon, PinIcon } from "@/components/site/icons";
import { ButtonLink, Crumb, SmartLink, StampFrame } from "@/components/site/primitives";
import { WithContact } from "@/components/site/with-contact";
import { CAKE_SHOP_PUBLIC, whatsappMessages } from "@/lib/config";
import { waLink } from "@/lib/public/contact";

export const metadata: Metadata = {
  title: { absolute: "Contact Luna Baking Academy | Villukuri, Kanyakumari" },
  description:
    `Call or WhatsApp Luna Baking Academy, Market Road, Villukuri, Kanyakumari, about baking classes${CAKE_SHOP_PUBLIC ? " and cake orders" : ""}.`,
  alternates: { canonical: "/contact" },
};

const bigLink =
  "flex flex-1 flex-col justify-between gap-6 rounded-[24px] p-7 no-underline transition-colors";

/**
 * Contact.dc.html. Details come from the published site settings
 * (admin › Contact details). No contact form: visitors call or WhatsApp.
 */
export default function ContactPage() {
  return (
    <>
      <section className="wrap flex flex-wrap items-end gap-x-16 gap-y-8 pt-12 pb-[72px]">
        <div className="flex flex-[1.2_1_480px] flex-col gap-[18px]">
          <Crumb items={[{ label: "Home", href: "/" }, { label: "Contact Us" }]} />
          <h1 className="display text-[clamp(64px,10vw,140px)]">
            Get in <em>Touch</em>
          </h1>
          <p className="script m-0 text-[clamp(26px,3vw,38px)]">
            Have a question about our classes or cakes? We would love to hear from you.
          </p>
        </div>
        <p className="lede flex-[1_1_340px]">
          Whether you want to enquire about a baking class, discuss an order or simply learn more about Luna Baking
          Academy, get in touch with us.
        </p>
      </section>

      <WithContact>
        {(contact) => (
          <>
            <section className="wrap grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-6 pb-[104px]">
              <StampFrame pad="p-4" className="h-full" innerClassName="flex h-full flex-col gap-[18px] p-[clamp(22px,3vw,32px)]">
                <h2 className="display text-[40px]">{contact.academyName}</h2>
                <div className="flex gap-3.5">
                  <PinIcon size={22} className="mt-[3px] text-rubi" />
                  <address className="text-[16px] leading-normal not-italic">
                    {contact.addressLines.map((line, index) => (
                      <span key={index} className="block">
                        {line}
                      </span>
                    ))}
                  </address>
                </div>
                <div className="flex items-center gap-3.5">
                  <PhoneIcon size={22} className="text-rubi" />
                  <a href={contact.phoneHref} className="font-serif text-[36px] text-rubi no-underline hover:underline">
                    {contact.phoneDisplay}
                  </a>
                </div>
                {contact.email ? (
                  <div className="flex items-center gap-3.5">
                    <MailIcon size={22} className="text-rubi" />
                    <a href={`mailto:${contact.email}`} className="text-[16px] break-all">
                      {contact.email}
                    </a>
                  </div>
                ) : null}
                {contact.social.length > 0 ? (
                  <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Social media">
                    {contact.social.map((link) => (
                      <li key={link.label}>
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center rounded-full border-[1.5px] border-rubi px-4 text-[14px] no-underline hover:bg-crudo"
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {contact.openingHours.length > 0 ? (
                  <div className="mt-auto flex flex-col gap-1 border-t-[1.5px] border-dashed border-rubi/35 pt-4">
                    <span className="eyebrow text-[12px]">Opening hours</span>
                    {contact.openingHours.map((line, index) => (
                      <span key={index} className="text-[16px] leading-normal">
                        {line}
                      </span>
                    ))}
                  </div>
                ) : null}
              </StampFrame>

              <div className="flex flex-col gap-4">
                <a href={contact.phoneHref} className={`${bigLink} bg-rubi text-crudo hover:bg-merlot`}>
                  <span className="eyebrow text-flamingo">Phone</span>
                  <span className="display text-[40px] text-crudo">Call the Academy →</span>
                </a>
                <SmartLink
                  href={waLink(contact.whatsappNumber, whatsappMessages.general)}
                  className={`${bigLink} border-[1.5px] border-rubi hover:bg-blush`}
                >
                  <span className="eyebrow">WhatsApp</span>
                  <span className="display text-[40px]">WhatsApp the Academy →</span>
                </SmartLink>
                <SmartLink href={contact.mapsUrl} className={`${bigLink} border-[1.5px] border-rubi/20 bg-white hover:bg-blush`}>
                  <span className="eyebrow">Directions</span>
                  <span className="display text-[40px]">Get Directions →</span>
                </SmartLink>
              </div>
            </section>

            <section className="border-y border-rubi/12 bg-white">
              <div className="wrap flex flex-wrap items-center gap-12 py-24">
                <div data-reveal className="flex flex-[1_1_320px] flex-col gap-[18px]">
                  <p className="eyebrow">Visit us</p>
                  <h2 className="display text-[clamp(44px,5.4vw,72px)]">
                    Find Us at <em>Villukuri</em>
                  </h2>
                  <p className="lede">Visit Luna Baking Academy at our location in Villukuri, Kanyakumari.</p>
                  {contact.mapsEmbedUrl ? (
                    <p className="lede">Use the map to locate the academy and plan your visit.</p>
                  ) : null}
                  <ButtonLink href={contact.mapsUrl} className="self-start">
                    Open in Google Maps
                  </ButtonLink>
                </div>
                {/* The map appears once a Google Maps link is saved in admin › Contact details. */}
                {contact.mapsEmbedUrl ? (
                  <div data-reveal="fade" className="relative aspect-[16/10] w-full flex-[1.6_1_480px] overflow-hidden rounded-[28px] bg-biscuit outline-[1.5px] -outline-offset-[12px] outline-rubi/40 outline-dashed">
                    <iframe
                      title={`Map showing ${contact.academyName}`}
                      src={contact.mapsEmbedUrl}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="absolute inset-0 size-full border-0"
                    />
                  </div>
                ) : null}
              </div>
            </section>

            <section data-reveal className="wrap flex flex-col items-center gap-[18px] pt-[104px] pb-[120px] text-center">
              <span className="script text-[44px]">let&apos;s talk</span>
              <h2 className="display max-w-[900px] text-[clamp(44px,6vw,84px)]">
                Let&apos;s talk about what you would like to <em>create.</em>
              </h2>
              <p className="lede max-w-[560px]">
                Contact us to learn more about our classes{CAKE_SHOP_PUBLIC ? ", current availability and cake orders" : " and current availability"}.
              </p>
              <ButtonLink href={waLink(contact.whatsappNumber)}>WhatsApp Us</ButtonLink>
              <Link href="/faq" className="mt-2 text-[15px] font-semibold group-hover:underline">
                Read the FAQs →
              </Link>
            </section>
          </>
        )}
      </WithContact>
    </>
  );
}
