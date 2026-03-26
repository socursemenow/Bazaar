import express from "express";
import { createOrder, getMyOrders, getOrderById, cancelOrder } from "../controllers/order.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/",           protect, createOrder);
router.get("/",            protect, getMyOrders);
router.get("/:id",         protect, getOrderById);
router.put("/:id/cancel",  protect, cancelOrder);

export default router;