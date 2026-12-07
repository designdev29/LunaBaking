import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CakeBrowser } from "@/components/site/cake-shop";
import { ChatIcon, CheckCircleIcon, CrossCircleIcon, PinIcon } from "@/components/site/icons";
import { ButtonLink, Crumb, EmptyState, FillImage, LoadError, StampFrame } from "@/components/site/primitives";
import { Bone } from "@/components/site/skeletons";
import { WithContact } from "@/components/site/with-contact";
import { getCakeCategories, getCakes } from "@/lib/public/cakes";
import { CAKE_ENQUIRY_MESSAGE, waLink } from "@/lib/public/contact";
import { attempt, getSiteContact } from "@/lib/public/content";
import { CAKE_SHOP_PUBLIC } from "@/lib/config";
import type { PublicImage } from "@/lib/public/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = !CAKE_SHOP_PUBLIC ? { title: "Page not found", robots: { index: false } } : {
  title: "Cake Shop",
  description:
    "Cakes for birthdays and special occasions from Luna Baking Academy, Villukuri. Order on WhatsApp and collect from the academy.",
  alternates: { canonical: "/cakes" },
};

/**
 * Cake Shop (design-reference/Cake.pdf). The cakes are the published cakes
 * from Admin › Cake Shop; ordering is a WhatsApp enquiry with pickup from
 * the academy (no cart, payment or delivery).
 */
export default function CakeShopPage() {
  // Temporarily hidden from the public website (lib/config.ts).
  if (!CAKE_SHOP_PUBLIC) notFound();
  return (
    <>
      <CakeHero />
      <section id="cakes" className="scroll-mt-6 border-y border-rubi/12 bg-white">
        <div className="wrap flex flex-col gap-5 pt-[96px] pb-[104px]">
          <h2 data-reveal className="display text-[clamp(44px,5.4vw,72px)]">
            Explore Our <em>Cakes</em>
          </h2>
          <p data-reveal className="lede max-w-[520px]">
            Browse our available creations and select a cake that catches your eye. Contact us directly to check
            availability, pricing and order details.
          </p>
          <Suspense fallback={<CakeGridSkeleton />}>
            <CakeCollection />
          </Suspense>
        </div>
      </section>
      <HowToOrder />
      <CelebrationCallToAction />
    </>
  );
}

/* ------------------------------------------------------------------ */

const HERO_PHOTOS: { image: PublicImage; className: string; sizes: string; priority?: boolean }[] = [
  {
    image: { url: "/images/gallery/roses-gold-candles.jpg", alt: "White cake with red roses and gold candles" },
    className: "w-[30%]",
    sizes: "(max-width: 720px) 30vw, 240px",
  },
  {
    image: { url: "/images/gallery/red-velvet-cake.jpg", alt: "Red velvet cake with piped cream rosettes" },
    className: "w-[36%]",
    sizes: "(max-width: 720px) 36vw, 320px",
    priority: true,
  },
  {
    image: { url: "/images/academy/cake-slice-blueberry.jpg", alt: "Slice of cake topped with a blueberry" },
    className: "w-[30%]",
    sizes: "(max-width: 720px) 30vw, 240px",
  },
];

