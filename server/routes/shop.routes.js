import express from "express";
import {
  createShop, getMyShop, getMyProducts,
  getMyShopOrders, getMyShopStats, updateMyShop,
} from "../controllers/shop.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/",              protect, createShop);
router.get("/mine",           protect, getMyShop);
router.get("/mine/products",  protect, getMyProducts);
router.get("/mine/orders",    protect, getMyShopOrders);
router.get("/mine/stats",     protect, getMyShopStats);
router.put("/mine",           protect, updateMyShop);

export default router;