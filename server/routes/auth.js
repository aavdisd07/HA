const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const users = require("../models/User");

const router = express.Router();

router.post("/register", async (req, res) => {
  const { email, password } = req.body;

  if (users.find((u) => u.email === email))
    return res.status(400).json({ msg: "User already exists" });

  const hashed = await bcrypt.hash(password, 10);
  const newUser = { email, password: hashed };
  users.push(newUser);

  // create token and return same shape as login
  const token = jwt.sign({ email: newUser.email }, process.env.JWT_SECRET);
  res.status(201).json({ token, user: { email: newUser.email } });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  if (!user) return res.status(400).json({ msg: "Invalid credentials" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ msg: "Invalid credentials" });

  const token = jwt.sign({ email: user.email }, process.env.JWT_SECRET);
  res.json({ token, user: { email: user.email } });
});

module.exports = router;
