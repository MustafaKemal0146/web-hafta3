const express = require("express");
const mongoose = require("mongoose");
const Comment = require("../models/Comment");
const Post = require("../models/Post");
const Notification = require("../models/Notification");
const { protect, admin } = require("../middleware/auth");

const router = express.Router();

router.get("/post/:postId", async (req, res) => {
  const { postId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(postId)) {
    return res.status(400).json({ message: "Gecersiz post id" });
  }

  const comments = await Comment.find({ post: postId, status: "visible" })
    .populate("author", "username role avatar")
    .sort({ createdAt: -1 });

  return res.json({ comments });
});

router.post("/post/:postId", protect, async (req, res) => {
  const { postId } = req.params;
  const { content } = req.body;
  if (!mongoose.Types.ObjectId.isValid(postId)) {
    return res.status(400).json({ message: "Gecersiz post id" });
  }
  if (!content || !content.trim()) {
    return res.status(400).json({ message: "Yorum icerigi zorunlu" });
  }

  const post = await Post.findById(postId);
  if (!post) return res.status(404).json({ message: "Yazi bulunamadi" });
  if (post.status !== "approved") {
    return res.status(403).json({ message: "Onaylanmamis yaziya yorum yapilamaz" });
  }

  const comment = await Comment.create({
    post: postId,
    author: req.user._id,
    content: content.trim(),
  });

  if (String(post.author) !== String(req.user._id)) {
    await Notification.create({
      recipient: post.author,
      actor: req.user._id,
      type: "comment",
      post: post._id,
      comment: comment._id,
    });
  }

  const populated = await comment.populate("author", "username role avatar");
  return res.status(201).json({ comment: populated });
});

router.delete("/:id", protect, async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) return res.status(404).json({ message: "Yorum bulunamadi" });

  const isOwner = String(comment.author) === String(req.user._id);
  if (!isOwner && req.user.role !== "admin") {
    return res.status(403).json({ message: "Bu islem icin yetkiniz yok" });
  }

  await Notification.deleteMany({ comment: comment._id });
  await comment.deleteOne();
  return res.json({ message: "Yorum silindi" });
});

router.put("/:id/status", protect, admin, async (req, res) => {
  const { status } = req.body;
  if (!["visible", "hidden"].includes(status)) {
    return res.status(400).json({ message: "Gecersiz durum" });
  }

  const comment = await Comment.findById(req.params.id);
  if (!comment) return res.status(404).json({ message: "Yorum bulunamadi" });
  comment.status = status;
  await comment.save();

  if (status === "hidden") {
    await Notification.create({
      recipient: comment.author,
      actor: req.user._id,
      type: "comment_hidden",
      post: comment.post,
      comment: comment._id,
    });
  }

  return res.json({ message: "Yorum durumu guncellendi", status: comment.status });
});

module.exports = router;
