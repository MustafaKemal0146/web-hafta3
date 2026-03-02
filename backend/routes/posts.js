const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const Post = require("../models/Post");
const Notification = require("../models/Notification");
const { protect, admin } = require("../middleware/auth");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";

async function uniqueSlug(baseSlug, excludeId = null) {
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const query = { slug };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await Post.findOne(query).lean();
    if (!exists) return slug;
    slug = `${baseSlug}-${counter++}`;
  }
}

function getOptionalUserIdFromAuthHeader(header = "") {
  if (!header.startsWith("Bearer ")) return null;
  try {
    const token = header.slice(7);
    const payload = jwt.verify(token, JWT_SECRET);
    return payload.id;
  } catch (_error) {
    return null;
  }
}

router.get("/", async (req, res) => {
  const { mine, status, category, q, author, from, to, sort = "newest" } = req.query;
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
  const skip = (page - 1) * limit;
  const query = {};
  const currentUserId = getOptionalUserIdFromAuthHeader(req.headers.authorization || "");

  if (category && mongoose.Types.ObjectId.isValid(category)) {
    query.category = category;
  }

  if (author && mongoose.Types.ObjectId.isValid(author)) {
    query.author = author;
  }

  if (mine === "true" && currentUserId) {
    query.author = currentUserId;
  }

  if (from || to) {
    query.createdAt = {};
    if (from) query.createdAt.$gte = new Date(from);
    if (to) query.createdAt.$lte = new Date(to);
  }

  if (status) {
    query.status = status;
  } else if (!query.author) {
    query.status = "approved";
  }

  if (q && q.trim().length > 1) {
    query.$text = { $search: q.trim() };
  }

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    mostLiked: { likes: -1, createdAt: -1 },
    mostViewed: { viewCount: -1, createdAt: -1 },
  };
  const sortConfig = sortMap[sort] || sortMap.newest;

  const [posts, total] = await Promise.all([
    Post.find(query)
      .populate("author", "username role")
      .populate("category", "name slug")
      .sort(sortConfig)
      .skip(skip)
      .limit(limit),
    Post.countDocuments(query),
  ]);

  res.json({
    posts,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

router.post("/", protect, async (req, res) => {
  const {
    title,
    content,
    excerpt,
    category,
    imageUrl,
    seoTitle,
    seoDescription,
    seoKeywords,
    canonicalUrl,
    ogImage,
    noIndex,
  } = req.body;
  if (!title || !content || !category) {
    return res.status(400).json({ message: "Baslik, icerik ve kategori zorunlu" });
  }

  const tmpPost = new Post({ title, content, category, author: req.user._id });
  const slug = await uniqueSlug(tmpPost.slug);

  const post = await Post.create({
    title,
    content,
    excerpt,
    category,
    imageUrl,
    author: req.user._id,
    slug,
    status: req.user.role === "admin" ? "approved" : "pending",
    seoTitle,
    seoDescription,
    seoKeywords: Array.isArray(seoKeywords) ? seoKeywords : [],
    canonicalUrl,
    ogImage,
    noIndex: Boolean(noIndex),
  });

  const populated = await post.populate([
    { path: "author", select: "username role" },
    { path: "category", select: "name slug" },
  ]);

  return res.status(201).json({ post: populated });
});

router.get("/by-slug/:slug", async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug })
    .populate("author", "username role")
    .populate("category", "name slug");

  if (!post) return res.status(404).json({ message: "Yazi bulunamadi" });
  if (post.status !== "approved") {
    return res.status(403).json({ message: "Yazi henuz yayinlanmadi" });
  }
  post.viewCount += 1;
  await post.save();
  return res.json({ post });
});

router.put("/:id", protect, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Yazi bulunamadi" });

  const isOwner = String(post.author) === String(req.user._id);
  if (!isOwner && req.user.role !== "admin") {
    return res.status(403).json({ message: "Bu islem icin yetkiniz yok" });
  }

  const {
    title,
    content,
    excerpt,
    category,
    imageUrl,
    seoTitle,
    seoDescription,
    seoKeywords,
    canonicalUrl,
    ogImage,
    noIndex,
  } = req.body;
  if (title) {
    const draft = new Post({ title, content: post.content, category: post.category, author: post.author });
    post.title = title;
    post.slug = await uniqueSlug(draft.slug, post._id);
  }
  if (content) post.content = content;
  if (typeof excerpt === "string") post.excerpt = excerpt;
  if (category) post.category = category;
  if (typeof imageUrl === "string") post.imageUrl = imageUrl;
  if (typeof seoTitle === "string") post.seoTitle = seoTitle;
  if (typeof seoDescription === "string") post.seoDescription = seoDescription;
  if (Array.isArray(seoKeywords)) post.seoKeywords = seoKeywords;
  if (typeof canonicalUrl === "string") post.canonicalUrl = canonicalUrl;
  if (typeof ogImage === "string") post.ogImage = ogImage;
  if (typeof noIndex === "boolean") post.noIndex = noIndex;

  if (req.user.role !== "admin") {
    post.status = "pending";
  }

  await post.save();
  const populated = await post.populate([
    { path: "author", select: "username role" },
    { path: "category", select: "name slug" },
  ]);

  return res.json({ post: populated });
});

router.delete("/:id", protect, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Yazi bulunamadi" });

  const isOwner = String(post.author) === String(req.user._id);
  if (!isOwner && req.user.role !== "admin") {
    return res.status(403).json({ message: "Bu islem icin yetkiniz yok" });
  }

  await post.deleteOne();
  return res.json({ message: "Yazi silindi" });
});

router.put("/:id/like", protect, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Yazi bulunamadi" });

  const userId = String(req.user._id);
  const alreadyLiked = post.likes.some((id) => String(id) === userId);

  if (alreadyLiked) {
    post.likes = post.likes.filter((id) => String(id) !== userId);
    await Notification.deleteOne({
      recipient: post.author,
      actor: req.user._id,
      post: post._id,
      type: "like",
    });
  } else {
    post.likes.push(req.user._id);
    if (String(post.author) !== userId) {
      await Notification.create({
        recipient: post.author,
        actor: req.user._id,
        type: "like",
        post: post._id,
      });
    }
  }

  await post.save();
  return res.json({ liked: !alreadyLiked, likeCount: post.likes.length });
});

router.put("/:id/status", protect, admin, async (req, res) => {
  const { status } = req.body;
  if (!["pending", "approved", "suspended"].includes(status)) {
    return res.status(400).json({ message: "Gecersiz durum" });
  }

  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Yazi bulunamadi" });

  post.status = status;
  await post.save();

  return res.json({ message: "Durum guncellendi", status: post.status });
});

router.get("/:id/stats", protect, async (req, res) => {
  const post = await Post.findById(req.params.id).select("title viewCount likes author createdAt");
  if (!post) return res.status(404).json({ message: "Yazi bulunamadi" });

  const isOwner = String(post.author) === String(req.user._id);
  if (!isOwner && req.user.role !== "admin") {
    return res.status(403).json({ message: "Bu islem icin yetkiniz yok" });
  }

  return res.json({
    stats: {
      postId: post._id,
      title: post.title,
      viewCount: post.viewCount || 0,
      likeCount: post.likes.length,
      createdAt: post.createdAt,
    },
  });
});

module.exports = router;
