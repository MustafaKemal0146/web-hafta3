const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Post = require("../models/Post");
const mongoose = require("mongoose");
const { protect } = require("../middleware/auth");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";

function signToken(id) {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: "7d" });
}

function userResponse(user) {
  return {
    id: user._id,
    username: user.username,
    email: user.email,
    role: user.role,
    bio: user.bio,
    avatar: user.avatar,
    createdAt: user.createdAt,
  };
}

router.post("/register", async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: "Tum alanlar zorunlu" });
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({ message: "Bu e-posta kullaniliyor" });
  }

  const user = await User.create({ username, email, password });
  const token = signToken(user._id);
  return res.status(201).json({ user: userResponse(user), token });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "E-posta ve parola gerekli" });
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return res.status(401).json({ message: "Gecersiz bilgiler" });
  }

  const isValid = await user.comparePassword(password);
  if (!isValid) {
    return res.status(401).json({ message: "Gecersiz bilgiler" });
  }

  const token = signToken(user._id);
  return res.json({ user: userResponse(user), token });
});

router.get("/me", protect, async (req, res) => {
  return res.json({ user: userResponse(req.user) });
});

router.put("/me/profile", protect, async (req, res) => {
  const { username, bio, avatar } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) return res.status(404).json({ message: "Kullanici bulunamadi" });

  if (username) user.username = username;
  if (typeof bio === "string") user.bio = bio;
  if (typeof avatar === "string") user.avatar = avatar;

  await user.save();
  return res.json({ user: userResponse(user) });
});

router.put("/me/password", protect, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: "Mevcut ve yeni parola gerekli" });
  }

  const user = await User.findById(req.user._id);
  if (!user) return res.status(404).json({ message: "Kullanici bulunamadi" });

  const isValid = await user.comparePassword(currentPassword);
  if (!isValid) {
    return res.status(401).json({ message: "Mevcut parola yanlis" });
  }

  user.password = newPassword;
  await user.save();
  return res.json({ message: "Parola guncellendi" });
});

router.get("/me/posts", protect, async (req, res) => {
  const posts = await Post.find({ author: req.user._id })
    .populate("category", "name slug")
    .sort({ createdAt: -1 });

  return res.json({ posts });
});

router.get("/me/bookmarks", protect, async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: "bookmarks",
    populate: [
      { path: "author", select: "username role" },
      { path: "category", select: "name slug" },
    ],
    options: { sort: { createdAt: -1 } },
  });

  return res.json({ bookmarks: user?.bookmarks || [] });
});

router.put("/me/bookmarks/:postId", protect, async (req, res) => {
  const { postId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(postId)) {
    return res.status(400).json({ message: "Gecersiz post id" });
  }

  const post = await Post.findById(postId).lean();
  if (!post) return res.status(404).json({ message: "Yazi bulunamadi" });

  const user = await User.findById(req.user._id);
  const hasBookmark = user.bookmarks.some((id) => String(id) === postId);

  if (hasBookmark) {
    user.bookmarks = user.bookmarks.filter((id) => String(id) !== postId);
  } else {
    user.bookmarks.push(postId);
  }

  await user.save();
  return res.json({
    bookmarked: !hasBookmark,
    bookmarksCount: user.bookmarks.length,
  });
});

module.exports = router;
