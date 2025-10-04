// import express from "express";
// import { authMiddleware } from "../middleware/auth.js";
// import { Order } from "../models/order.js";
// import { razorpay } from "../config/razorpay.js";
// import crypto from "crypto";

// const router = express.Router();

// // Create Razorpay Order
// router.post("/create/:order_id", authMiddleware, async (req, res) => {
//   const order_id = req.params.order_id;

//   // Fetch order details
//   const [orderRows] = await pool.query("SELECT * FROM orders WHERE id=? AND customer_id=?", [order_id, req.user.id]);
//   if (!orderRows.length) return res.status(404).json({ error: "Order not found" });

//   const order = orderRows[0];

//   const options = {
//     amount: Math.round(order.total * 100), // in paise
//     currency: "INR",
//     receipt: `order_rcptid_${order.id}`,
//   };

//   const razorpayOrder = await razorpay.orders.create(options);
//   res.json({ ok: true, razorpayOrder });
// });

// // Razorpay Webhook
// router.post("/webhook", express.raw({ type: "application/json" }), async (req, res) => {
//   const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
//   const shasum = crypto.createHmac("sha256", secret).update(req.body).digest("hex");

//   const signature = req.headers["x-razorpay-signature"];
//   if (shasum !== signature) return res.status(400).json({ error: "Invalid signature" });

//   const event = JSON.parse(req.body.toString());
//   if (event.event === "payment.captured") {
//     const order_id = event.payload.payment.entity.notes.order_id;
//     await Order.updatePaymentStatus(order_id, "PAID", event.payload.payment.entity.id);
//   } else if (event.event === "payment.failed") {
//     const order_id = event.payload.payment.entity.notes.order_id;
//     await Order.updatePaymentStatus(order_id, "FAILED", event.payload.payment.entity.id);
//   }

//   res.json({ ok: true });
// });

// export default router;
// routes/payment.js
import express from "express";
import { authMiddleware } from "../middleware/auth.js";
import { Payment } from "../models/payment.js";
import bodyParser from "body-parser";
import pool from "../config/db.js";


const router = express.Router();

// All routes need authentication
router.use(authMiddleware);

// POST /api/payments -> create payment intent
router.post("/", async (req, res) => {
  const { order_id } = req.body;
  if (!order_id) return res.status(400).json({ error: "order_id required" });

  // Get order total from DB
  const [rows] = await pool.query("SELECT total FROM orders WHERE id=?", [order_id]);
  if (!rows.length) return res.status(404).json({ error: "Order not found" });

  const amount = rows[0].total * 100; // convert to paise
  const paymentIntent = await Payment.createPayment(order_id, amount);

  res.json({
    clientSecret: paymentIntent.client_secret,
    paymentIntentId: paymentIntent.id
  });
});

// POST /api/payments/webhook -> Stripe webhook
router.post("/webhook", bodyParser.raw({ type: "application/json" }), async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    event = stripePackage(process.env.STRIPE_SECRET_KEY).webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.log("Webhook signature error:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  switch (event.type) {
    case "payment_intent.succeeded":
      const paymentIntent = event.data.object;
      await Payment.confirmPayment(paymentIntent.id);
      console.log("✅ Payment succeeded:", paymentIntent.metadata.order_id);
      break;
    case "payment_intent.payment_failed":
      const failedIntent = event.data.object;
      await Payment.confirmPayment(failedIntent.id);
      console.log("❌ Payment failed:", failedIntent.metadata.order_id);
      break;
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({ received: true });
});

export default router;
