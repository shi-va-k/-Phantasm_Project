import pool from "../config/db.js";
import bcrypt from "bcrypt";   // correct one
import jwt from "jsonwebtoken";

export const Customer = {
  async register(name, email, password) {
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'customer')",
      [name, email, hashed]
    );
    const userId = result.insertId;

    // default address
    await pool.query(
      "INSERT INTO addresses (user_id, address, latitude, longitude) VALUES (?, ?, ?, ?)",
      [userId, "Default Address", 0.0, 0.0]
    );

    return { id: userId, name, email, role: "customer" };
  },

  async login(email, password) {
    const [rows] = await pool.query("SELECT * FROM users WHERE email=? AND role='customer'", [email]);
    if (rows.length === 0) throw new Error("Customer not found");

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) throw new Error("Invalid password");

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    return { token };
  },

  async getProfile(id) {
    const [rows] = await pool.query(
      "SELECT u.id, u.name, u.email, a.address, a.latitude, a.longitude FROM users u LEFT JOIN addresses a ON u.id = a.user_id WHERE u.id=?",
      [id]
    );
    return rows[0];
  },

  async updateAddress(id, address, latitude, longitude) {
    await pool.query(
      "UPDATE addresses SET address=?, latitude=?, longitude=? WHERE user_id=?",
      [address, latitude, longitude, id]
    );
    return { message: "Address updated" };
  },
};
