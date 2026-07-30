// routes/orders.js
const express = require('express');
const { readDB, writeDB } = require('../db');
const requireAuth = require('../middleware/requireAuth');
const { getCartWithDetails } = require('./cart');

const router = express.Router();

// POST /api/orders  { fullName, address, city, pincode, phone }
// Places an order using whatever is currently in the session cart.
router.post('/', requireAuth, (req, res) => {
  const { fullName, address, city, pincode, phone } = req.body;

  if (!fullName || !address || !city || !pincode || !phone) {
    return res.status(400).json({ error: 'All shipping details are required.' });
  }

  const cart = getCartWithDetails(req);
  if (cart.items.length === 0) {
    return res.status(400).json({ error: 'Your cart is empty.' });
  }

  const db = readDB();

  // Reduce stock and validate availability
  for (const item of cart.items) {
    const product = db.products.find((p) => p.id === item.productId);
    if (!product || product.stock < item.quantity) {
      return res.status(400).json({ error: `Not enough stock for ${item.name}.` });
    }
  }
  cart.items.forEach((item) => {
    const product = db.products.find((p) => p.id === item.productId);
    product.stock -= item.quantity;
  });

  const order = {
    id: db.nextOrderId,
    userId: req.session.userId,
    items: cart.items.map((i) => ({
      productId: i.productId,
      name: i.name,
      price: i.price,
      quantity: i.quantity,
      subtotal: i.subtotal,
    })),
    total: cart.total,
    shipping: { fullName, address, city, pincode, phone },
    status: 'Processing',
    createdAt: new Date().toISOString(),
  };

  db.orders.push(order);
  db.nextOrderId += 1;
  writeDB(db);

  // Clear the cart now that the order has been placed
  req.session.cart = [];

  res.status(201).json(order);
});

// GET /api/orders  -> current user's order history
router.get('/', requireAuth, (req, res) => {
  const db = readDB();
  const orders = db.orders
    .filter((o) => o.userId === req.session.userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(orders);
});

// GET /api/orders/:id
router.get('/:id', requireAuth, (req, res) => {
  const db = readDB();
  const order = db.orders.find(
    (o) => o.id === Number(req.params.id) && o.userId === req.session.userId
  );
  if (!order) {
    return res.status(404).json({ error: 'Order not found.' });
  }
  res.json(order);
});

module.exports = router;
