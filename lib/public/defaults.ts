import { whatsappMessages } from "@/lib/config";
import { telUrl, siteConfig } from "@/lib/config";
import { waLink } from "./contact";
import type { HomeSection, HomepageSectionKey, LinkButton, PublicImage, SiteContact } from "./types";

/*
 * Homepage and About page content. Both pages are managed in this code (not
 * in the admin panel): change headings, text, buttons and photos here. The
 * copy follows the design references (Main.dc.html, About.dc.html) and what
 * was published on the site when the Home/About editors were retired.
 * Courses, cakes, gallery photos, testimonials and contact details on these
 * pages still come from their admin modules (published content only).
 */

type SectionContent = Omit<HomeSection, "key" | "isVisible" | "itemsToShow" | "buttons"> & {
  /** Buttons that need the current phone / WhatsApp number from Contact details. */
  buttons: (contact: SiteContact) => LinkButton[];
};

const generalWhatsapp = (contact: SiteContact) =>
  waLink(contact.whatsappNumber, whatsappMessages.general);

const HOME_CONTENT: Record<HomepageSectionKey, SectionContent> = {
  hero: {
    subheading: "Baking classes in Kanyakumari",
    heading: "Learn it. Bake it. Create it.",
    description:
      "Discover the joy of baking at Luna Baking Academy. From your first sponge cake to beautifully decorated celebration cakes, learn practical baking techniques in a friendly, hands-on environment.\n\nWhether you are a beginner, a home baker looking to improve your skills, or someone exploring baking as a business, find a class that matches your interests.",
    image: {
      url: "/images/hero/raspberry-pearl-cake.jpg",
      alt: "Two-tier cream cake decorated with piped buttercream waves, pearls and fresh raspberries",
    },
    buttons: (contact) => [
      { label: "Explore Our Classes", href: "/classes" },
      { label: "Enquire on WhatsApp", href: generalWhatsapp(contact) },
    ],
  },
  introduction: {
    subheading: "About Luna Baking Academy",
    heading: "A place where your love for baking grows into a skill.",
    description:
      "Luna Baking Academy is a baking academy based in Villukuri, Kanyakumari. We help aspiring bakers develop their skills through practical lessons, tested recipes and step-by-step guidance.\n\nOur classes cover a variety of baking specialities, including cakes, frostings, fondant, brownies, cookies, breads, pizzas, chocolates and festive treats.\n\nWe believe baking is more than following a recipe. Understanding ingredients, techniques and the process behind every bake helps you become a more confident and independent baker.",
    image: {
      url: "/images/academy/cake-slice-blueberry.jpg",
      alt: "Cake slice with cream frosting and a blueberry",
    },
    buttons: () => [{ label: "Discover Our Academy", href: "/about" }],
  },
  benefits: {
    subheading: "The Luna learning experience",
    heading: "Baking skills built one step at a time.",
    description: "",
    image: null,
    buttons: () => [],
  },
  featuredCourses: {
    subheading: "Explore our classes",
    heading: "Find the baking class that inspires you.",
    description:
      "From everyday favourites to creative celebration cakes, explore practical classes designed to introduce you to different areas of baking.",
    image: null,
    buttons: () => [{ label: "View All Baking Classes", href: "/classes" }],
  },
  gallery: {
    subheading: "Our baking gallery",
    heading: "Every creation tells a story.",
    description:
      "Take a look at cakes, baked treats and creative work from Luna Baking Academy. Explore the results of learning, practice and imagination through our gallery.",
    image: null,
    buttons: () => [{ label: "Explore the Gallery", href: "/gallery" }],
  },
  testimonials: {
    subheading: "Experiences at Luna",
    heading: "Stories from Our Baking Community.",
    description:
      "Every student has a different reason for starting their baking journey. We are happy to be part of their learning experience.",
    image: null,
    buttons: () => [{ label: "Read Student Experiences", href: "/testimonials" }],
  },
callToAction: {
  subheading: "your baking journey",
  heading: "Ready to begin your baking journey?",
  description:
    "Whether you are learning something new, improving your baking skills or exploring a particular speciality, we would love to help you find the right class.\n\nGet in touch with us to know more about our classes and enrolment.",
  image: null,
  buttons: (contact) => [
    {
      label: `Call ${siteConfig.phone.display}`,
      href: telUrl,
    },
    {
      label: "WhatsApp Us",
      href: generalWhatsapp(contact),
    },
  ],
},
};

export type ResolvedSection = Omit<HomeSection, "image"> & { image: PublicImage | null };

