import { Request, Response } from "express";
import mongoose from "mongoose";
import Course from "../../../../shared/models/Course";
import Enrollment from "../../../../shared/models/Enrollment";
import Review from "../../../../shared/models/Review";

interface AuthRequest extends Request {
  user?: any;
}

export const createReview = async (req: AuthRequest, res: Response) => {
  try {
    const { courseId, rating, comment } = req.body;
    const user = req.user;

    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!courseId || rating === undefined) {
      return res
        .status(400)
        .json({ message: "courseId and rating are required" });
    }

    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({ message: "Invalid courseId" });
    }

    const numericRating = Number(rating);
    if (numericRating < 1 || numericRating > 5) {
      return res
        .status(400)
        .json({ message: "Rating must be between 1 and 5" });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // Check enrollment (except admin)
    if (user.role !== "admin") {
      const enrolled = await Enrollment.findOne({
        courseId,
        userId: user._id,
        status: "active",
      });

      if (!enrolled) {
        return res
          .status(403)
          .json({ message: "You are not enrolled in this course" });
      }
    }

    // Check if already reviewed
    const existed = await Review.findOne({
      courseId,
      userId: user._id,
    });

    if (existed) {
      return res
        .status(400)
        .json({ message: "You have already reviewed this course" });
    }

    const review = await Review.create({
      courseId,
      userId: user._id,
      rating: numericRating,
      comment,
    });

    const courseObjectId = new mongoose.Types.ObjectId(courseId);

    const stats = await Review.aggregate([
      { $match: { courseId: courseObjectId } },
      {
        $group: {
          _id: "$courseId",
          avgRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    await Course.findByIdAndUpdate(courseId, {
      ratingAvg: Number(stats[0].avgRating.toFixed(1)),
    });

    return res.status(201).json({ review });
  } catch (err) {
    console.error("createReview error:", err);
    return res.status(500).json({ message: "Failed to create review" });
  }
};

export const getReviewsByCourse = async (req: Request, res: Response) => {
  try {
    const { courseId } = req.params;

    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({ message: "Invalid courseId" });
    }

    const reviews = await Review.find({ courseId })
      .populate("userId", "name avatar")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json(reviews);
  } catch (err) {
    console.error("getReviewsByCourse error:", err);
    return res.status(500).json({ message: "Failed to fetch reviews" });
  }
};

export const updateReview = async (req: AuthRequest, res: Response) => {
  try {
    const { reviewId } = req.params;
    const { rating, comment } = req.body;
    const user = req.user;

    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    const isOwner = review.userId.toString() === user._id.toString();
    if (user.role !== "admin" && !isOwner) {
      return res
        .status(403)
        .json({ message: "You are not allowed to update this review" });
    }

    const updateData: any = {};

    if (rating !== undefined) {
      const numericRating = Number(rating);
      if (numericRating < 1 || numericRating > 5) {
        return res
          .status(400)
          .json({ message: "Rating must be between 1 and 5" });
      }
      updateData.rating = numericRating;
    }

    if (comment !== undefined) {
      updateData.comment = comment;
    }

    const updatedReview = await Review.findByIdAndUpdate(
      reviewId,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    // 🔥 Recalculate course rating
    await recalcCourseRating(review.courseId);

    return res.status(200).json({ review: updatedReview });
  } catch (err) {
    console.error("updateReview error:", err);
    return res.status(500).json({ message: "Failed to update review" });
  }
};

export const deleteReview = async (req: AuthRequest, res: Response) => {
  try {
    const { reviewId } = req.params;
    const user = req.user;

    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    const isOwner = review.userId.toString() === user._id.toString();
    if (user.role !== "admin" && !isOwner) {
      return res
        .status(403)
        .json({ message: "You are not allowed to delete this review" });
    }

    const courseId = review.courseId;

    await review.deleteOne();

    // 🔥 Recalculate course rating
    await recalcCourseRating(courseId);

    return res.status(200).json({
      message: "Review deleted successfully",
      reviewId,
    });
  } catch (err) {
    console.error("deleteReview error:", err);
    return res.status(500).json({ message: "Failed to delete review" });
  }
};

const recalcCourseRating = async (courseId: mongoose.Types.ObjectId) => {
  const stats = await Review.aggregate([
    { $match: { courseId } },
    {
      $group: {
        _id: "$courseId",
        avgRating: { $avg: "$rating" },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  await Course.findByIdAndUpdate(courseId, {
    ratingAvg: stats.length > 0 ? Number(stats[0].avgRating.toFixed(1)) : 0,
  });
};

export const getTestimonialReviews = async (req: Request, res: Response) => {
  try {
    const reviews = await Review.find({
      rating: { $gte: 3 },
      comment: { $ne: "" },
    })
      .populate({
        path: "userId",
        select: "name",
      })
      .populate({
        path: "courseId",
        select: "title thumbnailUrl",
      })
      .sort({ createdAt: -1 })
      .limit(10);

    const data = reviews.map((r) => {
      const user = r.userId as any;
      const course = r.courseId as any;

      return {
        userName: user?.name || "Anonymous user",
        comment: r.comment,
        rating: r.rating,
        title: course?.title || "Unknown course",
        thumbnailUrl: course?.thumbnailUrl || "",
      };
    });

    return res.json(data);
  } catch (err) {
    console.error("getTestimonialReviews error:", err);
    return res.status(500).json({ message: "Failed to fetch testimonials" });
  }
};
