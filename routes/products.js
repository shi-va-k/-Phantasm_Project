import express from "express";
import { Product } from "../models/product.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Middleware: Admin only
const adminAuth = (req, res, next) => {
  authMiddleware(req, res, () => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    next();
  });
};

// Create Product with brand and categories
router.post("/", adminAuth, async (req, res) => {
  try {
    const { name, sku, description, price, status, brand_id, category_ids } = req.body;

    // Validation
    if (!name || !sku || !price || !brand_id || !Array.isArray(category_ids) || category_ids.length === 0) {
      return res.status(400).json({ error: "Name, SKU, price, brand_id and category_ids are required" });
    }

    const product = await Product.create({ name, sku, description, price, status, brand_id, category_ids });
    res.json({ ok: true, product });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all products
router.get("/", async (req, res) => {
  try {
    const products = await Product.getAll();
    res.json({ ok: true, products });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Public products with brand & categories, optional search/filter
router.get("/public", async (req, res) => {
  try {
    const { search, category_id } = req.query;
    const products = await Product.getPublic({ search, category_id });
    res.json({ ok: true, products });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get products by category with pagination
router.get("/category/:category_id", async (req, res) => {
  try {
    const { category_id } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const result = await Product.getByCategory(category_id, page, limit);
    res.json({ ok: true, ...result });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// Get product by ID
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.getById(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json({ ok: true, product });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;



// import express from "express";
// import { Product } from "../models/product.js";
// import { authMiddleware } from "../middleware/auth.js";

// const router = express.Router();

// // Create Product
// router.post("/", authMiddleware, async (req, res) => {
//   try {
//     const product = await Product.create(req.body);
//     res.json({ ok: true, product });
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// });

// // Get all products
// router.get("/", async (req, res) => {
//   try {
//     const products = await Product.getAll();
//     res.json({ ok: true, products });
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// });

// // Get product by ID
// router.get("/:id", async (req, res) => {
//   try {
//     const product = await Product.getById(req.params.id);
//     if (!product) return res.status(404).json({ error: "Product not found" });
//     res.json({ ok: true, product });
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// });

// export default router;
