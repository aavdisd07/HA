const express = require("express");
const auth = require("../middleware/auth");
const carts = require("../models/Cart");
const products = require("../models/Product");

const router = express.Router();

function buildDetailedItems(items = []) {
  return items.map(i => {
    const prod = (products || []).find(p => p._id === i.productId) || {};
    const qty = typeof i.qty === "number" ? i.qty : Number(i.qty) || 1;
    const price = typeof prod.price === "number" ? prod.price : Number(prod.price) || 0;
    return {
      productId: i.productId,
      qty,
      price,
      title: prod.title || "",
      imageUrl: prod.imageUrl || "",
      _id: prod._id || i.productId
    };
  });
}

// GET cart (detailed)
router.get("/", auth, (req, res) => {
  const cart = carts[req.user.email] || { items: [] };
  const detailedItems = buildDetailedItems(cart.items);
  const total = detailedItems.reduce((sum, it) => sum + (it.price * it.qty), 0);
  res.json({ items: detailedItems, total });
});

// POST add to cart
router.post("/", auth, (req, res) => {
  const { productId } = req.body || {};
  if (!productId) return res.status(400).json({ error: "productId required" });

  if (!carts[req.user.email]) carts[req.user.email] = { items: [] };
  const cart = carts[req.user.email];

  const existing = cart.items.find(i => i.productId === productId);
  if (existing) existing.qty = (existing.qty || 0) + 1;
  else cart.items.push({ productId, qty: 1 });

  const detailedItems = buildDetailedItems(cart.items);
  const total = detailedItems.reduce((sum, it) => sum + (it.price * it.qty), 0);
  res.json({ items: detailedItems, total });
});

// PUT update quantity for a product
router.put("/:productId", auth, (req, res) => {
  const { qty } = req.body || {};
  if (!carts[req.user.email]) carts[req.user.email] = { items: [] };
  const cart = carts[req.user.email];
  const item = cart.items.find(i => i.productId === req.params.productId);
  if (item) item.qty = typeof qty === "number" ? qty : Number(qty) || item.qty;

  const detailedItems = buildDetailedItems(cart.items);
  const total = detailedItems.reduce((sum, it) => sum + (it.price * it.qty), 0);
  res.json({ items: detailedItems, total });
});

// DELETE remove item
router.delete("/:productId", auth, (req, res) => {
  if (!carts[req.user.email]) carts[req.user.email] = { items: [] };
  const cart = carts[req.user.email];
  cart.items = cart.items.filter(i => i.productId !== req.params.productId);

  const detailedItems = buildDetailedItems(cart.items);
  const total = detailedItems.reduce((sum, it) => sum + (it.price * it.qty), 0);
  res.json({ items: detailedItems, total });
});

module.exports = router;
