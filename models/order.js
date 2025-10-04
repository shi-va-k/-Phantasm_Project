// import pool from "../config/db.js";
// import { Cart } from "./cart.js";

// export const Order = {
//   async createOrder(customer_id) {
//     // Get cart items
//     // const { cart, items } = await Cart.getCartItems(customer_id);
//     const { cart_id, customer_id: c_id, items } = await Cart.getCart(customer_id);

//     if (!items.length) throw new Error("Cart is empty");

//     // Calculate total
//     const total = items.reduce((sum, item) => sum + item.price_snapshot * item.quantity, 0);

//     // Insert order
//     const [result] = await pool.query(
//       "INSERT INTO orders (customer_id, total) VALUES (?, ?)",
//       [customer_id, total]
//     );
//     const order_id = result.insertId;

//     // Insert order items
//     const values = items.map(item => [order_id, item.product_id, item.quantity, item.price_snapshot]);
//     await pool.query(
//       "INSERT INTO order_items (order_id, product_id, quantity, price_snapshot) VALUES ?",
//       [values]
//     );

//     // Clear cart
//     await pool.query("DELETE FROM cart_items WHERE cart_id=?", [cart_id]);

//     return { order_id, customer_id, total, status: 'CREATED', items };
//   },

//   async getOrders(customer_id) {
//     const [orders] = await pool.query("SELECT * FROM orders WHERE customer_id=? ORDER BY created_at DESC", [customer_id]);
//     for (let order of orders) {
//       const [items] = await pool.query(`
//         SELECT oi.*, p.name
//         FROM order_items oi
//         JOIN products p ON oi.product_id = p.id
//         WHERE oi.order_id=?
//       `, [order.id]);
//       order.items = items;
//     }
//     return orders;
//   }
// };

import pool from "../config/db.js";
import { Cart } from "./cart.js"; 
export const Order = {
  async createOrder(customer_id) {
    const { cart_id, customer_id: c_id, items } = await Cart.getCart(customer_id);
    if (!items.length) throw new Error("Cart is empty");

    const total = items.reduce((sum, item) => sum + item.price_snapshot * item.quantity, 0);

    const [result] = await pool.query(
      "INSERT INTO orders (customer_id, total, status) VALUES (?, ?, ?)",
      [customer_id, total, 'CREATED']
    );

    const order_id = result.insertId;

    const values = items.map(item => [order_id, item.product_id, item.quantity, item.price_snapshot]);
    await pool.query(
      "INSERT INTO order_items (order_id, product_id, quantity, price_snapshot) VALUES ?",
      [values]
    );

    await pool.query("DELETE FROM cart_items WHERE cart_id=?", [cart_id]);

    return { order_id, customer_id, total, status: 'CREATED', items };
  },

  async getOrders(customer_id) {
    const [orders] = await pool.query("SELECT * FROM orders WHERE customer_id=? ORDER BY created_at DESC", [customer_id]);
    for (let order of orders) {
      const [items] = await pool.query(`
        SELECT oi.*, p.name
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id=?
      `, [order.id]);
      order.items = items;
    }
    return orders;
  },

  // async updatePaymentStatus(order_id, status, razorpay_payment_id = null) {
  //   await pool.query(
  //     "UPDATE orders SET status=?, razorpay_payment_id=? WHERE id=?",
  //     [status, razorpay_payment_id, order_id]
  //   );
  // }
};
