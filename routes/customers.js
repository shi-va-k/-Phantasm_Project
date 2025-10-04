import express from "express";
import { Customer } from "../models/customer.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const customer = await Customer.register(name, email, password);
    res.json(customer);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const token = await Customer.login(email, password);
    res.json(token);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Profile
router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const profile = await Customer.getProfile(req.user.id);
    res.json(profile);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update Address
router.put("/address", authMiddleware, async (req, res) => {
  try {
    const { address, latitude, longitude } = req.body;
    const result = await Customer.updateAddress(req.user.id, address, latitude, longitude);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
