import db from "../config/db.js";
import bcrypt from "bcrypt";

const User = {
  create: async ({ name, email, password, role = "admin" }) => {
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, hashedPassword, role]
    );
    return { id: result.insertId, name, email, role };
  },

  findByEmail: async (email) => {
    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [
      email,
    ]);
    return rows[0];
  },

  getAll: async (limit = 10, offset = 0) => {
    const [rows] = await db.query(
      "SELECT id, name, email, role FROM users LIMIT ? OFFSET ?",
      [limit, offset]
    );
    return rows;
  },
};

export default User;
