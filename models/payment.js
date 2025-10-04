// models/payment.js
import stripePackage from "stripe";
import pool from "../config/db.js";

const stripe = stripePackage(process.env.STRIPE_SECRET_KEY);

export const Payment = {
  // Create a payment intent for an order
  async createPayment(order_id, amount) {
    const paymentIntent = await stripe.paymentIntents.create({
      amount,           // amount in smallest unit (paise for INR)
      currency: "INR",
      metadata: { order_id },
    });

    // Save Stripe payment ID in order table (status = PENDING)
    // await pool.query(
    //   "UPDATE orders SET status=?, stripe_payment_id=? WHERE id=?",
    //   ["PENDING", paymentIntent.id, order_id]
    // );
    await pool.query(
  "UPDATE orders SET status=?, stripe_payment_id=? WHERE id=?",
  ["PAYMENT_PENDING", paymentIntent.id, order_id]
);


    return paymentIntent;
  },

  // Update order after payment succeeds
  async confirmPayment(stripe_payment_id) {
    // Fetch payment intent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(stripe_payment_id);
    const order_id = paymentIntent.metadata.order_id;

    const status = paymentIntent.status === "succeeded" ? "PAID" : "FAILED";

    await pool.query(
      "UPDATE orders SET status=? WHERE id=?",
      [status, order_id]
    );

    return { order_id, status };
  }
};
