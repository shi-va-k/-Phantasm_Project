
// import pool from "../config/db.js";

// export const Product = {
//   async create({ name, sku, description, price, status = "active", brand_id, category_ids = [] }) {
//     // Check if brand exists
//     const [brand] = await pool.query("SELECT id FROM brands WHERE id=?", [brand_id]);
//     if (!brand.length) throw new Error("Brand not found");

//     // Check if categories exist
//     if (category_ids.length > 0) {
//       const [categories] = await pool.query(
//         `SELECT id FROM categories WHERE id IN (${category_ids.map(() => "?").join(",")})`,
//         category_ids
//       );
//       if (categories.length !== category_ids.length) throw new Error("One or more categories not found");
//     }

//     // Insert product
//     const [result] = await pool.query(
//       "INSERT INTO products (name, sku, description, price, status, brand_id) VALUES (?, ?, ?, ?, ?, ?)",
//       [name, sku, description, price, status, brand_id]
//     );
//     const productId = result.insertId;

//     // Insert product-category links
//     if (category_ids.length > 0) {
//       const values = category_ids.map((cat_id) => [productId, cat_id]);
//       await pool.query("INSERT INTO product_categories (product_id, category_id) VALUES ?", [values]);
//     }

//     return { id: productId, name, sku, description, price, status, brand_id, category_ids };
//   },

//   async getAll() {
//     const [rows] = await pool.query(`
//       SELECT p.*, b.name as brand_name,
//         GROUP_CONCAT(c.name) as categories
//       FROM products p
//       LEFT JOIN brands b ON p.brand_id = b.id
//       LEFT JOIN product_categories pc ON p.id = pc.product_id
//       LEFT JOIN categories c ON pc.category_id = c.id
//       GROUP BY p.id
//     `);
//     return rows;
//   },

//   async getById(id) {
//     const [rows] = await pool.query(`
//       SELECT p.*, b.name as brand_name,
//         GROUP_CONCAT(c.name) as categories
//       FROM products p
//       LEFT JOIN brands b ON p.brand_id = b.id
//       LEFT JOIN product_categories pc ON p.id = pc.product_id
//       LEFT JOIN categories c ON pc.category_id = c.id
//       WHERE p.id=?
//       GROUP BY p.id
//     `, [id]);
//     return rows[0];
//   },

//   // Get public products (Step 12)
// async getPublic({ search = "", category_id = null }) {
//   let query = `
//     SELECT p.*, b.name as brand_name,
//       GROUP_CONCAT(c.name) as categories
//     FROM products p
//     LEFT JOIN brands b ON p.brand_id = b.id
//     LEFT JOIN product_categories pc ON p.id = pc.product_id
//     LEFT JOIN categories c ON pc.category_id = c.id
//     WHERE p.status = 'active'
//   `;
//   const params = [];

//   if (search) {
//     query += " AND p.name LIKE ?";
//     params.push(`%${search}%`);
//   }

//   if (category_id) {
//     query += " AND p.id IN (SELECT product_id FROM product_categories WHERE category_id = ?)";
//     params.push(category_id);
//   }

//   query += " GROUP BY p.id ORDER BY p.id DESC";

//   const [rows] = await pool.query(query, params);
//   return rows;
// }

// };
import pool from "../config/db.js";

export const Product = {
  // 1️⃣ Create product with brand & categories
  async create({ name, sku, description, price, status = "active", brand_id, category_ids = [] }) {
    // Check if brand exists
    const [brand] = await pool.query("SELECT id FROM brands WHERE id=?", [brand_id]);
    if (!brand.length) throw new Error("Brand not found");

    // Check if categories exist
    if (category_ids.length > 0) {
      const [categories] = await pool.query(
        `SELECT id FROM categories WHERE id IN (${category_ids.map(() => "?").join(",")})`,
        category_ids
      );
      if (categories.length !== category_ids.length) throw new Error("One or more categories not found");
    }

    // Insert product
    const [result] = await pool.query(
      "INSERT INTO products (name, sku, description, price, status, brand_id) VALUES (?, ?, ?, ?, ?, ?)",
      [name, sku, description, price, status, brand_id]
    );
    const productId = result.insertId;

    // Insert product-category links
    if (category_ids.length > 0) {
      const values = category_ids.map((cat_id) => [productId, cat_id]);
      await pool.query("INSERT INTO product_categories (product_id, category_id) VALUES ?", [values]);
    }

    return { id: productId, name, sku, description, price, status, brand_id, category_ids };
  },

  // 2️⃣ Get all products with brand & categories
  async getAll() {
    const [rows] = await pool.query(`
      SELECT p.*, b.name as brand_name,
        GROUP_CONCAT(c.name) as categories
      FROM products p
      LEFT JOIN brands b ON p.brand_id = b.id
      LEFT JOIN product_categories pc ON p.id = pc.product_id
      LEFT JOIN categories c ON pc.category_id = c.id
      GROUP BY p.id
    `);
    return rows;
  },

  // 3️⃣ Get product by ID
  async getById(id) {
    const [rows] = await pool.query(`
      SELECT p.*, b.name as brand_name,
        GROUP_CONCAT(c.name) as categories
      FROM products p
      LEFT JOIN brands b ON p.brand_id = b.id
      LEFT JOIN product_categories pc ON p.id = pc.product_id
      LEFT JOIN categories c ON pc.category_id = c.id
      WHERE p.id=?
      GROUP BY p.id
    `, [id]);
    return rows[0];
  },

  // 4️⃣ Public products (Step 12)
  async getPublic({ search = "", category_id = null }) {
    let query = `
      SELECT p.*, b.name as brand_name,
        GROUP_CONCAT(c.name) as categories
      FROM products p
      LEFT JOIN brands b ON p.brand_id = b.id
      LEFT JOIN product_categories pc ON p.id = pc.product_id
      LEFT JOIN categories c ON pc.category_id = c.id
      WHERE p.status = 'active'
    `;
    const params = [];

    if (search) {
      query += " AND p.name LIKE ?";
      params.push(`%${search}%`);
    }

    if (category_id) {
      query += " AND p.id IN (SELECT product_id FROM product_categories WHERE category_id = ?)";
      params.push(category_id);
    }

    query += " GROUP BY p.id ORDER BY p.id DESC";

    const [rows] = await pool.query(query, params);
    return rows;
  },

  // 5️⃣ Get products by category with pagination (Step 13)
  async getByCategory(category_id, page = 1, limit = 10) {
    page = parseInt(page);
    limit = parseInt(limit);
    const offset = (page - 1) * limit;

    // Total products count
    const [countRows] = await pool.query(
      `SELECT COUNT(*) as total
       FROM product_categories pc
       JOIN products p ON p.id = pc.product_id
       WHERE pc.category_id = ? AND p.status='active'`,
      [category_id]
    );
    const total = countRows[0].total;
    const totalPages = Math.ceil(total / limit);

    // Get paginated products
    const [rows] = await pool.query(
      `SELECT p.*, b.name as brand_name, GROUP_CONCAT(c.name) as categories
       FROM products p
       LEFT JOIN brands b ON p.brand_id = b.id
       LEFT JOIN product_categories pc ON p.id = pc.product_id
       LEFT JOIN categories c ON pc.category_id = c.id
       WHERE p.id IN (
         SELECT product_id FROM product_categories WHERE category_id = ?
       ) AND p.status='active'
       GROUP BY p.id
       LIMIT ? OFFSET ?`,
      [category_id, limit, offset]
    );

    return { total, totalPages, currentPage: page, products: rows };
  }
};
