import Link from "next/link";

import { CAKE_SHOP_PUBLIC } from "@/lib/config";

import { ButtonLink, FillImage, StampFrame } from "./primitives";
import { WithContact } from "./with-contact";

/** Popular pages under "Perhaps you wanted?" (Not found reference). */
const POPULAR_PAGES = [
  { label: "Baking Classes", href: "/classes" },
  ...(CAKE_SHOP_PUBLIC ? [{ label: "Cake Shop", href: "/cakes" }] : []),
  { label: "Gallery", href: "/gallery" },
  { label: "Contact Us", href: "/contact" },
];

/** Hand-drawn arrow from "a missing slice" down to the cake. */
function SliceArrow({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width="56"
      height="40"
      viewBox="0 0 56 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M52 4C40 6 22 12 10 32" />
      <path d="M8 22l2 11 10-4" />
    </svg>
  );
}

/** Public 404 (Not found reference): "This page didn't rise." */
export function NotFoundView() {
  return (
    <>
      <section className="wrap flex flex-col items-center gap-6 overflow-x-clip pt-14 pb-20 text-center">
        <p className="eyebrow">Error 404 · Page not found</p>

        <div
          className="relative mt-[clamp(28px,4vw,52px)] flex items-center justify-center gap-[clamp(6px,1.2vw,18px)]"
          aria-hidden="true"
        >
          <span className="font-serif text-[clamp(120px,24vw,320px)] leading-[0.8] text-rubi">4</span>
          <div className="relative">
            <div className="relative size-[clamp(112px,20vw,270px)] overflow-hidden rounded-full border-[clamp(4px,0.7vw,9px)] border-flamingo bg-blush">
              <FillImage
                image={{ url: "/images/academy/cake-slice-blueberry.jpg", alt: "" }}
                sizes="(max-width: 700px) 120px, 280px"
                className="object-[50%_62%]"
              />
            </div>
            <span className="absolute -top-[16%] left-[72%] flex flex-col items-start text-rubi">
              <span className="script -rotate-[10deg] text-[clamp(20px,2.4vw,30px)] whitespace-nowrap">
                a missing slice
              </span>
              <SliceArrow className="-mt-1 ml-1 w-[clamp(34px,3.6vw,52px)]" />
            </span>
          </div>
          <span className="font-serif text-[clamp(120px,24vw,320px)] leading-[0.8] text-rubi">4</span>
        </div>

        <h1 className="display text-[clamp(48px,7vw,88px)]">
          This page didn&apos;t <em>rise.</em>
        </h1>
        <p className="lede max-w-[540px]">
          The page you are looking for may have moved, been renamed or no longer exists. Let&apos;s get you back to
          something delicious.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink href="/">Back to Home</ButtonLink>
          <ButtonLink tone="outline" href="/classes">
            Explore Our Classes
          </ButtonLink>
        </div>
      </section>

      <section className="wrap pb-[120px]">
        <StampFrame
          className="mx-auto max-w-[900px]"
          innerClassName="flex flex-wrap gap-x-14 gap-y-8 p-[clamp(24px,4vw,40px)]"
        >
          <div className="flex flex-[1_1_220px] flex-col gap-3">
            <h2 className="script m-0 text-[clamp(32px,3.4vw,40px)] leading-none">Perhaps you wanted?</h2>
            <WithContact>
              {(contact) => (
                <p className="m-0 text-[15px] leading-normal">
                  Popular pages at Luna Baking Academy. Or call us on{" "}
                  <a href={contact.phoneHref} className="font-semibold whitespace-nowrap">
                    {contact.phoneDisplay}
                  </a>
                  .
                </p>
              )}
            </WithContact>
          </div>
          <ul className="m-0 flex-[1.4_1_300px] list-none border-t-[1.5px] border-rubi p-0">
            {POPULAR_PAGES.map((page) => (
              <li key={page.href} className="border-b-[1.5px] border-dashed border-rubi/35">
                <Link
                  href={page.href}
                  className="group flex min-h-14 items-center justify-between gap-4 py-3 font-serif text-[clamp(24px,2.4vw,28px)] text-rubi no-underline"
                >
                  <span className="group-hover:underline">{page.label}</span>
                  <span aria-hidden="true" className="font-sans text-[20px] transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </StampFrame>
      </section>
    </>
  );
}
