const express = require("express");
const Tenant = require("../models/Tenant");
const Submission = require("../models/Submission");

const router = express.Router();

/**
 * POST /api/tenants/:slug/submissions
 * Submit lead/form data for a tenant
 */
router.post("/tenants/:slug/submissions", async (req, res) => {
  try {
    const { slug } = req.params;
    const formData = req.body;

    const tenant = await Tenant.findOne({ slug: slug.toLowerCase() });
    if (!tenant) {
      return res.status(404).json({ error: "Tenant not found" });
    }

    if (tenant.status !== "active") {
      return res.status(403).json({ error: "Tenant site is currently not accepting submissions" });
    }

    if (!formData || typeof formData !== "object" || Object.keys(formData).length === 0) {
      return res.status(400).json({ error: "Form submission data is required" });
    }

    const submission = await Submission.create({
      tenantId: tenant._id,
      tenantSlug: tenant.slug,
      data: formData,
      status: "new",
    });

    res.status(201).json({
      success: true,
      message: "Submission received successfully",
      submission,
    });
  } catch (error) {
    console.error("Submission creation error:", error);
    res.status(500).json({ error: "Failed to process form submission" });
  }
});

/**
 * GET /api/tenants/:slug/submissions
 * List all submissions for a specific tenant
 */
router.get("/tenants/:slug/submissions", async (req, res) => {
  try {
    const { slug } = req.params;
    const tenant = await Tenant.findOne({ slug: slug.toLowerCase() });

    if (!tenant) {
      return res.status(404).json({ error: "Tenant not found" });
    }

    const submissions = await Submission.find({ tenantId: tenant._id })
      .sort({ createdAt: -1 })
      .lean();

    res.json(submissions);
  } catch (error) {
    console.error("Fetch submissions error:", error);
    res.status(500).json({ error: "Failed to fetch tenant submissions" });
  }
});

/**
 * PATCH /api/submissions/:id/status
 * Update submission status (read, archived, new)
 */
router.patch("/submissions/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["new", "read", "archived"].includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    const submission = await Submission.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).lean();

    if (!submission) {
      return res.status(404).json({ error: "Submission not found" });
    }

    res.json(submission);
  } catch (error) {
    console.error("Update submission status error:", error);
    res.status(500).json({ error: "Failed to update submission" });
  }
});

/**
 * DELETE /api/submissions/:id
 * Delete a submission
 */
router.delete("/submissions/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const submission = await Submission.findByIdAndDelete(id);

    if (!submission) {
      return res.status(404).json({ error: "Submission not found" });
    }

    res.json({ success: true });
  } catch (error) {
    console.error("Delete submission error:", error);
    res.status(500).json({ error: "Failed to delete submission" });
  }
});

module.exports = router;
