import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import { Order } from "../models/order.js";

const router = express.Router();

// Create order from cart
router.post("/", authMiddleware, async (req, res) => {
  const order = await Order.createOrder(req.user.id);
  res.json({ ok: true, order });
});

// Get all orders for customer
router.get("/", authMiddleware, async (req, res) => {
  const orders = await Order.getOrders(req.user.id);
  res.json({ ok: true, orders });
});

export default router;
