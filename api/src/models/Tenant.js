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
      enum: ["text", "email", "textarea"],
      required: true,
    },
    required: {
      type: Boolean,
      default: false,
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
    },

    name: {
      type: String,
      required: true,
    },

    logoUrl: {
      type: String,
      required: true,
    },

    imageUrl: {
      type: String,
      required: true,
    },

    styling: {
      primaryColor: {
        type: String,
        required: true,
      },

      secondaryColor: {
        type: String,
        required: true,
      },

      textColor: {
        type: String,
        required: true,
      },

      borderRadius: {
        type: String,
        default: "12px",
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