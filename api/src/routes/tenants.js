const express = require("express");
const Tenant = require("../models/Tenant");
const Submission = require("../models/Submission");

const router = express.Router();

/**
 * GET /api/tenants/stats
 * Overview stats for admin dashboard
 */
router.get("/stats", async (req, res) => {
  try {
    const totalTenants = await Tenant.countDocuments();
    const activeTenants = await Tenant.countDocuments({ status: "active" });
    const totalSubmissions = await Submission.countDocuments();

    res.json({
      totalTenants,
      activeTenants,
      totalSubmissions,
    });
  } catch (error) {
    console.error("Fetch stats error:", error);
    res.status(500).json({ error: "Failed to fetch platform stats" });
  }
});

/**
 * GET /api/tenants/resolve?host=...
 * Resolve tenant by host (subdomain or custom domain)
 */
router.get("/resolve", async (req, res) => {
  try {
    const { host } = req.query;

    if (!host) {
      return res.status(400).json({ error: "host parameter is required" });
    }

    const cleanHost = host.split(":")[0].toLowerCase();

    // Check custom domain match
    let tenant = await Tenant.findOne({ customDomain: cleanHost }).lean();

    // If not custom domain, check subdomain on example.local
    if (!tenant && cleanHost.endsWith(".example.local")) {
      const slug = cleanHost.slice(0, -".example.local".length);
      if (slug && !slug.includes(".")) {
        tenant = await Tenant.findOne({ slug }).lean();
      }
    }

    if (!tenant) {
      return res.status(404).json({ error: "Tenant not found for host: " + host });
    }

    res.json(tenant);
  } catch (error) {
    console.error("Resolve tenant error:", error);
    res.status(500).json({ error: "Failed to resolve tenant" });
  }
});

/**
 * GET /api/tenants
 * List all tenants
 */
router.get("/", async (req, res) => {
  try {
    const tenants = await Tenant.find()
      .sort({ createdAt: -1 })
      .lean();

    // Attach submission counts
    const tenantsWithStats = await Promise.all(
      tenants.map(async (t) => {
        const submissionCount = await Submission.countDocuments({ tenantId: t._id });
        return { ...t, submissionCount };
      })
    );

    res.json(tenantsWithStats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to load tenants" });
  }
});

/**
 * GET /api/tenants/:slug
 * Get a tenant by slug
 */
router.get("/:slug", async (req, res) => {
  try {
    const tenant = await Tenant.findOne({
      slug: req.params.slug.toLowerCase(),
    }).lean();

    if (!tenant) {
      return res.status(404).json({
        error: "Tenant not found",
      });
    }

    const submissionCount = await Submission.countDocuments({ tenantId: tenant._id });
    res.json({ ...tenant, submissionCount });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Failed to load tenant",
    });
  }
});

/**
 * POST /api/tenants
 * Create tenant
 */
router.post("/", async (req, res) => {
  try {
    const {
      slug,
      name,
      customDomain,
      status,
      logoUrl,
      imageUrl,
      hero,
      navLinks,
      features,
      socialLinks,
      styling,
      form,
    } = req.body;

    if (!slug || !name) {
      return res.status(400).json({
        error: "slug and name are required",
      });
    }

    const existingTenant = await Tenant.findOne({
      slug: slug.toLowerCase(),
    });

    if (existingTenant) {
      return res.status(409).json({
        error: "Tenant with this slug already exists",
      });
    }

    if (customDomain) {
      const existingDomain = await Tenant.findOne({
        customDomain: customDomain.toLowerCase(),
      });
      if (existingDomain) {
        return res.status(409).json({
          error: "Tenant with this custom domain already exists",
        });
      }
    }

    const tenant = await Tenant.create({
      slug: slug.toLowerCase(),
      name,
      customDomain: customDomain ? customDomain.toLowerCase() : undefined,
      status: status || "active",
      logoUrl: logoUrl || "",
      imageUrl: imageUrl || "",
      hero: hero || {
        title: `Welcome to ${name}`,
        subtitle: `Delivering top-tier services and solutions tailored for your growth.`,
        ctaText: "Get in Touch",
        ctaUrl: "#contact",
      },
      navLinks: navLinks || [
        { label: "Home", href: "#" },
        { label: "Services", href: "#features" },
        { label: "Contact", href: "#contact" },
      ],
      features: features || [
        { title: "Tailored Solutions", description: "Designed specifically to suit your enterprise requirements.", icon: "zap" },
        { title: "24/7 Dedicated Support", description: "Round-the-clock technical assistance and guidance.", icon: "shield" },
        { title: "Proven Track Record", description: "Trusted by industry leaders worldwide.", icon: "star" },
      ],
      socialLinks: socialLinks || {},
      styling: styling || {},
      form: form || {
        enabled: true,
        title: `Contact ${name}`,
        description: "Send us a message and our team will get back to you shortly.",
        fields: [
          { name: "name", label: "Full Name", type: "text", required: true },
          { name: "email", label: "Email Address", type: "email", required: true },
          { name: "message", label: "Your Message", type: "textarea", required: true },
        ],
      },
    });

    res.status(201).json(tenant);
  } catch (error) {
    console.error("Create tenant error:", error);
    res.status(500).json({
      error: error.message || "Failed to create tenant",
    });
  }
});

/**
 * PUT /api/tenants/:slug
 * Update tenant
 */
router.put("/:slug", async (req, res) => {
  try {
    const { slug } = req.params;

    if (req.body.customDomain) {
      const existingDomain = await Tenant.findOne({
        customDomain: req.body.customDomain.toLowerCase(),
        slug: { $ne: slug.toLowerCase() },
      });
      if (existingDomain) {
        return res.status(409).json({
          error: "Custom domain is already in use by another tenant",
        });
      }
    }

    const tenant = await Tenant.findOneAndUpdate(
      {
        slug: slug.toLowerCase(),
      },
      {
        $set: req.body,
      },
      {
        new: true,
        runValidators: true,
      }
    ).lean();

    if (!tenant) {
      return res.status(404).json({
        error: "Tenant not found",
      });
    }

    res.json(tenant);
  } catch (error) {
    console.error("Update tenant error:", error);
    res.status(500).json({
      error: error.message || "Failed to update tenant",
    });
  }
});

/**
 * DELETE /api/tenants/:slug
 * Delete tenant and associated submissions
 */
router.delete("/:slug", async (req, res) => {
  try {
    const { slug } = req.params;
    const tenant = await Tenant.findOneAndDelete({
      slug: slug.toLowerCase(),
    });

    if (!tenant) {
      return res.status(404).json({
        error: "Tenant not found",
      });
    }

    await Submission.deleteMany({ tenantId: tenant._id });

    res.json({
      success: true,
    });
  } catch (error) {
    console.error("Delete tenant error:", error);
    res.status(500).json({
      error: "Failed to delete tenant",
    });
  }
});

module.exports = router;