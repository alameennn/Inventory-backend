import express from "express";
import multer from "multer";
import {
  getProducts,
  updateProduct,
  importProducts,
  exportProducts,
  getProductHistory,
  createProduct,
  deleteProduct
} from "../controllers/productController.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.get("/", getProducts);
router.put("/:id", updateProduct);
router.post("/import", upload.single("file"), importProducts);
router.get("/export", exportProducts);
router.get("/:id/history", getProductHistory);
router.post("/", createProduct);
router.delete("/:id", deleteProduct);

export default router;
