// routes/storeProducts.js
import express from "express";
import { StoreProduct } from "../models/storeProduct.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Admin-only helper
const adminOnly = (req, res, next) => {
  authMiddleware(req, res, () => {
    if (!req.user || req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    next();
  });
};

// Link product to store
router.post("/", adminOnly, async (req, res) => {
  try {
    const { storeId, productId } = req.body;
    if (!storeId || !productId) {
      return res.status(400).json({ error: "storeId and productId required" });
    }
    const link = await StoreProduct.addProductToStore(storeId, productId);
    res.json({ ok: true, link });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ error: "Product already linked to store" });
    }
    res.status(400).json({ error: err.message });
  }
});

// Get all products for a store
router.get("/store/:storeId", async (req, res) => {
  try {
    const products = await StoreProduct.getProductsByStore(req.params.storeId);
    res.json({ ok: true, products });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all stores for a product
router.get("/product/:productId", async (req, res) => {
  try {
    const stores = await StoreProduct.getStoresByProduct(req.params.productId);
    res.json({ ok: true, stores });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
