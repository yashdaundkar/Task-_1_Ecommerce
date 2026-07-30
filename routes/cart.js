// routes/cart.js
// The cart lives in the session, so it works even for guests browsing
// before they log in. It's just an array of { productId, quantity }.

const express = require('express');
const { readDB } = require('../db');

const router = express.Router();

function getCartWithDetails(req) {
  const db = readDB();
  const cart = req.session.cart || [];

  const items = cart
    .map((item) => {
      const product = db.products.find((p) => p.id === item.productId);
      if (!product) return null;
      return {
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: item.quantity,
        subtotal: product.price * item.quantity,
        stock: product.stock,
      };
    })
    .filter(Boolean);

  const total = items.reduce((sum, i) => sum + i.subtotal, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return { items, total, itemCount };
}

// GET /api/cart
router.get('/', (req, res) => {
  res.json(getCartWithDetails(req));
});

// POST /api/cart  { productId, quantity }
router.post('/', (req, res) => {
  const { productId, quantity } = req.body;
  const qty = Number(quantity) || 1;

  const db = readDB();
  const product = db.products.find((p) => p.id === Number(productId));
  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  if (!req.session.cart) req.session.cart = [];

  const existing = req.session.cart.find((i) => i.productId === product.id);
  if (existing) {
    existing.quantity += qty;
  } else {
    req.session.cart.push({ productId: product.id, quantity: qty });
  }

  res.json(getCartWithDetails(req));
});

// PUT /api/cart/:productId  { quantity }
router.put('/:productId', (req, res) => {
  const productId = Number(req.params.productId);
  const { quantity } = req.body;

  if (!req.session.cart) req.session.cart = [];

  const item = req.session.cart.find((i) => i.productId === productId);
  if (!item) {
    return res.status(404).json({ error: 'Item not in cart.' });
  }

  if (Number(quantity) <= 0) {
    req.session.cart = req.session.cart.filter((i) => i.productId !== productId);
  } else {
    item.quantity = Number(quantity);
  }

  res.json(getCartWithDetails(req));
});

// DELETE /api/cart/:productId
router.delete('/:productId', (req, res) => {
  const productId = Number(req.params.productId);
  if (!req.session.cart) req.session.cart = [];
  req.session.cart = req.session.cart.filter((i) => i.productId !== productId);
  res.json(getCartWithDetails(req));
});

// DELETE /api/cart  -> clear whole cart
router.delete('/', (req, res) => {
  req.session.cart = [];
  res.json(getCartWithDetails(req));
});

module.exports = router;
module.exports.getCartWithDetails = getCartWithDetails;
