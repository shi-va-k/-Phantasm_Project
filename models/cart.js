import pool from "../config/db.js";
import { Product } from "./product.js";

export const Cart = {
  // Get or create cart for customer
  async getCartByCustomer(customer_id) {
    const [rows] = await pool.query("SELECT * FROM carts WHERE customer_id=?", [customer_id]);
    if (rows.length) return rows[0];

    // create cart if not exists
    const [result] = await pool.query("INSERT INTO carts (customer_id) VALUES (?)", [customer_id]);
    return { id: result.insertId, customer_id };
  },

  // Add item to cart
  async addItem(customer_id, product_id, quantity = 1) {
    const cart = await this.getCartByCustomer(customer_id);

    // Check product exists
    const product = await Product.getById(product_id);
    if (!product) throw new Error("Product not found");

    // Insert or update quantity
    await pool.query(
      `INSERT INTO cart_items (cart_id, product_id, quantity, price_snapshot)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
      [cart.id, product_id, quantity, product.price]
    );

    return this.getCart(customer_id);
  },

  // Update cart item quantity
  async updateItem(item_id, quantity) {
    await pool.query("UPDATE cart_items SET quantity=? WHERE id=?", [quantity, item_id]);
  },

  // Remove item from cart
  async removeItem(item_id) {
    await pool.query("DELETE FROM cart_items WHERE id=?", [item_id]);
  },

  // Get cart with items
  async getCart(customer_id) {
    const cart = await this.getCartByCustomer(customer_id);
    const [items] = await pool.query(`
      SELECT ci.id, ci.product_id, ci.quantity, ci.price_snapshot, p.name, p.sku
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.cart_id = ?
    `, [cart.id]);
    return { cart_id: cart.id, customer_id, items };
  }
};
