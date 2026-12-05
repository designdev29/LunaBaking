
import { Schema, type Model } from "mongoose";
import { defineModel } from "../lib/define-model";

export interface ISiteSettings {
  singletonKey: "primary";
  status: "draft" | "published";

  publishedContent?: {
  contact: {
    email: string;
    phone: string;
    whatsapp: string;
    address: string;
    googleMapsUrl: string;
    /** Name above the address ("" = the built-in name). */
    academyName?: string;
    /** Shown on the Contact page when filled in. */
    openingHours?: string;
  };

  socialLinks: {
    instagram: string;
    facebook: string;
    youtube: string;
  };

  footer: {
    description: string;
    copyrightText: string;
  };

  seo: {
    siteTitle: string;
    siteDescription: string;
  };

  publishedAt: Date;
} | null;

  contact: {
    email: string;
    phone: string;
    whatsapp: string;
    address: string;
    googleMapsUrl: string;
    /** Name above the address ("" = the built-in name). */
    academyName?: string;
    /** Shown on the Contact page when filled in. */
    openingHours?: string;
  };

  socialLinks: {
    instagram: string;
    facebook: string;
    youtube: string;
  };

  footer: {
    description: string;
    copyrightText: string;
  };

  seo: {
    siteTitle: string;
    siteDescription: string;
  };

  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const siteSettingsSchema = new Schema<ISiteSettings>(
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

    publishedContent: {
  type: Schema.Types.Mixed,
  default: null,
},


    contact: {
      email: {
        type: String,
        default: "",
        trim: true,
        lowercase: true,
        maxlength: 254,
      },

      phone: {
        type: String,
        default: "",
        trim: true,
        maxlength: 30,
      },

      whatsapp: {
        type: String,
        default: "",
        trim: true,
        maxlength: 30,
      },

      address: {
        type: String,
        default: "",
        trim: true,
        maxlength: 1000,
      },

      academyName: {
        type: String,
        default: "",
        trim: true,
        maxlength: 120,
      },

      openingHours: {
        type: String,
        default: "",
        trim: true,
        maxlength: 500,
      },

      googleMapsUrl: {
        type: String,
        default: "",
        trim: true,
        maxlength: 2000,
      },
    },

    socialLinks: {
      instagram: {
        type: String,
        default: "",
        trim: true,
        maxlength: 500,
      },

      facebook: {
        type: String,
        default: "",
        trim: true,
        maxlength: 500,
      },

      youtube: {
        type: String,
        default: "",
        trim: true,
        maxlength: 500,
      },
    },

    footer: {
      description: {
        type: String,
        default: "",
        trim: true,
        maxlength: 1000,
      },

      copyrightText: {
        type: String,
        default: "",
        trim: true,
        maxlength: 200,
      },
    },

    seo: {
      siteTitle: {
        type: String,
        default: "Luna Baking Academy",
        trim: true,
        maxlength: 70,
      },

      siteDescription: {
        type: String,
        default: "",
        trim: true,
        maxlength: 160,
      },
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

const SiteSettings: Model<ISiteSettings> =
  defineModel<ISiteSettings>("SiteSettings", siteSettingsSchema);

export default SiteSettings;
