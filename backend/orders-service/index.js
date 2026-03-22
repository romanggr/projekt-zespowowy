const express = require("express");
const { Pool } = require("pg");
const axios = require("axios");

const app = express();
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST || "orders-db",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
  database: process.env.DB_NAME || "ordersdb",
  port: 5432,
});

const USERS_SERVICE_URL = process.env.USERS_SERVICE_URL || "http://users-service:3001";

const VALID_STATUSES = ["pending", "shipped", "completed", "cancelled"];

app.get("/health", (req, res) => res.json({ status: "ok", service: "orders" }));

app.get("/orders", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM orders ORDER BY id");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

app.get("/orders/:id", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM orders WHERE id = $1", [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Order not found" });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

app.post("/orders", async (req, res) => {
  const { user_id, product, quantity } = req.body;
  if (!user_id || !product) return res.status(400).json({ error: "user_id and product are required" });

  // Validate user exists via users-service (inter-service call)
  try {
    await axios.get(`${USERS_SERVICE_URL}/users/${user_id}`);
  } catch (err) {
    if (err.response?.status === 404) return res.status(400).json({ error: "User not found" });
    return res.status(503).json({ error: "Users service unavailable" });
  }

  try {
    const result = await pool.query(
      "INSERT INTO orders (user_id, product, quantity) VALUES ($1, $2, $3) RETURNING *",
      [user_id, product, quantity || 1]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

app.put("/orders/:id", async (req, res) => {
  const { status, product, quantity } = req.body;
  if (status && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(", ")}` });
  }
  try {
    const result = await pool.query(
      `UPDATE orders
       SET status   = COALESCE($1, status),
           product  = COALESCE($2, product),
           quantity = COALESCE($3, quantity)
       WHERE id = $4 RETURNING *`,
      [status, product, quantity, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Order not found" });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

app.delete("/orders/:id", async (req, res) => {
  try {
    const result = await pool.query("DELETE FROM orders WHERE id = $1 RETURNING *", [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: "Order not found" });
    res.json({ message: "Order deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

app.listen(3002, () => console.log("Orders service running on port 3002"));