/** One homepage section from HOME_CONTENT, with the current contact numbers. */
export function homeSection(key: HomepageSectionKey, contact: SiteContact): ResolvedSection {
  const content = HOME_CONTENT[key];
  return { key, isVisible: true, ...content, buttons: content.buttons(contact), itemsToShow: null };
}

/** "Why Luna" items: the homepage schema has no field for them. */
export const BENEFITS = [
  ["Practical, hands-on learning", "Learn through practical baking sessions where you can understand techniques and see how they work."],
  ["Tested recipes", "Learn with recipes that have been tested and refined to help you achieve consistent results."],
  ["Understand the process", "Discover why ingredients and techniques matter, rather than simply following instructions."],
  ["Guidance and support", "Ask questions, clarify doubts and receive guidance as you develop your baking skills."],
  ["Suitable for beginners", "Start with the fundamentals and gradually develop your confidence, even if you have never baked before."],
  ["Skills with business potential", "Explore the practical aspects of preparing, presenting and pricing baked products if you plan to develop a home-baking business."],
].map(([title, description]) => ({ title, description }));

/* ------------------------------------------------------------------ */
/* About page                                                          */
/* ------------------------------------------------------------------ */

export const ABOUT_CONTENT = {
  seo: {
    title: "About Luna Baking Academy",
    description:
      "Learn about Luna Baking Academy in Villukuri, Kanyakumari: our story, our instructor and our practical, hands-on approach to baking.",
  },
  subtitle: "The passion, purpose and teaching behind every bake.",
  introduction:
    "At Luna Baking Academy, we believe every confident baker begins with curiosity, practice and the willingness to learn.",
  heroImages: {
    left: { url: "/images/courses/bread-and-pizza.jpg", alt: "Freshly baked bread slices" },
    centre: {
      url: "/images/academy/berry-layer-cakes.jpg",
      alt: "Layer cakes with fresh berries on wooden stands",
    },
    right: { url: "/images/hero/piping-sugar-flowers.jpg", alt: "Piping sugar flowers onto a cake" },
  },
  storyHeading: "Where baking becomes a craft.",
  story: [
    "Luna Baking Academy was created for people who love baking and want to develop their skills with confidence.",
    "The name Luna, inspired by the moon, reflects the warmth, creativity and little moments of magic that make baking special.",
    "Based in Villukuri, Kanyakumari, the academy offers practical baking education across a variety of specialities. Our aim is to make baking approachable for beginners while helping aspiring and home bakers improve their techniques.",
    "From cakes and frostings to brownies, cookies, breads, pizzas, chocolates and festive creations, we encourage students to explore different aspects of baking through hands-on learning.",
  ],
  beliefs: [
    ["Understand the why", "Every ingredient and technique has a purpose. We believe students should understand the reasons behind each step so they can bake with greater confidence."],
    ["Recipes that work", "We focus on tested recipes and practical methods that help students work towards consistent baking results."],
    ["Learn at your pace", "Learning takes practice. Students should feel comfortable asking questions, repeating techniques and developing their skills."],
    ["A welcoming start for beginners", "You do not need to be an experienced baker to begin. Our approach starts with the fundamentals and builds towards more advanced creations."],
  ].map(([title, description]) => ({ title, description })),
  /**
   * "Meet your instructor". Rows with an empty value are not shown. The name
   * and qualification are left empty until the academy confirms them.
   */
  instructor: {
    name: "",
    training: "NATA Institute",
    qualification: "",
    experience: "2+",
  },
  instructorImage: {
    url: "/images/academy/piped-bouquet-cake.jpg",
    alt: "Cream cake with a tiny piped flower bouquet",
  },
  instructorBio: [
    "At Luna Baking Academy, students learn under the guidance of an instructor with professional baking training and practical experience.",
    "The instructor's learning background includes training at NATA Institute and professional baking classes.",
    "The focus is on sharing baking knowledge in a clear, practical and approachable way, helping students understand techniques and develop their own confidence.",
  ],
  steps: [
    ["Choose a class", "Explore our courses or contact us for help selecting a class that suits your interests."],
    ["Enquire and enrol", "Call or WhatsApp the academy to discuss course details, availability, fees and enrolment."],
    ["Learn and practise", "Attend your in-person classes, understand the techniques and practise the recipes."],
    ["Ask and improve", "Discuss your doubts and receive guidance as you develop your baking skills."],
    ["Complete your learning", "Work towards completing the course requirements and receive a certificate where applicable."],
  ].map(([title, description]) => ({ title, description })),
};
