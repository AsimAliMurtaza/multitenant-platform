require("dotenv").config();

const mongoose = require("mongoose");
const Tenant = require("./models/Tenant");
const Submission = require("./models/Submission");

const tenants = [
  {
    slug: "customer1",
    name: "Acme Corporation",
    customDomain: "acme.local",
    status: "active",
    logoUrl: "",
    imageUrl: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80",
    hero: {
      title: "Enterprise Infrastructure & Platform Solutions",
      subtitle: "Acme Corporation delivers high-availability compute, cloud architecture, and infrastructure automation for enterprise operations.",
      ctaText: "Explore Solutions",
      ctaUrl: "#contact",
    },
    navLinks: [
      { label: "Overview", href: "#hero" },
      { label: "Services", href: "#features" },
      { label: "Contact", href: "#contact" },
    ],
    features: [
      { title: "Cloud Infrastructure", description: "Scalable compute clusters and high-availability cloud deployments.", icon: "cloud" },
      { title: "Enterprise Security", description: "Zero-trust network architecture, data encryption, and compliance automation.", icon: "shield" },
      { title: "24/7 Technical Support", description: "Dedicated engineering assistance available around the clock.", icon: "headphones" },
    ],
    socialLinks: {
      twitter: "https://twitter.com/acme",
      github: "https://github.com/acme",
      linkedin: "https://linkedin.com/company/acme",
    },
    styling: {
      primaryColor: "#546E7A", // Pantone Pastel Slate / Dusty Blue
      secondaryColor: "#F4F6F8", // Soft Pastel Slate Tint
      textColor: "#1A202C",
      borderRadius: "12px",
      fontStyle: "sans",
    },
    form: {
      enabled: true,
      title: "Partner with Acme",
      description: "Request a technical consultation with an Acme enterprise specialist.",
      fields: [
        { name: "name", label: "Full Name", type: "text", required: true },
        { name: "email", label: "Business Email", type: "email", required: true },
        { name: "company", label: "Company Name", type: "text", required: false },
        { name: "message", label: "Project Details", type: "textarea", required: true },
      ],
    },
  },

  {
    slug: "customer2",
    name: "Zenith Labs",
    customDomain: "zenith.local",
    status: "active",
    logoUrl: "",
    imageUrl: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80",
    hero: {
      title: "Artificial Intelligence & Predictive Analytics",
      subtitle: "Zenith Labs develops neural network architectures and data pipelines designed to extract intelligence from complex datasets.",
      ctaText: "Discover AI Platform",
      ctaUrl: "#contact",
    },
    navLinks: [
      { label: "Overview", href: "#hero" },
      { label: "Capabilities", href: "#features" },
      { label: "Contact", href: "#contact" },
    ],
    features: [
      { title: "Predictive Analytics", description: "Real-time forecasting models powered by machine learning algorithms.", icon: "brain" },
      { title: "Automated Workflows", description: "Autonomous pipeline processing and intelligent process automation.", icon: "cpu" },
      { title: "Data Governance", description: "Enterprise privacy controls and secure data processing environments.", icon: "lock" },
    ],
    socialLinks: {
      twitter: "https://twitter.com/zenithlabs",
      github: "https://github.com/zenithlabs",
      linkedin: "https://linkedin.com/company/zenithlabs",
    },
    styling: {
      primaryColor: "#7E57C2", // Pantone Pastel Violet / Lavender
      secondaryColor: "#F5F0BB", // Soft Warm Cream Tint
      textColor: "#212121",
      borderRadius: "16px",
      fontStyle: "sans",
    },
    form: {
      enabled: true,
      title: "Contact Zenith Research",
      description: "Learn how Zenith analytics engines can integrate into your data stack.",
      fields: [
        { name: "name", label: "Name", type: "text", required: true },
        { name: "email", label: "Email Address", type: "email", required: true },
        { name: "message", label: "How can we help your team?", type: "textarea", required: true },
      ],
    },
  },

  {
    slug: "customer3",
    name: "Stellar Systems",
    customDomain: "stellar.local",
    status: "active",
    logoUrl: "",
    imageUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
    hero: {
      title: "Cloud Engineering & DevOps Acceleration",
      subtitle: "Stellar Systems crafts resilient cloud architecture and continuous integration pipelines for modern engineering teams.",
      ctaText: "Schedule Consultation",
      ctaUrl: "#contact",
    },
    navLinks: [
      { label: "Overview", href: "#hero" },
      { label: "Solutions", href: "#features" },
      { label: "Contact", href: "#contact" },
    ],
    features: [
      { title: "Kubernetes Management", description: "Multi-cluster GitOps orchestration and automated failover systems.", icon: "server" },
      { title: "Cloud Optimization", description: "Infrastructure auditing and cost reduction for cloud operations.", icon: "dollar-sign" },
      { title: "Reliability Engineering", description: "High availability SLA commitments backed by proactive monitoring.", icon: "check-circle" },
    ],
    socialLinks: {
      twitter: "https://twitter.com/stellarsys",
      github: "https://github.com/stellarsys",
      linkedin: "https://linkedin.com/company/stellarsys",
    },
    styling: {
      primaryColor: "#26A69A", // Pantone Pastel Sage / Teal
      secondaryColor: "#E0F2F1", // Soft Mint Pastel Tint
      textColor: "#1A252C",
      borderRadius: "12px",
      fontStyle: "sans",
    },
    form: {
      enabled: true,
      title: "Request Infrastructure Audit",
      description: "Schedule a cloud architecture review with a senior DevOps engineer.",
      fields: [
        { name: "name", label: "Full Name", type: "text", required: true },
        { name: "email", label: "Work Email", type: "email", required: true },
        { name: "message", label: "Infrastructure Overview & Goals", type: "textarea", required: true },
      ],
    },
  },
];

async function seed() {
  const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/multitenant_poc";
  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB for seeding...");

  await Tenant.deleteMany({});
  await Submission.deleteMany({});

  const createdTenants = await Tenant.insertMany(tenants);
  console.log(`Seeded ${createdTenants.length} tenants successfully.`);

  const acme = createdTenants.find((t) => t.slug === "customer1");
  const zenith = createdTenants.find((t) => t.slug === "customer2");

  if (acme) {
    await Submission.create([
      {
        tenantId: acme._id,
        tenantSlug: acme.slug,
        data: {
          name: "Sarah Jenkins",
          email: "sarah.j@techcorp.io",
          company: "TechCorp Global",
          message: "Inquiring about microservices migration services and platform licensing.",
        },
        status: "new",
      },
      {
        tenantId: acme._id,
        tenantSlug: acme.slug,
        data: {
          name: "David Miller",
          email: "david@innovate.co",
          company: "Innovate Co",
          message: "Requesting information regarding security compliance auditing tooling.",
        },
        status: "read",
      },
    ]);
  }

  if (zenith) {
    await Submission.create([
      {
        tenantId: zenith._id,
        tenantSlug: zenith.slug,
        data: {
          name: "Alex Rivera",
          email: "arivera@fintech.net",
          message: "Interested in integrating Zenith AI predictive models into our analytics application.",
        },
        status: "new",
      },
    ]);
  }

  console.log("Seeded sample leads successfully.");
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error("Seeding error:", error);
  process.exit(1);
});