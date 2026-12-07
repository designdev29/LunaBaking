import type { Metadata } from "next";

import { MoonIcon } from "@/components/site/icons";
import { ButtonLink, Crumb, Emph, FillImage, StampFrame } from "@/components/site/primitives";
import { ABOUT_CONTENT } from "@/lib/public/defaults";
import type { PublicImage } from "@/lib/public/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: { absolute: ABOUT_CONTENT.seo.title },
  description: ABOUT_CONTENT.seo.description,
  alternates: { canonical: "/about" },
};

/**
 * About.dc.html. All text and photos are managed in code
 * (ABOUT_CONTENT in lib/public/defaults.ts), not in the admin panel.
 */
export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <Story />
      <Beliefs />
      <Instructor />
      <Purpose />
      <Journey />
      <AboutCallToAction />
    </>
  );
}

/* ------------------------------------------------------------------ */

function Photo({ image, className, sizes }: { image: PublicImage; className: string; sizes: string }) {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <FillImage image={image} sizes={sizes} />
    </div>
  );
}

function AboutHero() {
  const { left, centre, right } = ABOUT_CONTENT.heroImages;

  return (
    <section className="wrap flex flex-col items-center gap-7 pt-14 pb-24 text-center">
      <Crumb items={[{ label: "Home", href: "/" }, { label: "About Us" }]} />
      <h1 className="display max-w-[1000px] text-[clamp(56px,8.5vw,124px)]">
        About Luna <em>Baking</em>
        <br />
        <em>Academy</em>
      </h1>
      <p className="script m-0 text-[clamp(30px,3.4vw,44px)]">{ABOUT_CONTENT.subtitle}</p>
      <p className="lede max-w-[600px]">{ABOUT_CONTENT.introduction}</p>
      <div className="mt-8 grid w-full grid-cols-[1fr_1.5fr_1fr] items-end gap-[clamp(8px,1.6vw,20px)]">
        <Photo image={left} className="aspect-[3/4] rounded-[20px]" sizes="25vw" />
        <Photo
          image={centre}
          className="aspect-[4/3] rounded-[999px_999px_24px_24px] border-[clamp(4px,0.8vw,10px)] border-flamingo"
          sizes="40vw"
        />
        <Photo image={right} className="aspect-[3/4] rounded-[20px]" sizes="25vw" />
      </div>
    </section>
  );
}

function Story() {
  const heading = ABOUT_CONTENT.storyHeading;
  const story = ABOUT_CONTENT.story;

  return (
    <section className="border-y border-rubi/12 bg-white">
      <div className="wrap flex flex-wrap gap-16 py-[104px]">
        <div data-reveal className="flex flex-[1_1_320px] flex-col gap-5">
          <p className="eyebrow">Our story</p>
          <h2 className="display text-[clamp(44px,5.4vw,76px)]">
            <Emph text={heading} />
          </h2>
          <div className="mt-6 flex items-center gap-[18px]">
            <MoonIcon />
            <span className="script text-[34px]">Luna — inspired by the moon</span>
          </div>
        </div>
        <div data-reveal className="flex flex-[1.4_1_480px] flex-col gap-5">
          {story.map((text, index) => (
            <p key={index} className="lede">
              {text}
            </p>
          ))}
          <p className="lede mt-2">Our philosophy is simple:</p>
          <p className="display text-[56px]">
            <em>Learn. Bake. Create.</em>
          </p>
        </div>
      </div>
    </section>
  );
}

const BELIEF_TONES = ["bg-flamingo", "bg-white", "bg-blush", "bg-white"];

