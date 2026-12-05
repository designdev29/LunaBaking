
import { Schema, type Model } from "mongoose";
import { defineModel } from "../lib/define-model";

export interface ICourse {
  title: string;
  slug: string;
  shortDescription: string;
  description: string;

  coverImage: {
    url: string;
    publicId: string;
    alt: string;
  } | null;

  images: {
    url: string;
    publicId: string;
    alt: string;
  }[];

  duration: string;

  fee: {
    amount: number;
    currency: "INR";
  } | null;

  classFormat: "in-person";

  nextBatch: string;
  certificateOnCompletion: boolean;

  whoCanJoin: string[];

  learningOutcomes: string[];

  syllabus: {
    title: string;
    description: string;
    topics: string[];
    displayOrder: number;
  }[];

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
    shortDescription: string;
    description: string;
    coverImage: ICourse["coverImage"];
    images: ICourse["images"];
    duration: string;
    fee: ICourse["fee"];
    classFormat: "in-person";
    nextBatch?: string;
    certificateOnCompletion?: boolean;
    whoCanJoin: string[];
    learningOutcomes: string[];
    syllabus: ICourse["syllabus"];
    isFeatured: boolean;
    displayOrder: number;
    seo: ICourse["seo"];
    publishedAt: Date;
  } | null;

  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const imageSchema = new Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },
    publicId: {
      type: String,
      required: true,
      trim: true,
    },
    alt: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },
  },
  { _id: false }
);

const syllabusSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000,
    },
    topics: {
      type: [{ type: String, trim: true, maxlength: 200 }],
      default: [],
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

const courseSchema = new Schema<ICourse>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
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

    shortDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 10000,
    },

    coverImage: {
      type: imageSchema,
      default: null,
    },

    images: {
      type: [imageSchema],
      default: [],
    },

    duration: {
      type: String,
      default: "",
      trim: true,
      maxlength: 100,
    },

    fee: {
      type: new Schema(
        {
          amount: {
            type: Number,
            required: true,
            min: 0,
          },
          currency: {
            type: String,
            enum: ["INR"],
            default: "INR",
            required: true,
          },
        },
        { _id: false }
      ),
      default: null,
    },

    classFormat: {
      type: String,
      enum: ["in-person"],
      default: "in-person",
      required: true,
    },

    nextBatch: {
      type: String,
      default: "",
      trim: true,
      maxlength: 100,
    },

    certificateOnCompletion: {
      type: Boolean,
      default: false,
    },

    whoCanJoin: {
      type: [{ type: String, trim: true, maxlength: 200 }],
      default: [],
    },

    learningOutcomes: {
      type: [{ type: String, trim: true, maxlength: 300 }],
      default: [],
    },

    syllabus: {
      type: [syllabusSchema],
      default: [],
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

courseSchema.index({ status: 1, displayOrder: 1 });
courseSchema.index({ status: 1, isFeatured: 1 });

const Course: Model<ICourse> =
  defineModel<ICourse>("Course", courseSchema);

export default Course;
