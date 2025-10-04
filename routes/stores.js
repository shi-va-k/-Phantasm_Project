import express from "express";
import { Store } from "../models/store.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Create Store (admin only)
router.post("/", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });

    const { name, code, contact, address, latitude, longitude } = req.body;
    const store = await Store.create({ name, code, contact, address, latitude, longitude });
    res.json({ ok: true, store });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get All Stores
router.get("/", async (req, res) => {
  try {
    const stores = await Store.getAll();
    res.json(stores);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get Store by ID
router.get("/:id", async (req, res) => {
  try {
    const store = await Store.getById(req.params.id);
    if (!store) return res.status(404).json({ error: "Store not found" });
    res.json(store);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get Nearby Stores (customer)
router.post("/nearby", async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    const stores = await Store.getNearby(latitude, longitude);
    res.json(stores);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
