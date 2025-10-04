import pool from "../config/db.js";

export const Store = {
  create: async ({ name, code, contact, address, latitude, longitude }) => {
    const [result] = await pool.query(
      "INSERT INTO stores (name, code, contact, address, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?)",
      [name, code, contact, address, latitude, longitude]
    );
    return { id: result.insertId, name, code, contact, address, latitude, longitude };
  },

  getAll: async () => {
    const [rows] = await pool.query("SELECT * FROM stores");
    return rows;
  },

  getById: async (id) => {
    const [rows] = await pool.query("SELECT * FROM stores WHERE id = ?", [id]);
    return rows[0];
  },

  getNearby: async (latitude, longitude, radiusKm = 5) => {
    const [rows] = await pool.query(
      `SELECT *, (
        6371 * acos(
          cos(radians(?)) * cos(radians(latitude)) *
          cos(radians(longitude) - radians(?)) +
          sin(radians(?)) * sin(radians(latitude))
        )
      ) AS distance_km
      FROM stores
      HAVING distance_km <= ?
      ORDER BY distance_km ASC`,
      [latitude, longitude, latitude, radiusKm]
    );
    return rows;
  }
};
