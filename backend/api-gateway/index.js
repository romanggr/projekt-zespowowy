const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const swaggerUi = require("swagger-ui-express");
const swaggerDocument = require("./swagger.json");

const app = express();

const USERS_SERVICE_URL  = process.env.USERS_SERVICE_URL  || "http://users-service:3001";
const ORDERS_SERVICE_URL = process.env.ORDERS_SERVICE_URL || "http://orders-service:3002";

// ── Swagger UI ────────────────────────────────────────────────────────────────
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// ── Health ────────────────────────────────────────────────────────────────────
app.get("/health", (req, res) => res.json({ status: "ok", service: "api-gateway" }));

// ── Proxy routes ──────────────────────────────────────────────────────────────
app.use("/api/users", createProxyMiddleware({
  target: USERS_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: { "^/api/users": "/users" },
}));

app.use("/api/orders", createProxyMiddleware({
  target: ORDERS_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: { "^/api/orders": "/orders" },
}));

app.listen(3000, () => {
  console.log("API Gateway running on port 3000");
  console.log("Swagger UI: http://localhost:3000/docs");
});
