
import { Schema, type Model } from "mongoose";
import { defineModel } from "../lib/define-model";

export interface IAboutPageImage {
  url: string;
  publicId: string;
  alt: string;
}

export interface IAboutPageHighlight {
  title: string;
  description: string;
  displayOrder: number;
}

export interface IAboutPageContent {
  introduction: {
    heading: string;
    description: string;
    image: IAboutPageImage | null;
  };

  story: {
    heading: string;
    paragraphs: string[];
    image: IAboutPageImage | null;
  };

  instructor: {
    name: string;
    designation: string;
    qualification: string;
    experience: string;
    biography: string;
    image: IAboutPageImage | null;
  };

  highlights: IAboutPageHighlight[];

  seo: {
    title: string;
    description: string;
  };
}

export interface IAboutPage extends IAboutPageContent {
  singletonKey: "primary";
  status: "draft" | "published";

  publishedContent?: (IAboutPageContent & {
    publishedAt: Date;
  }) | null;

  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const imageSchema = new Schema<IAboutPageImage>(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, trim: true },
    alt: { type: String, default: "", trim: true, maxlength: 200 },
  },
  { _id: false }
);

const highlightSchema = new Schema<IAboutPageHighlight>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },
    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
      max: 10000,
    },
  },
  { _id: false }
);

// Introduction schema
const introductionSchema = new Schema(
  {
    heading: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 3000,
    },
    image: {
      type: imageSchema,
      default: null,
    },
  },
  { _id: false }
);

// Story schema
const storySchema = new Schema(
  {
    heading: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },
    paragraphs: {
      type: [{ type: String, trim: true, maxlength: 3000 }],
      default: [],
    },
    image: {
      type: imageSchema,
      default: null,
    },
  },
  { _id: false }
);

// Instructor schema
const instructorSchema = new Schema(
  {
    name: {
      type: String,
      default: "",
      trim: true,
      maxlength: 120,
    },
    designation: {
      type: String,
      default: "",
      trim: true,
      maxlength: 120,
    },
    qualification: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300,
    },
    experience: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300,
    },
    biography: {
      type: String,
      default: "",
      trim: true,
      maxlength: 3000,
    },
    image: {
      type: imageSchema,
      default: null,
    },
  },
  { _id: false }
);

// SEO schema
const aboutSeoSchema = new Schema(
  {
    title: {
      type: String,
      default: "About Luna Baking Academy",
      trim: true,
      maxlength: 70,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 160,
    },
  },
  { _id: false }
);

// Reusable About content schema definition
const aboutContentFields = {
  introduction: {
    type: introductionSchema,
    default: () => ({}),
  },
  story: {
    type: storySchema,
    default: () => ({}),
  },
  instructor: {
    type: instructorSchema,
    default: () => ({}),
  },
  highlights: {
    type: [highlightSchema],
    default: [],
  },
  seo: {
    type: aboutSeoSchema,
    default: () => ({}),
  },
};// Published content snapshot schema
const publishedContentSchema = new Schema(
  {
    ...aboutContentFields,

    publishedAt: {
      type: Date,
      required: true,
    },
  },
  {
    _id: false,
  }
);
const aboutPageSchema = new Schema<IAboutPage>(
  {
    singletonKey: {
      type: String,
      enum: ["primary"],
      default: "primary",
      unique: true,
      required: true,
      immutable: true,
    },

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      required: true,
    },

    // Editable draft content
    ...aboutContentFields,

    // Published snapshot
    // Published snapshot
publishedContent: {
  type: publishedContentSchema,
  default: null,
},

    // Latest publication timestamp
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const AboutPage: Model<IAboutPage> =
  defineModel<IAboutPage>("AboutPage", aboutPageSchema);

export default AboutPage;
