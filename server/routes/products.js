const express = require("express");
const router = express.Router();
let products = require("../models/Product");

router.get("/", (req, res) => {
  const { search = "", category = "", page = 1 } = req.query;

  let filtered = products;

  // Search Filter
  if (search) {
    filtered = filtered.filter(p =>
      p.title.toLowerCase().includes(search.toLowerCase())
    );
  }

  // Category Filter
  if (category) {
    filtered = filtered.filter(p =>
      p.category.toLowerCase() === category.toLowerCase()
    );
  }

  // Pagination
  const limit = 6;
  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + limit);

  res.json({
    page,
    total: filtered.length,
    products: paginated,
  });
});

// GET single product by id
router.get("/:id", (req, res) => {
  const prod = products.find((p) => p._id === req.params.id);
  if (!prod) return res.status(404).json({ msg: "Product not found" });
  res.json(prod);
});

module.exports = router;
