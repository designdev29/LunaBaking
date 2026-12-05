import { Schema, type Model, type Types } from "mongoose";
import { defineModel } from "../lib/define-model";

/**
 * The editable cake category list (one document). Cakes store the category
 * name; renaming a category here renames it on every cake.
 */
export interface ICakeCategoryList {
  singletonKey: "primary";
  categories: { _id: Types.ObjectId; name: string }[];
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
});

const cakeCategoryListSchema = new Schema<ICakeCategoryList>(
  {
    singletonKey: { type: String, enum: ["primary"], default: "primary", required: true, unique: true },
    categories: { type: [categorySchema], default: [] },
  },
  { timestamps: true, versionKey: false }
);

const CakeCategoryList: Model<ICakeCategoryList> = defineModel<ICakeCategoryList>(
  "CakeCategoryList",
  cakeCategoryListSchema
);

export default CakeCategoryList;