function CakeHero() {
  return (
    <section className="wrap flex flex-col items-center gap-6 pt-14 pb-24 text-center">
      <Crumb items={[{ label: "Home", href: "/" }, { label: "Cake Shop" }]} />
      <h1 className="m-0 flex flex-col items-center">
        <span className="script relative z-10 -mb-[0.18em] text-[clamp(64px,8vw,108px)]">Cakes</span>
        <span className="display text-[clamp(44px,8.4vw,120px)] uppercase [text-wrap:wrap]">
          Made for special
          <br />
          moments
        </span>
      </h1>
      <p className="m-0 text-[clamp(16px,1.6vw,18px)] font-medium text-rubi">
        Explore our creations and find something special for your celebration.
      </p>
      <div className="mt-6 flex w-full max-w-[720px] items-center justify-center gap-[clamp(8px,1.6vw,20px)]">
        {HERO_PHOTOS.map((photo) => (
          <div
            key={photo.image.url}
            className={cn(
              "relative aspect-square flex-none overflow-hidden rounded-full border-[clamp(4px,0.7vw,8px)] border-flamingo bg-biscuit",
              photo.className
            )}
          >
            <FillImage image={photo.image} sizes={photo.sizes} priority={photo.priority} />
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-col items-center gap-3">
        <p className="lede max-w-[560px]">At Luna Baking Academy, we believe every cake can make a moment more memorable.</p>
        <p className="lede max-w-[560px]">
          Explore our available cake creations, discover different designs and contact us to enquire about placing an
          order.
        </p>
        <p className="lede max-w-[560px]">
          Whether you are celebrating a birthday, marking a special occasion or simply looking for something
          delicious, we would love to help.
        </p>
      </div>
    </section>
  );
}

async function CakeCollection() {
  const [cakesResult, categoriesResult, contact] = await Promise.all([
    attempt("cakes", getCakes),
    attempt("cake categories", getCakeCategories),
    getSiteContact(),
  ]);
  if (!cakesResult.ok) return <LoadError what="the cakes" className="mt-4" />;

  const cakes = cakesResult.data;
  if (cakes.length === 0) {
    return (
      <EmptyState
        className="mt-4"
        title="Our cakes will be here soon"
        action={
          <ButtonLink href={waLink(contact.whatsappNumber, CAKE_ENQUIRY_MESSAGE)}>Enquire on WhatsApp</ButtonLink>
        }
      >
        We are adding our cake creations. Message us on WhatsApp to ask about a cake for your celebration.
      </EmptyState>
    );
  }

  return (
    <CakeBrowser
      cakes={cakes}
      categories={categoriesResult.ok ? categoriesResult.data : []}
      whatsappNumber={contact.whatsappNumber}
    />
  );
}

function CakeGridSkeleton() {
  return (
    <div role="status" className="mt-4 flex flex-col gap-8">
      <span className="sr-only">Loading cakes…</span>
      <div className="flex gap-2">
        <Bone className="h-11 w-28 rounded-full" />
        <Bone className="h-11 w-28 rounded-full" />
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-x-7 gap-y-14">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="flex flex-col gap-3">
            <Bone className="aspect-square rounded-[28px]" />
            <Bone className="h-3 w-24 rounded-full" />
            <Bone className="h-8 w-3/4" />
            <Bone className="h-4 w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const ORDER_NOTES = [
  { icon: <ChatIcon />, text: "All cake orders are handled directly through WhatsApp." },
  { icon: <CheckCircleIcon />, text: "Order availability must be confirmed before an order is accepted." },
  { icon: <PinIcon />, text: "Pickup is arranged at the academy." },
];

const ORDER_STEPS = [
  { title: "Explore the collection", text: "Browse our cake creations and choose the one you like." },
  { title: "Send an enquiry", text: "Contact us on WhatsApp with the cake name and your requirements." },
  { title: "Confirm your order", text: "We will discuss availability, pricing and pickup arrangements directly." },
  { title: "Collect your cake", text: "Collect your confirmed order from Luna Baking Academy." },
];

function HowToOrder() {
  return (
    <section className="wrap flex flex-wrap items-start gap-x-16 gap-y-12 py-[104px]">
      <div data-reveal className="flex flex-[1_1_320px] flex-col gap-5">
        <p className="eyebrow">How to order</p>
        <h2 className="display border-b-[1.5px] border-rubi pb-6 text-[clamp(44px,5.4vw,72px)]">
          Ordering Made
          <br />
          <em>Simple</em>
        </h2>
        <ul className="m-0 list-none p-0 text-[15px] leading-normal">
          {ORDER_NOTES.map((note) => (
            <li key={note.text} className="flex items-start gap-3 border-b-[1.5px] border-dashed border-rubi/30 py-3.5">
              <span className="mt-0.5 text-rubi">{note.icon}</span>
              {note.text}
            </li>
          ))}
          <li className="flex items-start gap-3 border-b-[1.5px] border-dashed border-rubi/30 py-3.5 font-semibold text-rubi">
            <CrossCircleIcon className="mt-0.5 flex-none" />
            Home delivery is not currently offered.
          </li>
        </ul>
      </div>
      <StampFrame className="flex-[1.2_1_380px]" innerClassName="px-[clamp(20px,3vw,36px)] py-3">
        <ol className="m-0 list-none p-0">
          {ORDER_STEPS.map((step, index) => (
            <li
              key={step.title}
              data-reveal
              className="flex gap-[clamp(16px,2.4vw,28px)] border-b-[1.5px] border-dashed border-rubi/45 py-6 last:border-b-0"
            >
              <span className="flex-none font-serif text-[34px] leading-none text-rubi italic">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="flex flex-col gap-1.5">
                <span className="font-serif text-[26px] leading-tight text-rubi">{step.title}</span>
                <span className="text-[14px] leading-normal text-merlot">{step.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </StampFrame>
    </section>
  );
}

function CelebrationCallToAction() {
  return (
    <section className="bg-rubi text-crudo">
      <div data-reveal className="wrap flex flex-col items-center gap-5 py-[clamp(72px,9vw,104px)] text-center">
        <p className="script m-0 text-[clamp(34px,3.6vw,44px)] text-flamingo">celebrations</p>
        <h2 className="display text-[clamp(40px,5.6vw,76px)] text-crudo">
          Have a celebration coming <em>up?</em>
        </h2>
        <p className="m-0 max-w-[560px] text-[17px] leading-normal text-crudo/90">
          Let us help you find a cake for your special occasion.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <ButtonLink tone="flamingo" href="#cakes">
            Browse Cakes
          </ButtonLink>
          <WithContact>
            {(contact) => (
              <ButtonLink
                tone="outline"
                href={waLink(contact.whatsappNumber, CAKE_ENQUIRY_MESSAGE)}
                className="border-crudo text-crudo hover:border-crudo hover:bg-crudo hover:text-rubi"
              >
                Order on WhatsApp
              </ButtonLink>
            )}
          </WithContact>
        </div>
      </div>
    </section>
  );
}
