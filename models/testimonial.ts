
import { Schema, type Model } from "mongoose";
import { defineModel } from "../lib/define-model";

export interface ITestimonial {
  studentName: string;
  courseName: string;
  review: string;
  rating: number;

  studentImage: {
    url: string;
    publicId: string;
    alt: string;
  } | null;

  isFeatured: boolean;
  displayOrder: number;
  status: "draft" | "published";

  publishedContent?: {
  studentName: string;
  courseName: string;
  review: string;
  rating: number;
  studentImage: {
    url: string;
    publicId: string;
    alt: string;
  } | null;
  isFeatured: boolean;
  displayOrder: number;
  publishedAt: Date;
} | null;

  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const studentImageSchema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, trim: true },
    alt: { type: String, default: "", trim: true, maxlength: 200 },
  },
  { _id: false }
);

const testimonialSchema = new Schema<ITestimonial>(
  {
    studentName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    courseName: {
      type: String,
      default: "",
      trim: true,
      maxlength: 160,
    },

    review: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      default: 5,
      validate: {
        validator: Number.isInteger,
        message: "Rating must be a whole number.",
      },
    },

    studentImage: {
      type: studentImageSchema,
      default: null,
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

testimonialSchema.index({ status: 1, displayOrder: 1 });
testimonialSchema.index({ status: 1, isFeatured: 1 });

const Testimonial: Model<ITestimonial> =
  defineModel<ITestimonial>("Testimonial", testimonialSchema);

export default Testimonial;
