import express from "express";
import User from "../models/User.model.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// GET /api/users/profile
router.get("/profile", protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("-password -refreshToken");
    res.json({ success: true, user });
  } catch (err) { next(err); }
});

// PUT /api/users/profile
router.put("/profile", protect, async (req, res, next) => {
  try {
    const { name, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id, { name, avatar }, { new: true }
    ).select("-password -refreshToken");
    res.json({ success: true, user });
  } catch (err) { next(err); }
});

// PUT /api/users/address
router.put("/address", protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.address.push(req.body);
    await user.save();
    res.json({ success: true, address: user.address });
  } catch (err) { next(err); }
});

// GET /api/users/:id/info — public user info for chat
router.get("/:id/info", protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("name avatar role");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ success: true, user });
  } catch (err) { next(err); }
});

export default router;