require("dotenv").config();

const mongoose = require("mongoose");
const Tenant = require("./models/Tenant");

const tenants = [
  {
    slug: "customer1",
    name: "Acme Corporation",

    logoUrl:
      "https://dummyimage.com/220x70/2563eb/ffffff&text=ACME",

    imageUrl:
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80",

    styling: {
      primaryColor: "#2563eb",
      secondaryColor: "#eff6ff",
      textColor: "#111827",
      borderRadius: "16px",
    },

    form: {
      enabled: true,
      title: "Contact Acme",
      description: "Send a message to the Acme team.",
      fields: [
        {
          name: "name",
          label: "Name",
          type: "text",
          required: true,
        },
        {
          name: "email",
          label: "Email",
          type: "email",
          required: true,
        },
        {
          name: "message",
          label: "Message",
          type: "textarea",
          required: true,
        },
      ],
    },
  },

  {
    slug: "customer2",
    name: "Zenith Labs",

    logoUrl:
      "https://dummyimage.com/220x70/7c3aed/ffffff&text=ZENITH",

    imageUrl:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80",

    styling: {
      primaryColor: "#7c3aed",
      secondaryColor: "#f5f3ff",
      textColor: "#18181b",
      borderRadius: "32px",
    },

    form: {
      enabled: true,
      title: "Talk to Zenith",
      description: "We would love to hear from you.",
      fields: [
        {
          name: "name",
          label: "Your Name",
          type: "text",
          required: true,
        },
        {
          name: "email",
          label: "Email Address",
          type: "email",
          required: true,
        },
        {
          name: "message",
          label: "How can we help?",
          type: "textarea",
          required: true,
        },
      ],
    },
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);

  await Tenant.deleteMany({});

  await Tenant.insertMany(tenants);

  console.log("Seeded tenants:");
  console.log("customer1");
  console.log("customer2");

  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});