const express = require("express");
const Notification = require("../models/Notification");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.get("/", protect, async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id })
    .populate("actor", "username role")
    .populate("post", "title slug")
    .populate("comment", "content")
    .sort({ createdAt: -1 })
    .limit(50);

  const unreadCount = notifications.filter((item) => !item.readAt).length;
  return res.json({ notifications, unreadCount });
});

router.put("/:id/read", protect, async (req, res) => {
  const notification = await Notification.findOne({
    _id: req.params.id,
    recipient: req.user._id,
  });
  if (!notification) return res.status(404).json({ message: "Bildirim bulunamadi" });

  if (!notification.readAt) {
    notification.readAt = new Date();
    await notification.save();
  }
  return res.json({ message: "Bildirim okundu" });
});

router.put("/read-all", protect, async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, readAt: null },
    { $set: { readAt: new Date() } }
  );
  return res.json({ message: "Tum bildirimler okundu" });
});

module.exports = router;
