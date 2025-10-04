import express from "express";
import { ProductStore } from "../models/productStore.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Assign product to multiple stores (admin)
router.post("/", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });

    const { product_id, store_ids } = req.body;
    const result = await ProductStore.assignProductToStores(product_id, store_ids);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all products of a store
router.get("/store/:id", async (req, res) => {
  try {
    const products = await ProductStore.getProductsByStore(req.params.id);
    res.json(products);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
