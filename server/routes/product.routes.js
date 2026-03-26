import express from "express";
import {
  getProducts, getProductBySlug,
  createProduct, updateProduct, deleteProduct,
} from "../controllers/product.controller.js";
import { protect, authorize } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/upload.middleware.js";

const router = express.Router();

router.get("/",     getProducts);
router.get("/:slug", getProductBySlug);

router.post("/",      protect, authorize("seller", "admin"), upload.array("images", 5), createProduct);
router.put("/:id",    protect, authorize("seller", "admin"), upload.array("images", 5), updateProduct);
router.delete("/:id", protect, authorize("seller", "admin"), deleteProduct);

export default router;