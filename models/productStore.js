import pool from "../config/db.js";

export const ProductStore = {
  assignProductToStores: async (product_id, store_ids = []) => {
    const promises = store_ids.map(store_id =>
      pool.query("INSERT INTO product_stores (product_id, store_id) VALUES (?, ?)", [product_id, store_id])
    );
    await Promise.all(promises);
    return { ok: true, message: "Product assigned to stores" };
  },

  getProductsByStore: async (store_id) => {
    const [rows] = await pool.query(
      `SELECT p.* FROM products p 
       JOIN product_stores ps ON p.id = ps.product_id
       WHERE ps.store_id = ?`, [store_id]
    );
    return rows;
  }
};
