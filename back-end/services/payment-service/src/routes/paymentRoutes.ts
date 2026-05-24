import express from "express";
import {
  createPayment,
  capturePayment,
  getPaymentStatus,
} from "../controllers/paymentController";
import {
  authMiddleware,
} from "../../../../shared/middleware/authMiddleware";

const router = express.Router();

// Create PayPal order
router.post("/create", authMiddleware, createPayment);

// Capture payment after user approves
router.post("/capture", authMiddleware, capturePayment);

// Get payment status
router.get("/status/:enrollmentId", authMiddleware, getPaymentStatus);

export default router;

