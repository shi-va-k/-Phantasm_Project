// import express from "express";
// import { Category } from "../models/category.js";
// import { authMiddleware } from "../middleware/auth.js";

// const router = express.Router();

// // Admin only middleware
// const adminAuth = (req, res, next) => {
//   authMiddleware(req, res, () => {
//     if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
//     next();
//   });
// };

// // Create category
// router.post("/", adminAuth, async (req, res) => {
//   try {
//     const { name } = req.body;
//     if (!name) return res.status(400).json({ error: "Name is required" });

//     const category = await Category.create({ name, created_by: req.user.id });
//     res.json({ ok: true, category });
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// });

// // Get all categories
// router.get("/", async (req, res) => {
//   try {
//     const categories = await Category.getAll();
//     res.json({ ok: true, categories });
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// });

// // Get category by ID
// router.get("/:id", async (req, res) => {
//   try {
//     const category = await Category.getById(req.params.id);
//     if (!category) return res.status(404).json({ error: "Category not found" });
//     res.json({ ok: true, category });
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// });

// export default router;

import express from "express";
import { Category } from "../models/category.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Admin only middleware
const adminAuth = (req, res, next) => {
  authMiddleware(req, res, () => {
    if (req.user.role !== "admin") return res.status(403).json({ error: "Forbidden" });
    next();
  });
};

// Create category
router.post("/", adminAuth, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "Name is required" });

    const category = await Category.create({ name, created_by: req.user.id });
    res.json({ ok: true, category });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all categories
router.get("/", async (req, res) => {
  try {
    const categories = await Category.getAll();
    res.json({ ok: true, categories });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get category by ID
router.get("/:id", async (req, res) => {
  try {
    const category = await Category.getById(req.params.id);
    if (!category) return res.status(404).json({ error: "Category not found" });
    res.json({ ok: true, category });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Assign category to store
router.post("/assign", adminAuth, async (req, res) => {
  try {
    const { category_id, store_id } = req.body;
    if (!category_id || !store_id)
      return res.status(400).json({ error: "category_id and store_id are required" });

    const result = await Category.assignToStore(category_id, store_id);
    res.json({ ok: true, result });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get categories by store
router.get("/store/:store_id", async (req, res) => {
  try {
    const categories = await Category.getAllByStore(req.params.store_id);
    res.json({ ok: true, categories });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
