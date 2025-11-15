// =====================================
// server.js - Complete Product API
// Week 2 Assignment (Completed Version)
// =====================================

// Import required modules
const express = require('express');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// ================================
// Middleware
// ================================

// Body parser
app.use(bodyParser.json());

// --- 1) Request Logging Middleware ---
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// --- 2) Simple Authentication Middleware ---
// Pass header:  x-api-key: 12345
const API_KEY = "12345";

app.use((req, res, next) => {
  if (req.headers['x-api-key'] !== API_KEY) {
    return res.status(401).json({ error: "Unauthorized: Invalid or missing API Key" });
  }
  next();
});

// ========================================
// In-memory database
// ========================================
let products = [
  {
    id: '1',
    name: 'Laptop',
    description: 'High-performance laptop with 16GB RAM',
    price: 1200,
    category: 'electronics',
    inStock: true
  },
  {
    id: '2',
    name: 'Smartphone',
    description: 'Latest model with 128GB storage',
    price: 800,
    category: 'electronics',
    inStock: true
  },
  {
    id: '3',
    name: 'Coffee Maker',
    description: 'Programmable coffee maker with timer',
    price: 50,
    category: 'kitchen',
    inStock: false
  }
];

// ========================================
// Routes
// ========================================

// Root route
app.get('/', (req, res) => {
  res.send('Welcome to the Product API! Go to /api/products to see all products.');
});

// ----------------------------------------
// GET /api/products  - Get all products
// ----------------------------------------
app.get('/api/products', (req, res) => {
  res.json(products);
});

// ----------------------------------------
// GET /api/products/:id - Get one product
// ----------------------------------------
app.get('/api/products/:id', (req, res, next) => {
  const product = products.find(p => p.id === req.params.id);

  if (!product) {
    return next({ status: 404, message: "Product not found" });
  }

  res.json(product);
});

// ----------------------------------------
// POST /api/products - Create new product
// ----------------------------------------
app.post('/api/products', (req, res, next) => {
  const { name, description, price, category, inStock } = req.body;

  if (!name || !description || !price) {
    return next({ status: 400, message: "Missing required fields" });
  }

  const newProduct = {
    id: uuidv4(),
    name,
    description,
    price,
    category: category || "general",
    inStock: inStock ?? true
  };

  products.push(newProduct);

  res.status(201).json(newProduct);
});

// ----------------------------------------
// PUT /api/products/:id - Update product
// ----------------------------------------
app.put('/api/products/:id', (req, res, next) => {
  const productIndex = products.findIndex(p => p.id === req.params.id);

  if (productIndex === -1) {
    return next({ status: 404, message: "Product not found" });
  }

  const updatedProduct = {
    ...products[productIndex],
    ...req.body
  };

  products[productIndex] = updatedProduct;

  res.json(updatedProduct);
});

// ----------------------------------------
// DELETE /api/products/:id - Delete product
// ----------------------------------------
app.delete('/api/products/:id', (req, res, next) => {
  const productIndex = products.findIndex(p => p.id === req.params.id);

  if (productIndex === -1) {
    return next({ status: 404, message: "Product not found" });
  }

  products.splice(productIndex, 1);

  res.json({ message: "Product deleted successfully" });
});

// ========================================
// 3) Global Error Handling Middleware
// ========================================
app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(err.status || 500).json({
    error: err.message || "Internal Server Error"
  });
});

// ========================================
// Start the server
// ========================================
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

// Export for testing
module.exports = app;
