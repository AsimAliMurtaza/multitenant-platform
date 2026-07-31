const express = require("express");
const Tenant = require("../models/Tenant");

const router = express.Router();

/**
 * GET /api/tenants
 * List all tenants
 */
router.get("/", async (req, res) => {
  try {
    const tenants = await Tenant.find()
      .sort({ createdAt: -1 })
      .lean();

    res.json(tenants);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to load tenants",
    });
  }
});

/**
 * GET /api/tenants/:slug
 * Get a tenant by slug
 */
router.get("/:slug", async (req, res) => {
  try {
    const tenant = await Tenant.findOne({
      slug: req.params.slug,
    }).lean();

    if (!tenant) {
      return res.status(404).json({
        error: "Tenant not found",
      });
    }

    res.json(tenant);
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
      logoUrl,
      imageUrl,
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
        error: "Tenant already exists",
      });
    }

    const tenant = await Tenant.create({
      slug: slug.toLowerCase(),
      name,
      logoUrl,
      imageUrl,
      styling,
      form,
    });

    res.status(201).json(tenant);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to create tenant",
    });
  }
});

/**
 * PUT /api/tenants/:slug
 * Update tenant
 */
router.put("/:slug", async (req, res) => {
  try {
    const tenant = await Tenant.findOneAndUpdate(
      {
        slug: req.params.slug,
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
    console.error(error);

    res.status(500).json({
      error: "Failed to update tenant",
    });
  }
});

/**
 * DELETE /api/tenants/:slug
 * Delete tenant
 */
router.delete("/:slug", async (req, res) => {
  try {
    const tenant = await Tenant.findOneAndDelete({
      slug: req.params.slug,
    });

    if (!tenant) {
      return res.status(404).json({
        error: "Tenant not found",
      });
    }

    res.json({
      success: true,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Failed to delete tenant",
    });
  }
});

module.exports = router;