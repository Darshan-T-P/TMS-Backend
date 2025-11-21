// routes/productRoutes.js
import express from "express";
import { createProduct,addReview } from "../controllers/productController.js";

const router = express.Router();

router.post("/create", createProduct);
router.post("/:uuid/reviews", addReview);

export default router;
