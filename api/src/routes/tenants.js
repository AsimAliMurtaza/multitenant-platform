const express = require("express");
const Tenant = require("../models/Tenant");

const router = express.Router();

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

    return res.json(tenant);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: "Failed to load tenant",
    });
  }
});

module.exports = router;