import Link from "next/link";

import { CAKE_SHOP_PUBLIC, footerNav, whatsappMessages } from "@/lib/config";
import { defaultSiteContact, waLink } from "@/lib/public/contact";
import { getSiteContact } from "@/lib/public/content";
import type { SiteContact } from "@/lib/public/types";

import { HeaderFrame } from "./header-frame";
import { Scallop } from "./primitives";

/*
 * Header and footer (Header.dc.html, Footer.dc.html). Contact details come
 * from the published site settings; while they load (and if they were
 * never published) the design-reference details are shown.
 */

function headerContact(contact: SiteContact) {
  return {
    phoneDisplay: contact.phoneDisplay,
    phoneHref: contact.phoneHref,
    whatsappHref: waLink(contact.whatsappNumber, whatsappMessages.general),
  };
}

export async function SiteHeader() {
  return <HeaderFrame contact={headerContact(await getSiteContact())} />;
}

export function SiteHeaderFallback() {
  return <HeaderFrame contact={headerContact(defaultSiteContact())} />;
}

function FooterView({ contact, year }: { contact: SiteContact; year: number | null }) {
  const copyright =
    contact.copyrightText ||
    `© ${year ?? ""} Luna Baking Academy. All rights reserved.`.replace("©  ", "© ");

  return (
    <footer className="bg-crudo">
      <Scallop color="#3D0D11" id="footer-scallop" />
      <div className="bg-merlot text-crudo">
        <div className="wrap grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-10 pt-16 pb-7">
          <div className="flex flex-col gap-3.5">
            <span className="font-script text-[56px] leading-[0.9] text-flamingo">Luna</span>
            <span className="font-serif text-[26px] text-crudo italic">Learn. Bake. Create.</span>
            <p className="m-0 text-[15px] leading-normal text-crudo/78">{contact.footerDescription}</p>
          </div>

          <nav aria-label="Footer" className="flex flex-col gap-2.5 text-[15px]">
            <span className="text-[12px] font-semibold tracking-[0.18em] text-flamingo">EXPLORE</span>
            {footerNav.map((item) => (
              <Link key={item.href} href={item.href} className="self-start text-crudo no-underline hover:underline">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-col gap-3 text-[15px] leading-normal">
            <span className="text-[12px] font-semibold tracking-[0.18em] text-flamingo">VISIT &amp; CALL</span>
            <address className="text-crudo/85 not-italic">
              <span className="block font-semibold text-crudo">{contact.academyName}</span>
              {contact.addressLines.map((line, index) => (
                <span key={index} className="block">
                  {line}
                </span>
              ))}
            </address>
            <a href={contact.phoneHref} className="self-start font-serif text-[30px] text-crudo no-underline hover:underline">
              {contact.phoneDisplay}
            </a>
            {contact.email ? (
              <a href={`mailto:${contact.email}`} className="self-start text-crudo underline-offset-2 hover:underline">
                {contact.email}
              </a>
            ) : null}
            <a
              href={waLink(contact.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] items-center self-start rounded-full bg-flamingo px-6 text-[15px] font-semibold text-merlot no-underline hover:bg-crudo"
            >
              WhatsApp Us
            </a>
            {contact.social.length > 0 ? (
              <ul className="m-0 mt-1 flex list-none flex-wrap gap-x-5 gap-y-2 p-0" aria-label="Social media">
                {contact.social.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-flamingo hover:text-crudo">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
        <div className="wrap flex flex-wrap justify-between gap-2 border-t border-dashed border-flamingo/35 pt-5 pb-7 text-[13px] text-crudo/70">
          <span>{copyright}</span>
          <span>
            {CAKE_SHOP_PUBLIC
              ? "Classes in person · Cake orders by WhatsApp, pickup from the academy"
              : "Classes in person at the academy"}
          </span>
        </div>
      </div>
    </footer>
  );
}

export async function SiteFooter() {
  const contact = await getSiteContact(); // request time, so the year is current
  return <FooterView contact={contact} year={new Date().getFullYear()} />;
}

export function SiteFooterFallback() {
  return <FooterView contact={defaultSiteContact()} year={null} />;
}
