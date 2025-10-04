// import pool from "../config/db.js";

// export const Category = {
//   create: async ({ name, created_by }) => {
//     const [result] = await pool.query(
//       "INSERT INTO categories (name, created_by) VALUES (?, ?)",
//       [name, created_by]
//     );
//     return { id: result.insertId, name, created_by };
//   },

//   getAll: async () => {
//     const [rows] = await pool.query("SELECT * FROM categories ORDER BY id DESC");
//     return rows;
//   },

//   getById: async (id) => {
//     const [rows] = await pool.query("SELECT * FROM categories WHERE id = ?", [id]);
//     return rows[0];
//   },
// };

import pool from "../config/db.js";

export const Category = {
  // Create category
  create: async ({ name, created_by }) => {
    const [result] = await pool.query(
      "INSERT INTO categories (name, created_by) VALUES (?, ?)",
      [name, created_by]
    );
    return { id: result.insertId, name, created_by };
  },

  // Get all categories
  getAll: async () => {
    const [rows] = await pool.query(
      "SELECT * FROM categories ORDER BY id DESC"
    );
    return rows;
  },

  // Get category by ID
  getById: async (id) => {
    const [rows] = await pool.query(
      "SELECT * FROM categories WHERE id = ?",
      [id]
    );
    return rows[0];
  },

  // Assign category to a store (many-to-many)
  assignToStore: async (category_id, store_id) => {
    await pool.query(
      "INSERT IGNORE INTO store_categories (store_id, category_id) VALUES (?, ?)",
      [store_id, category_id]
    );
    return { store_id, category_id };
  },

  // Get categories by store
  getAllByStore: async (store_id) => {
    const [rows] = await pool.query(
      `SELECT c.* FROM categories c
       JOIN store_categories sc ON c.id = sc.category_id
       WHERE sc.store_id = ?`,
      [store_id]
    );
    return rows;
  }
};
