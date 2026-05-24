import express from "express";
import {
  createReview,
  getReviewsByCourse,
  updateReview,
  deleteReview,
  getTestimonialReviews,
} from "../controllers/reviewController";
import {
  authMiddleware,
  authorizeRole,
} from "../../../../shared/middleware/authMiddleware";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  authorizeRole(["student", "admin"]),
  createReview
);

router.get("/course/:courseId", getReviewsByCourse);

router.put(
  "/:reviewId",
  authMiddleware,
  authorizeRole(["student", "admin"]),
  updateReview
);

router.delete(
  "/:reviewId",
  authMiddleware,
  authorizeRole(["student", "admin"]),
  deleteReview
);

router.get("/testimonials", getTestimonialReviews);

export default router;
