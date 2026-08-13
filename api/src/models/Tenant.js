const mongoose = require("mongoose");

const formFieldSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    label: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["text", "email", "textarea", "tel", "select"],
      required: true,
    },
    required: {
      type: Boolean,
      default: false,
    },
    options: [String],
  },
  { _id: false }
);

const featureSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    icon: {
      type: String,
      default: "sparkles",
    },
  },
  { _id: false }
);

const navLinkSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: true,
    },
    href: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

const tenantSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
      lowercase: true,
      trim: true,
    },

    name: {
      type: String,
      required: true,
    },

    customDomain: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["active", "draft", "maintenance"],
      default: "active",
    },

    logoUrl: {
      type: String,
      default: "",
    },

    imageUrl: {
      type: String,
      default: "",
    },

    hero: {
      title: String,
      subtitle: String,
      ctaText: String,
      ctaUrl: String,
    },

    navLinks: [navLinkSchema],

    features: [featureSchema],

    socialLinks: {
      twitter: String,
      github: String,
      linkedin: String,
    },

    styling: {
      primaryColor: {
        type: String,
        default: "#2563eb",
      },

      secondaryColor: {
        type: String,
        default: "#f8fafc",
      },

      textColor: {
        type: String,
        default: "#0f172a",
      },

      borderRadius: {
        type: String,
        default: "12px",
      },

      fontStyle: {
        type: String,
        default: "sans",
      },
    },

    form: {
      enabled: {
        type: Boolean,
        default: true,
      },

      title: String,

      description: String,

      fields: [formFieldSchema],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Tenant", tenantSchema);