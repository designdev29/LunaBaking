
import { Schema, type Model } from "mongoose";
import { defineModel } from "../lib/define-model";

const homepageSectionKeys = [
  "hero",
  "introduction",
  "benefits",
  "featuredCourses",
  "gallery",
  "testimonials",
  "callToAction",
] as const;

export type HomepageSectionKey =
  (typeof homepageSectionKeys)[number];

export interface IHomepageSection {
  key: HomepageSectionKey;
  heading: string;
  subheading: string;
  description: string;
  isVisible: boolean;
  displayOrder: number;
  image?: {
    url: string;
    publicId: string;
    alt: string;
  } | null;
  buttons: {
    label: string;
    href: string;
  }[];
  itemsToShow?: number;
}

export interface IHomepagePublishedContent {
  sections: IHomepageSection[];
  seo: {
    title: string;
    description: string;
  };
  publishedAt: Date;
}

export interface IHomepage {
  singletonKey: "primary";
  status: "draft" | "published";

  // Current editable draft
  sections: IHomepageSection[];
  seo: {
    title: string;
    description: string;
  };

  // Last successfully published version
  publishedContent: IHomepagePublishedContent | null;

  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const homepageImageSchema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, trim: true },
    alt: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },
  },
  { _id: false }
);

const homepageButtonSchema = new Schema(
  {
    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    href: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
  },
  { _id: false }
);

const homepageSectionSchema = new Schema<IHomepageSection>(
  {
    key: {
      type: String,
      enum: homepageSectionKeys,
      required: true,
    },
    heading: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },
    subheading: {
      type: String,
      default: "",
      trim: true,
      maxlength: 250,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 3000,
    },
    isVisible: {
      type: Boolean,
      default: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
      max: 10000,
    },
    image: {
      type: homepageImageSchema,
      default: null,
    },
    buttons: {
      type: [homepageButtonSchema],
      default: [],
    },
    itemsToShow: {
      type: Number,
      min: 1,
      max: 20,
    },
  },
  { _id: false }
);

const publishedHomepageContentSchema =
  new Schema<IHomepagePublishedContent>(
    {
      sections: {
        type: [homepageSectionSchema],
        default: [],
      },
      seo: {
        title: {
          type: String,
          default: "Luna Baking Academy",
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
      publishedAt: {
        type: Date,
        required: true,
      },
    },
    { _id: false }
  );

const homepageSchema = new Schema<IHomepage>(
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

    sections: {
      type: [homepageSectionSchema],
      default: [],
    },

    seo: {
      title: {
        type: String,
        default: "Luna Baking Academy",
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

    publishedContent: {
      type: publishedHomepageContentSchema,
      default: null,
    },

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

const Homepage: Model<IHomepage> =
  defineModel<IHomepage>("Homepage", homepageSchema);

export default Homepage;
