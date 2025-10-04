import pool from "../config/db.js";

export const Brand = {
  create: async ({ name, created_by }) => {
    // Check if brand exists
    const [existing] = await pool.query("SELECT * FROM brands WHERE name = ?", [name]);
    if (existing.length > 0) throw new Error("Brand already exists");

    const [result] = await pool.query(
      "INSERT INTO brands (name, created_by) VALUES (?, ?)",
      [name, created_by]
    );

    return { id: result.insertId, name, created_by };
  },

  getAll: async () => {
    const [rows] = await pool.query("SELECT * FROM brands ORDER BY id DESC");
    return rows;
  },

  getById: async (id) => {
    const [rows] = await pool.query("SELECT * FROM brands WHERE id = ?", [id]);
    return rows[0];
  },
};
