import express from "express";
import {
  createProduct,
  updateProduct,
  deleteProduct,
  getProductById,
  getProducts,
} from "../controllers/productController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

/* Public Routes */
router.get("/", getProducts);
router.get("/:id", getProductById);

/* Admin Routes */
router.post("/", protect, adminOnly, createProduct);
router.put("/:id", protect, adminOnly, updateProduct);
router.delete("/:id", protect, adminOnly, deleteProduct);

export default router;