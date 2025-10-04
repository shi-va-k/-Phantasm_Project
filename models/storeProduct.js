// models/storeProduct.js
import pool from "../config/db.js";

export const StoreProduct = {
  addProductToStore: async (storeId, productId) => {
    const [result] = await pool.query(
      "INSERT INTO store_products (store_id, product_id) VALUES (?, ?)",
      [storeId, productId]
    );
    return { id: result.insertId, store_id: storeId, product_id: productId };
  },

  getProductsByStore: async (storeId) => {
    const [rows] = await pool.query(
      `SELECT p.*
       FROM products p
       JOIN store_products sp ON sp.product_id = p.id
       WHERE sp.store_id = ?`,
      [storeId]
    );
    return rows;
  },

  getStoresByProduct: async (productId) => {
    const [rows] = await pool.query(
      `SELECT s.*
       FROM stores s
       JOIN store_products sp ON sp.store_id = s.id
       WHERE sp.product_id = ?`,
      [productId]
    );
    return rows;
  }
};

export default StoreProduct;
