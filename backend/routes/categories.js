const express = require("express");
const Category = require("../models/Category");
const Post = require("../models/Post");
const { protect, admin } = require("../middleware/auth");

const router = express.Router();

router.get("/", async (_req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json({ categories });
});

router.post("/", protect, admin, async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ message: "Kategori adi gerekli" });

  const existing = await Category.findOne({ name: new RegExp(`^${name}$`, "i") });
  if (existing) return res.status(409).json({ message: "Kategori zaten var" });

  const category = await Category.create({ name });
  res.status(201).json({ category });
});

router.delete("/:id", protect, admin, async (req, res) => {
  const postCount = await Post.countDocuments({ category: req.params.id });
  if (postCount > 0) {
    return res.status(400).json({ message: "Bu kategoriye ait yazi oldugu icin silinemez" });
  }

  const deleted = await Category.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: "Kategori bulunamadi" });

  return res.json({ message: "Kategori silindi" });
});

module.exports = router;
