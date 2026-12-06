/**
 * Adds the academy's 12 baking courses (from the course content document)
 * as unpublished drafts.
 *
 *   npm run seed:courses              add the missing courses
 *   npm run seed:courses -- --dry-run show what would be added, change nothing
 *
 * Safe to run again: a course is only inserted when no course with its page
 * address (slug) exists yet. Existing courses, including any edited or
 * published in the admin, are never changed.
 *
 * Duration, fees, next batch and certificate are left empty / not shown
 * until the academy confirms them. Courses have no photo, so they stay
 * drafts: add a genuine class photo in Admin › Courses, check the details,
 * then publish each course.
 *
 * Uses MONGODB_URI / MONGODB_DB from the environment (.env.local).
 */
import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";

import { connectDB } from "../lib/db";
import Course from "../models/course";
import { courseContentSchema, type CourseContentInput } from "../schemas/course";

loadEnvConfig(process.cwd());

type SeedCourse = Pick<
  CourseContentInput,
  "title" | "slug" | "shortDescription" | "description" | "whoCanJoin" | "learningOutcomes"
>;

/** In the document's suggested display order. Text exactly as in the document. */
const COURSES: SeedCourse[] = [
  {
    title: "Beginner Basics Baking Class",
    slug: "beginner-basics-baking-class",
    shortDescription:
      "Start your baking journey with essential techniques, simple recipes and hands-on practice. Perfect for beginners who want to learn baking from scratch.",
    description:
      "New to baking? This class introduces you to the basic skills and techniques needed to get started. Learn about baking ingredients, measurements, mixing methods, oven basics and simple cake preparation through practical sessions.\n\nBuild confidence as you understand the baking process step by step in a friendly learning environment.",
    whoCanJoin: [
      "Anyone interested in learning baking from the beginning.",
      "Complete beginners.",
      "Home bakers who want to improve their basics.",
      "Anyone interested in learning practical baking skills.",
    ],
    learningOutcomes: [
      "Introduction to baking ingredients and equipment.",
      "Understanding measurements and ingredient quantities.",
      "Basic mixing methods and batter preparation.",
      "Understanding oven temperature and baking time.",
      "Preparing simple cakes and basic baked treats.",
      "Common baking mistakes and how to avoid them.",
    ],
  },
  {
    title: "Brownie Making Class",
    slug: "brownie-making-class",
    shortDescription:
      "Learn to prepare delicious brownies with rich chocolate flavour and different textures through practical, hands-on baking sessions.",
    description:
      "Discover the art of making delicious homemade brownies. Learn about ingredients, chocolate preparation, mixing techniques and baking methods to achieve different brownie textures.\n\nFrom rich chocolate brownies to other popular variations, this class helps you understand the preparation process and create brownies with confidence.",
    whoCanJoin: [
      "Beginners interested in chocolate baking.",
      "Home bakers.",
      "Anyone interested in learning brownie preparation.",
    ],
    learningOutcomes: [
      "Introduction to brownie ingredients.",
      "Chocolate and butter preparation.",
      "Mixing techniques for brownie batter.",
      "Preparing fudgy and other brownie textures.",
      "Understanding baking temperature and timing.",
      "Cutting, presentation and storage techniques.",
    ],
  },
  {
    title: "Tea-Time Cake Class",
    slug: "tea-time-cake-class",
    shortDescription:
      "Learn to bake soft and delicious tea-time cakes, including popular everyday cake varieties, with practical guidance.",
    description:
      "Learn how to prepare delicious cakes that are perfect for everyday enjoyment and tea-time occasions. This class introduces different cake varieties, ingredient combinations and baking techniques.\n\nUnderstand how to prepare the batter, achieve a good texture and bake cakes with confidence through hands-on practice.",
    whoCanJoin: [
      "Beginners and home bakers.",
      "Anyone interested in everyday cake baking.",
      "Baking enthusiasts who want to explore different cake varieties.",
    ],
    learningOutcomes: [
      "Introduction to tea-time cake ingredients.",
      "Understanding cake mixing methods.",
      "Preparing vanilla and chocolate cakes.",
      "Exploring fruit and other tea-time cake varieties.",
      "Understanding baking temperature and timing.",
      "Cake cooling, slicing and presentation.",
    ],
  },
  {
    title: "Bread & Bun Making Class",
    slug: "bread-bun-making-class",
    shortDescription:
      "Learn the basics of bread and bun making, from dough preparation and kneading to proofing, shaping and baking.",
    description:
      "Explore the process of making homemade breads and soft buns through practical baking sessions. Understand how ingredients work together and learn the essential techniques involved in preparing yeast-based dough.\n\nFrom kneading to proofing and baking, develop practical skills to prepare different bread and bun varieties.",
    whoCanJoin: [
      "Beginners interested in bread making.",
      "Home bakers.",
      "Anyone interested in learning bakery-style bread and buns.",
    ],
    learningOutcomes: [
      "Introduction to bread-making ingredients.",
      "Understanding yeast and dough preparation.",
      "Kneading techniques and dough consistency.",
      "Proofing and fermentation basics.",
      "Shaping breads and different bun varieties.",
      "Baking methods and finished-product handling.",
    ],
  },
  {
    title: "Biscuit & Cookie Making Class",
    slug: "biscuit-cookie-making-class",
    shortDescription:
      "Learn to prepare delicious homemade biscuits and cookies with different flavours, shapes and textures.",
    description:
      "Discover the techniques behind making tasty homemade biscuits and cookies. Learn about ingredients, dough preparation, mixing methods and shaping techniques.\n\nExplore popular cookie varieties and understand how baking time and temperature influence the final texture.",
    whoCanJoin: [
      "Beginners and home bakers.",
      "Anyone interested in biscuit and cookie making.",
      "Baking enthusiasts looking to learn new recipes.",
    ],
    learningOutcomes: [
      "Introduction to biscuit and cookie ingredients.",
      "Understanding different dough preparations.",
      "Mixing and shaping techniques.",
      "Preparing chocolate chip and butter-style cookies.",
      "Understanding baking time and temperature.",
      "Cooling, storage and presentation.",
    ],
  },
  {
    title: "Puffs Making Class",
    slug: "puffs-making-class",
    shortDescription:
      "Learn to prepare bakery-style puffs, including pastry handling, filling preparation, shaping and baking techniques.",
    description:
      "Learn the basics of preparing delicious savoury bakery-style puffs. Understand pastry handling, filling preparation, shaping and baking methods through practical sessions.\n\nExplore the preparation process and develop the skills needed to make attractive and tasty puffs.",
    whoCanJoin: [
      "Beginners interested in savoury baking.",
      "Home bakers.",
      "Anyone interested in learning bakery-style snacks.",
    ],
    learningOutcomes: [
      "Introduction to puff pastry and ingredients.",
      "Understanding pastry handling techniques.",
      "Preparation of suitable savoury fillings.",
      "Filling, folding and shaping methods.",
      "Baking temperature and timing.",
      "Finishing and presentation techniques.",
    ],
  },
  {
    title: "Cake Baking & Frosting Class",
    slug: "cake-baking-frosting-class",
    shortDescription:
      "Learn to bake cakes and decorate them with frosting techniques, smooth finishes, piping and creative designs.",
    description:
      "Learn both cake preparation and the art of cake decoration in this practical class. Explore different cake varieties and understand the techniques involved in preparing, levelling, filling and frosting cakes.\n\nDevelop your skills in creating attractive cake finishes and decorating cakes for different occasions.",
    whoCanJoin: [
      "Beginners interested in cake making.",
      "Home bakers.",
      "Anyone interested in cake decoration and frosting.",
    ],
    learningOutcomes: [
      "Preparing different cake varieties.",
      "Understanding cake layers and levelling.",
      "Preparing and handling frosting.",
      "Filling and covering cakes.",
      "Basic piping and decoration techniques.",
      "Cake finishing and presentation.",
    ],
  },
  {
    title: "Fondant Cake Decoration Class",
    slug: "fondant-cake-decoration-class",
    shortDescription:
      "Explore creative cake decoration using fondant, including covering, shaping and making decorative cake elements.",
    description:
      "Discover the creative side of cake decoration through fondant techniques. Learn how to prepare and handle fondant, cover cakes and create decorative elements for attractive celebration cakes.\n\nDevelop your creativity through practical decoration exercises and understand the finishing techniques used in fondant cake design.",
    whoCanJoin: [
      "Cake decorators.",
      "Home bakers.",
      "Students interested in creative cake decoration.",
    ],
    learningOutcomes: [
      "Introduction to fondant and its handling.",
      "Fondant preparation and colouring.",
      "Rolling and covering cakes.",
      "Creating decorative shapes and elements.",
      "Making bows, figures and simple designs.",
      "Finishing and presenting fondant cakes.",
    ],
  },
  {
    title: "Chocolate Making Class",
    slug: "chocolate-making-class",
    shortDescription:
      "Learn to make handmade chocolates and explore chocolate preparation, moulding, filling and presentation techniques.",
    description:
      "Explore the basics of handmade chocolate making through practical sessions. Understand chocolate handling, preparation methods and moulding techniques while creating different chocolate varieties.\n\nLearn how to prepare attractive chocolates and explore simple presentation and packaging ideas.",
    whoCanJoin: [
      "Beginners interested in chocolate making.",
      "Home bakers.",
      "Anyone interested in handmade chocolates.",
    ],
    learningOutcomes: [
      "Introduction to chocolate varieties and ingredients.",
      "Chocolate melting and handling techniques.",
      "Basic tempering concepts.",
      "Chocolate moulding and filling.",
      "Preparing truffles and chocolate variations.",
      "Finishing, packaging and presentation.",
    ],
  },
  {
    title: "Pizza Making Class",
    slug: "pizza-making-class",
    shortDescription:
      "Learn to prepare pizza dough, shape pizza bases, add toppings and bake delicious homemade pizzas.",
    description:
      "Learn the process of making pizza from scratch through practical sessions. Understand dough preparation, kneading, proofing and shaping before exploring toppings and baking techniques.\n\nBuild confidence in preparing homemade pizzas while learning the essential steps behind a good pizza base.",
    whoCanJoin: [
      "Beginners and home bakers.",
      "Anyone interested in savoury baking.",
      "Baking enthusiasts who want to learn pizza preparation.",
    ],
    learningOutcomes: [
      "Introduction to pizza ingredients.",
      "Preparing and kneading pizza dough.",
      "Understanding proofing and fermentation.",
      "Shaping pizza bases.",
      "Preparing and arranging toppings.",
      "Baking and serving homemade pizzas.",
    ],
  },
  {
    title: "Advanced Baking Class",
    slug: "advanced-baking-class",
    shortDescription:
      "Develop your baking skills further with advanced preparation methods, detailed techniques and a variety of baking specialities.",
    description:
      "Take your baking knowledge to the next level with a practical class designed for learners who already understand the basics of baking.\n\nExplore more detailed preparation techniques, improve consistency and learn to handle different baking recipes with greater confidence. The class focuses on refining practical skills and expanding your baking knowledge.",
    whoCanJoin: [
      "Students with basic baking knowledge.",
      "Home bakers looking to improve their skills.",
      "Anyone with previous baking experience who wants to explore more techniques.",
    ],
    learningOutcomes: [
      "Improving baking accuracy and consistency.",
      "Advanced mixing and preparation techniques.",
      "Understanding ingredient combinations and substitutions.",
      "Improving cake texture and finishing.",
      "Exploring advanced baking varieties.",
      "Troubleshooting common baking challenges.",
    ],
  },
  {
    title: "Christmas Plum Cake & Cookies Class",
    slug: "christmas-plum-cake-cookies-class",
    shortDescription:
      "Learn to prepare festive plum cakes and delicious cookies with practical guidance on ingredients, preparation and baking.",
    description:
      "Celebrate festive baking by learning to prepare traditional-style plum cakes and delicious cookies. Explore the ingredients and preparation methods involved in festive baking while developing practical skills through hands-on sessions.\n\nUnderstand the basics of fruit preparation, cake mixing, cookie preparation and festive presentation.",
    whoCanJoin: [
      "Beginners interested in festive baking.",
      "Home bakers.",
      "Anyone who wants to learn seasonal cake and cookie preparation.",
    ],
    learningOutcomes: [
      "Introduction to festive baking ingredients.",
      "Fruit preparation for plum cakes.",
      "Plum cake batter preparation.",
      "Baking techniques for festive cakes.",
      "Preparing different festive cookies.",
      "Cooling, presentation and packaging.",
    ],
  },
];

