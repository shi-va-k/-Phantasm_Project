import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import { Cart } from "../models/cart.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/cart -> get customer cart
router.get("/", async (req, res) => {
  const cart = await Cart.getCart(req.user.id);
  res.json({ ok: true, cart });
});

// POST /api/cart -> add item to cart
// router.post("/", async (req, res) => {
//   const { product_id, quantity } = req.body;
//   if (!product_id || !quantity) return res.status(400).json({ error: "product_id and quantity required" });

//   const cart = await Cart.addItem(req.user.id, product_id, quantity);
//   res.json({ ok: true, cart });
// });
router.post("/add", async (req, res) => {
  const { product_id, quantity } = req.body;
  if (!product_id || !quantity) return res.status(400).json({ error: "product_id and quantity required" });

  const cart = await Cart.addItem(req.user.id, product_id, quantity);
  res.json({ ok: true, cart });
});


// PUT /api/cart/:item_id -> update item quantity
router.put("/:item_id", async (req, res) => {
  const { quantity } = req.body;
  if (!quantity) return res.status(400).json({ error: "quantity required" });

  await Cart.updateItem(req.params.item_id, quantity);
  const cart = await Cart.getCart(req.user.id);
  res.json({ ok: true, cart });
});

// DELETE /api/cart/:item_id -> remove item
router.delete("/:item_id", async (req, res) => {
  await Cart.removeItem(req.params.item_id);
  const cart = await Cart.getCart(req.user.id);
  res.json({ ok: true, cart });
});

export default router;
