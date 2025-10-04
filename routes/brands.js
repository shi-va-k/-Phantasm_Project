import express from "express";
import { Brand } from "../models/brand.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Admin only
const adminAuth = (req, res, next) => {
  authMiddleware(req, res, () => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    next();
  });
};

// Create brand
router.post("/", adminAuth, async (req, res) => {
  try {
    const { name } = req.body;
    const brand = await Brand.create({ name, created_by: req.user.id });
    res.json({ ok: true, brand });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all brands
router.get("/", async (req, res) => {
  try {
    const brands = await Brand.getAll();
    res.json({ ok: true, brands });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get brand by ID
router.get("/:id", async (req, res) => {
  try {
    const brand = await Brand.getById(req.params.id);
    if (!brand) return res.status(404).json({ error: "Brand not found" });
    res.json({ ok: true, brand });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
