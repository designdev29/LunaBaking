import { Schema, type Model } from "mongoose";
import { defineModel } from "../lib/define-model";

type CakeImage = { url: string; publicId: string; alt: string };

/** Fields copied into publishedContent by POST /api/admin/cakes/[id]/publish. */
export type CakeSnapshot = {
  name: string;
  slug: string;
  category: string;
  shortDescription: string;
  description: string;
  images: CakeImage[];
  noteLeft: string;
  noteRight: string;
  flavour: string;
  size: string;
  price: string;
  isFeatured: boolean;
  showOnHomepage: boolean;
  publishedAt: Date;
};

export interface ICake {
  name: string;
  slug: string;
  category: string;
  shortDescription: string;
  description: string;
  images: CakeImage[];
  noteLeft: string;
  noteRight: string;
  flavour: string;
  size: string;
  price: string;
  isFeatured: boolean;
  showOnHomepage: boolean;
  /** Position in the admin list and on the website (order route only). */
  displayOrder: number;
  status: "draft" | "published";
  publishedContent?: CakeSnapshot | null;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const imageSchema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, trim: true },
    alt: { type: String, default: "", trim: true, maxlength: 200 },
  },
  { _id: false }
);

const text = (maxlength: number) => ({ type: String, default: "", trim: true, maxlength });

const cakeSchema = new Schema<ICake>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 160,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    category: text(60),
    shortDescription: { type: String, required: true, trim: true, maxlength: 300 },
    description: text(5000),
    images: {
      type: [imageSchema],
      default: [],
      validate: {
        validator: (list: unknown[]) => list.length <= 4,
        message: "A cake can have up to 4 photos.",
      },
    },
    noteLeft: text(40),
    noteRight: text(40),
    flavour: text(120),
    size: text(120),
    price: text(80),
    isFeatured: { type: Boolean, default: false },
    showOnHomepage: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0, min: 0, max: 10000 },
    status: { type: String, enum: ["draft", "published"], default: "draft", required: true },
    publishedContent: { type: Schema.Types.Mixed, default: null },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false }
);

cakeSchema.index({ displayOrder: 1, createdAt: -1 });
cakeSchema.index({ "publishedContent.slug": 1 });

const Cake: Model<ICake> = defineModel<ICake>("Cake", cakeSchema);

export default Cake;