async function seedCourses() {
  const dryRun = process.argv.includes("--dry-run");
  try {
    // Check every course against the same rules as the admin API first.
    const validated = COURSES.map((course) =>
      courseContentSchema.parse({
        ...course,
        coverImage: null,
        images: [],
        duration: "",
        fee: null,
        classFormat: "in-person",
        nextBatch: "",
        certificateOnCompletion: false,
      })
    );
    if (new Set(validated.map((course) => course.slug)).size !== validated.length) {
      throw new Error("Two seed courses share a page address.");
    }

    await connectDB();
    console.log(`Database: ${mongoose.connection.name}${dryRun ? " (dry run, nothing is written)" : ""}`);

    const slugs = validated.map((course) => course.slug);
    const existing = new Set(
      (await Course.find({ slug: { $in: slugs } }).select("slug").lean()).map((doc) => doc.slug)
    );
    const missing = validated.filter((course) => !existing.has(course.slug));

    // New courses go after the academy's other courses, in the document's order.
    const last = await Course.findOne({ slug: { $nin: slugs } })
      .sort({ displayOrder: -1 })
      .select("displayOrder")
      .lean();
    const base = last ? last.displayOrder + 1 : 0;
    const orderOf = (slug: string) => Math.min(10000, base + slugs.indexOf(slug));

    for (const slug of existing) console.log(`  skip   ${slug} (already exists, left unchanged)`);
    for (const course of missing) console.log(`  add    ${course.slug} (order ${orderOf(course.slug)}, draft)`);

    if (dryRun || missing.length === 0) {
      console.log(missing.length === 0 ? "Nothing to add: all 12 courses already exist." : `Would add ${missing.length}.`);
      return;
    }

    // $setOnInsert + upsert on the unique slug: never touches an existing
    // course, and two runs at once cannot create duplicates.
    const result = await Course.bulkWrite(
      missing.map((course) => ({
        updateOne: {
          filter: { slug: course.slug },
          update: {
            $setOnInsert: {
              ...course,
              displayOrder: orderOf(course.slug),
              status: "draft",
              publishedContent: null,
              publishedAt: null,
            },
          },
          upsert: true,
        },
      })),
      { ordered: false }
    );
    console.log(`Added ${result.upsertedCount} course(s) as drafts. Add photos and publish them in Admin › Courses.`);
  } catch (error) {
    console.error("Course seed failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void seedCourses();
