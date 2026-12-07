import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CakePhotos } from "@/components/site/cake-photos";
import { CakeTile } from "@/components/site/cards";
import { PinIcon } from "@/components/site/icons";
import { ButtonLink, Crumb } from "@/components/site/primitives";
import { SplitSkeleton } from "@/components/site/skeletons";
import { CAKE_AVAILABILITY, CAKE_COLLECTION } from "@/lib/cake-rules";
import { CAKE_SHOP_PUBLIC } from "@/lib/config";
import { getCake, getCakes, type Cake } from "@/lib/public/cakes";
import { cakeOrderMessage, waLink } from "@/lib/public/contact";
import { attempt, getSiteContact } from "@/lib/public/content";
import { paragraphs, summary } from "@/lib/public/text";

const CAKES_HREF = "/cakes";

export async function generateMetadata({ params }: PageProps<"/cakes/[slug]">): Promise<Metadata> {
  // Never expose cake names while the Cake Shop is hidden.
  if (!CAKE_SHOP_PUBLIC) return { title: "Page not found", robots: { index: false } };
  const { slug } = await params;
  const result = await attempt("cake metadata", () => getCake(slug));
  const cake = result.ok ? result.data : null;
  if (!cake) return { title: "Cake not found", robots: { index: false } };
  return {
    title: cake.name,
    description: summary(
      cake.shortDescription ||
        `${cake.name} from Luna Baking Academy, Villukuri. Order on WhatsApp and pick up from the academy.`
    ),
    alternates: { canonical: `/cakes/${cake.slug}` },
    openGraph: { images: [{ url: cake.images[0].url, alt: cake.images[0].alt || cake.name }] },
  };
}

/**
 * CakeDetail.dc.html, from a published cake (Admin › Cake Shop). Ordering
 * is a WhatsApp enquiry with pickup from the academy: no cart or payment.
 * Drafts, unpublished and removed cakes are not found.
 */
export default function CakePage({ params }: PageProps<"/cakes/[slug]">) {
  // Temporarily hidden from the public website (lib/config.ts).
  if (!CAKE_SHOP_PUBLIC) notFound();
  return (
    <Suspense fallback={<SplitSkeleton />}>
      <CakeContent params={params} />
    </Suspense>
  );
}

async function CakeContent({ params }: { params: PageProps<"/cakes/[slug]">["params"] }) {
  const { slug } = await params;
  const [result, contact] = await Promise.all([attempt("cake", () => getCake(slug)), getSiteContact()]);
  if (!result.ok) throw new Error("The cake could not be loaded.");
  const cake = result.data;
  if (!cake) notFound();

  const facts = [
    { label: "Flavour / variant", value: cake.flavour, tone: "text-muted-ink" },
    { label: "Size / weight", value: cake.size, tone: "text-muted-ink" },
    { label: "Price", value: cake.price || "On enquiry", tone: "text-merlot" },
    { label: "Availability", value: CAKE_AVAILABILITY, tone: "text-merlot" },
    { label: "Collection", value: CAKE_COLLECTION, tone: "text-rubi" },
  ].filter((fact) => fact.value);
  const description = paragraphs(cake.description);

  return (
    <>
      <section className="wrap flex flex-wrap items-start gap-14 pt-10 pb-[104px]">
        <div className="flex min-w-0 flex-[1.2_1_480px] flex-col gap-[18px]">
          <Crumb items={[{ label: "Home", href: "/" }, { label: "Cake Shop", href: CAKES_HREF }, { label: cake.name }]} />
          <CakePhotos images={cake.images} name={cake.name} noteLeft={cake.noteLeft} noteRight={cake.noteRight} />
        </div>

        <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-[22px] pt-9">
          {cake.category ? <p className="eyebrow">{cake.category}</p> : null}
          <h1 className="display text-[clamp(56px,7vw,96px)] [overflow-wrap:anywhere]">{cake.name}</h1>
          <p className="lede text-[19px] [overflow-wrap:anywhere]">{cake.shortDescription}</p>
          {description.map((text, index) => (
            <p key={index} className="lede text-muted-ink [overflow-wrap:anywhere]">
              {text}
            </p>
          ))}
          <div className="flex items-center gap-5 self-stretch border-y-[1.5px] border-dashed border-rubi/40 py-3.5">
            {cake.price ? (
              <>
                <span className="text-[13px] leading-[1.3] font-semibold tracking-[0.12em] text-rubi uppercase">Price</span>
                <span className="min-w-0 font-serif text-[clamp(32px,3.6vw,44px)] leading-none text-rubi [overflow-wrap:anywhere]">
                  {cake.price}
                </span>
              </>
            ) : (
              <>
                <span className="font-serif text-[44px] leading-none text-rubi">Price</span>
                <span className="text-[13px] leading-[1.3] font-semibold tracking-[0.12em] text-rubi">
                  ON
                  <br />
                  ENQUIRY
                </span>
              </>
            )}
          </div>
          <dl className="m-0 border-t-[1.5px] border-rubi">
            {facts.map((fact) => (
              <div key={fact.label} className="flex justify-between gap-4 border-b border-rubi/18 py-[13px] text-[15px]">
                <dt className="flex-none font-semibold">{fact.label}</dt>
                <dd className={`m-0 min-w-0 text-right [overflow-wrap:anywhere] ${fact.tone}`}>{fact.value}</dd>
              </div>
            ))}
          </dl>
          <ButtonLink href={waLink(contact.whatsappNumber, cakeOrderMessage(cake.name))} className="self-stretch">
            Order on WhatsApp
          </ButtonLink>
          <p className="m-0 flex items-start gap-2.5 text-[14px] text-muted-ink">
            <PinIcon className="mt-0.5 text-rubi" />
            Pickup from Luna Baking Academy, Market Road, Villukuri. Home delivery is not currently offered.
          </p>
        </div>
      </section>

      <Suspense fallback={null}>
        <RelatedCakes current={cake} />
      </Suspense>
    </>
  );
}

/** Up to four other published cakes, same category first. */
async function RelatedCakes({ current }: { current: Cake }) {
  const result = await attempt("related cakes", getCakes);
  const others = result.ok ? result.data.filter((cake) => cake.id !== current.id) : [];
  const related = [
    ...others.filter((cake) => current.category && cake.category === current.category),
    ...others.filter((cake) => !current.category || cake.category !== current.category),
  ].slice(0, 4);
  if (related.length === 0) return null;
  return (
    <section className="border-y border-rubi/12 bg-white">
      <div className="wrap flex flex-col gap-9 pt-[88px] pb-24">
        <div data-reveal className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="display text-[clamp(40px,5vw,64px)]">
            You may also <em>like</em>
          </h2>
          <ButtonLink tone="outline" href={CAKES_HREF}>
            Explore Our Cakes
          </ButtonLink>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-7">
          {related.map((cake, index) => (
            <CakeTile key={cake.id} cake={cake} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
