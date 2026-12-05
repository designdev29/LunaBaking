import mongoose, { type Model, type Schema } from "mongoose";

/**
 * Registers a Mongoose model once per process.
 *
 * In development the dev server re-runs a model file when it changes, but
 * `mongoose.models` keeps the model compiled from the old schema. Reusing it
 * silently drops any newly added field on save (strict mode), so in
 * development the model is rebuilt from the current schema instead.
 */
export function defineModel<T>(name: string, schema: Schema<T>): Model<T> {
  const existing = mongoose.models[name] as Model<T> | undefined;
  if (existing && existing.schema === schema) return existing;
  if (existing && process.env.NODE_ENV === "production") return existing;
  if (existing) mongoose.deleteModel(name);
  return mongoose.model<T>(name, schema);
}
