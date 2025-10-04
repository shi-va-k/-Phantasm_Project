import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import "express-async-errors";

import db from "./config/db.js";
import customerRoutes from "./routes/customers.js";
import userRoutes from "./routes/users.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Test DB connection
app.get("/api/db-test", async (req, res) => {
  const [rows] = await db.query("SELECT COUNT(*) as count FROM users");
  res.json({ ok: true, result: rows[0].count });
});

// Routes
app.use("/api/users", userRoutes);
app.use("/api/customers", customerRoutes);

import productRoutes from "./routes/products.js";

// Existing routes
app.use("/api/products", productRoutes);

import storeRoutes from "./routes/stores.js";
import productStoreRoutes from "./routes/productStores.js";

// Existing routes
app.use("/api/users", userRoutes);
app.use("/api/customers", customerRoutes);

// New routes
app.use("/api/stores", storeRoutes);
app.use("/api/product-stores", productStoreRoutes);

// import productRoutes from "./routes/products.js";

// ...after userRoutes and customerRoutes
app.use("/api/products", productRoutes);

import storeProductRoutes from "./routes/storeProducts.js";

app.use("/api/store-products", storeProductRoutes);

import brandRoutes from "./routes/brands.js";
app.use("/api/brands", brandRoutes);

import categoryRoutes from "./routes/categories.js";

app.use("/api/categories", categoryRoutes);

import cartRoutes from "./routes/cart.js";
app.use("/api/cart", cartRoutes);

import orderRoutes from "./routes/order.js";
app.use("/api/orders", orderRoutes);

import paymentRoutes from "./routes/payments.js";
app.use("/api/payments", paymentRoutes);


// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message || "Something went wrong" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
