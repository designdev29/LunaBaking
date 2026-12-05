
import { Schema, type Model } from "mongoose";
import { defineModel } from "../lib/define-model";

export interface IGalleryItem {
  title: string;
  caption: string;
  category: string;

  image: {
    url: string;
    publicId: string;
    alt: string;
  };

  isVisibleOnGallery: boolean;
  isVisibleOnHomepage: boolean;

  displayOrder: number;
  status: "draft" | "published";

  publishedContent?: {
    title: string;
    caption: string;
    category: string;
    image: {
      url: string;
      publicId: string;
      alt: string;
    };
    isVisibleOnGallery: boolean;
    isVisibleOnHomepage: boolean;
    displayOrder: number;
    publishedAt: Date;
  } | null;

  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const galleryItemSchema = new Schema<IGalleryItem>(
  {
    title: {
      type: String,
      default: "",
      trim: true,
      maxlength: 160,
    },

    caption: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },

    category: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 80,
    },

    image: {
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
        required: true,
        trim: true,
        maxlength: 200,
      },
    },

    isVisibleOnGallery: {
      type: Boolean,
      default: true,
    },

    isVisibleOnHomepage: {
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

galleryItemSchema.index({
  status: 1,
  isVisibleOnGallery: 1,
  displayOrder: 1,
});

galleryItemSchema.index({
  status: 1,
  isVisibleOnHomepage: 1,
  displayOrder: 1,
});

const GalleryItem: Model<IGalleryItem> =
  defineModel<IGalleryItem>("GalleryItem", galleryItemSchema);

export default GalleryItem;
