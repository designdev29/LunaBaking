
import { Schema, type Model } from "mongoose";
import { defineModel } from "../lib/define-model";

export interface IArticle {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];

  coverImage: {
    url: string;
    publicId: string;
    alt: string;
  } | null;
  /** Visible caption under the cover photo ("" = none). */
  coverCaption: string;

  author: {
    name: string;
    designation: string;
  };

  /** Date shown on the website, "YYYY-MM-DD" ("" = last publish date). */
  publishDate: string;
  /** Read time in minutes (null = estimated from the text). */
  readMinutes: number | null;

  isFeatured: boolean;
  displayOrder: number;
  status: "draft" | "published";

  seo: {
    title: string;
    description: string;
  };

    publishedContent?: {
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    category: string;
    tags: string[];
    coverImage: {
      url: string;
      publicId: string;
      alt: string;
    } | null;
    coverCaption?: string;
    author: {
      name: string;
      designation: string;
    };
    publishDate?: string;
    readMinutes?: number | null;
    isFeatured: boolean;
    displayOrder: number;
    seo: {
      title: string;
      description: string;
    };
    publishedAt: Date;
  } | null;
  
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const articleImageSchema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, trim: true },
    alt: { type: String, default: "", trim: true, maxlength: 200 },
  },
  { _id: false }
);

const articleSchema = new Schema<IArticle>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 160,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },

    excerpt: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50000,
    },

    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },

    tags: {
      type: [{ type: String, trim: true, maxlength: 50 }],
      default: [],
    },

    coverImage: {
      type: articleImageSchema,
      default: null,
    },

    coverCaption: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },

    author: {
      name: {
        type: String,
        default: "Luna Baking Academy",
        trim: true,
        maxlength: 120,
      },
      designation: {
        type: String,
        default: "",
        trim: true,
        maxlength: 120,
      },
    },

    publishDate: {
      type: String,
      default: "",
      trim: true,
      match: /^(\d{4}-\d{2}-\d{2})?$/,
    },

    readMinutes: {
      type: Number,
      default: null,
      min: 1,
      max: 240,
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },

    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
      max: 10000,
    },

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      required: true,
    },

    seo: {
      title: {
        type: String,
        default: "",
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
      type: Schema.Types.Mixed,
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

articleSchema.index({ status: 1, publishedAt: -1 });
articleSchema.index({ status: 1, isFeatured: 1 });
articleSchema.index({ status: 1, category: 1 });

const Article: Model<IArticle> =
  defineModel<IArticle>("Article", articleSchema);

export default Article;
