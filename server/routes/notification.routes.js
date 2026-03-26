import express from "express";
import Notification from "../models/Notification.model.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// GET /api/notifications — get my notifications
router.get("/", protect, async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);
    const unread = await Notification.countDocuments({ user: req.user._id, read: false });
    res.json({ success: true, notifications, unread });
  } catch (err) { next(err); }
});

// PUT /api/notifications/read-all — mark all as read
router.put("/read-all", protect, async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
    res.json({ success: true });
  } catch (err) { next(err); }
});

// PUT /api/notifications/:id/read — mark one as read
router.put("/:id/read", protect, async (req, res, next) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { read: true });
    res.json({ success: true });
  } catch (err) { next(err); }
});

export default router;