/** "What we believe in": fixed content written in the code, not edited in the admin. */
function Beliefs() {
  return (
    <section className="wrap flex flex-col gap-12 py-28">
      <div data-reveal className="flex max-w-[700px] flex-col gap-[18px]">
        <p className="eyebrow">What we believe in</p>
        <h2 className="display text-[clamp(44px,5.4vw,72px)]">
          Learning that goes beyond
          <br />
          the <em>recipe.</em>
        </h2>
      </div>
      <div className="grid auto-rows-fr grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {ABOUT_CONTENT.beliefs.map((belief, index) => (
          <article
            key={belief.title}
            data-reveal
            className={cn(
              "flex min-h-[300px] flex-col gap-3.5 rounded-[28px] px-7 pt-8 pb-9 lg:min-h-[368px]",
              BELIEF_TONES[index % BELIEF_TONES.length]
            )}
          >
            <span className="font-serif text-[60px] leading-[0.8] text-rubi italic">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3 className="display mt-auto text-[32px]">{belief.title}</h3>
            <p className="m-0 text-[15.5px] leading-normal">{belief.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Instructor() {
  const { instructor } = ABOUT_CONTENT;
  const name = instructor.name.trim();
  const image = ABOUT_CONTENT.instructorImage;
  // Empty rows are left out.
  const details = [
    { label: "Training", value: instructor.training.trim() },
    { label: "Qualification", value: instructor.qualification.trim() },
    { label: "Experience", value: instructor.experience.trim() },
  ].filter((row) => row.value);

  return (
    <section className="wrap flex flex-wrap items-center gap-16 pb-28">
      <div data-reveal className="relative flex-[1_1_360px]">
        <StampFrame innerClassName="p-3.5">
          <div className="relative aspect-[4/5] overflow-hidden">
            <FillImage
              image={{ url: image.url, alt: image.alt || (name ? `Portrait of ${name}` : "Luna Baking Academy instructor") }}
              sizes="(max-width: 900px) 90vw, 480px"
            />
          </div>
        </StampFrame>
        {name ? (
          <span className="absolute -bottom-[26px] left-1/2 -translate-x-1/2 bg-crudo px-4 py-0.5 font-script text-[34px] whitespace-nowrap text-rubi">
            {name}
          </span>
        ) : null}
      </div>
      <div data-reveal className="flex flex-[1.2_1_460px] flex-col gap-5">
        <p className="eyebrow">Meet your instructor</p>
        <h2 className="display text-[clamp(40px,5vw,64px)]">
          Guidance shaped by professional baking <em>knowledge.</em>
        </h2>
        {ABOUT_CONTENT.instructorBio.map((text, index) => (
          <p key={index} className="lede">
            {text}
          </p>
        ))}
        {details.length > 0 ? (
          <dl className="m-0 mt-2 border-t-[1.5px] border-rubi">
            {details.map((row) => (
              <div
                key={row.label}
                className="flex justify-between gap-4 border-b-[1.5px] border-dashed border-rubi/30 py-[13px] text-[15px]"
              >
                <dt className="flex-none font-semibold text-rubi">{row.label}</dt>
                <dd className="m-0 min-w-0 text-right break-words text-merlot">{row.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </section>
  );
}

/* Static sections of About.dc.html (no backend fields). */

function Purpose() {
  return (
    <section className="bg-rubi text-crudo">
      <div data-reveal className="wrap flex flex-col items-center gap-6 py-[104px] text-center">
        <p className="eyebrow text-flamingo">Our purpose</p>
        <h2 className="display max-w-[980px] text-[clamp(44px,6vw,84px)] text-crudo">
          Making baking knowledge accessible and <em>practical.</em>
        </h2>
        <p className="m-0 max-w-[680px] text-[18px] leading-normal text-crudo/90">
          We want more people to experience the satisfaction of creating something with their own hands.
        </p>
        <p className="m-0 max-w-[680px] text-[18px] leading-normal text-crudo/90">
          Whether you want to bake for your family, prepare something special for celebrations, improve your
          home-baking skills or explore baking as a business, Luna Baking Academy aims to provide a supportive place
          to begin.
        </p>
      </div>
    </section>
  );
}

function Journey() {
  return (
    <section className="wrap flex flex-col gap-14 pt-28 pb-[104px]">
      <div data-reveal className="flex flex-col items-center gap-[18px] text-center">
        <p className="eyebrow">How it works</p>
        <h2 className="display text-[clamp(44px,5.4vw,72px)]">
          Your journey <em>with us.</em>
        </h2>
      </div>
      <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-x-6 gap-y-14 p-0">
        {ABOUT_CONTENT.steps.map((step, index) => (
          <li key={step.title} data-reveal className="flex flex-col gap-3.5 border-t-[1.5px] border-dashed border-rubi pt-6">
            <span className="-mt-[52px] flex size-14 items-center justify-center rounded-full bg-flamingo font-serif text-[26px] text-rubi">
              0{index + 1}
            </span>
            <h3 className="display text-[28px]">{step.title}</h3>
            <p className="m-0 text-[15px] leading-normal">{step.description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function AboutCallToAction() {
  return (
    <section data-reveal className="wrap pb-[120px]">
      <StampFrame innerClassName="flex flex-col items-center gap-5 px-6 py-[clamp(40px,6vw,72px)] text-center">
        <h2 className="display text-[clamp(44px,6vw,80px)]">
          Every great baker starts <em>somewhere.</em>
        </h2>
        <p className="lede max-w-[560px]">
          Take your first step towards learning something new at Luna Baking Academy.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink href="/classes">Explore Our Classes</ButtonLink>
          <ButtonLink tone="outline" href="/contact">
            Contact Us
          </ButtonLink>
        </div>
      </StampFrame>
    </section>
  );
}
