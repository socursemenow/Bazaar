import express from "express";
import {
  getStats, getUsers, updateUser, deleteUser,
  getOrders, updateOrderStatus,
  getProducts, approveProduct,
} from "../controllers/admin.controller.js";
import { protect, authorize } from "../middleware/auth.middleware.js";

const router = express.Router();

// All admin routes require login + admin role
router.use(protect, authorize("admin"));

router.get("/stats",                getStats);
router.get("/users",                getUsers);
router.put("/users/:id",            updateUser);
router.delete("/users/:id",         deleteUser);
router.get("/orders",               getOrders);
router.put("/orders/:id",           updateOrderStatus);
router.get("/products",             getProducts);
router.put("/products/:id/approve", approveProduct);

export default router;