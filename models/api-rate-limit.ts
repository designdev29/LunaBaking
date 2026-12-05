
import { Schema, type Model } from "mongoose";
import { defineModel } from "../lib/define-model";

export interface IApiRateLimit {
  key: string;
  count: number;
  windowStartedAt: Date;
  expiresAt: Date;
}

const apiRateLimitSchema = new Schema<IApiRateLimit>(
  {
    key: {
      type: String,
      required: true,
    },
    count: {
      type: Number,
      required: true,
      default: 1,
    },
    windowStartedAt: {
      type: Date,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: {
        expireAfterSeconds: 0,
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

apiRateLimitSchema.index(
  { key: 1 },
  { unique: true }
);

const ApiRateLimit: Model<IApiRateLimit> =
  defineModel<IApiRateLimit>("ApiRateLimit", apiRateLimitSchema);

export default ApiRateLimit;
