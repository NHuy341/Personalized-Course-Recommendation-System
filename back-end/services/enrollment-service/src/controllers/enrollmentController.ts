import { Request, Response } from "express";
import Enrollment, { IEnrollment } from "../../../../shared/models/Enrollment";
import Course from "../../../../shared/models/Course";
import User from "../../../../shared/models/User";
import Lesson from "../../../../shared/models/Lesson";
import mongoose, { Schema, Types } from "mongoose";

interface AuthRequest extends Request {
  user?: any;
}

export const enrollCourse = async (req: AuthRequest, res: Response) => {
  try {
    const { courseId } = req.body;
    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!courseId) {
      return res.status(400).json({ message: "Course ID is required" });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const existingEnrollment = await Enrollment.findOne({
      userId,
      courseId,
    });

    if (existingEnrollment) {
      return res
        .status(400)
        .json({ message: "You are already enrolled in this course" });
    }

    const enrollment = new Enrollment({
      userId,
      courseId,
      enrolledAt: new Date(),
      paymentStatus: course.price === 0 ? "paid" : "pending", // Free courses are auto-paid
      progressPercent: 0,
      status: course.price === 0 ? "active" : "pending", // Paid courses start as pending until payment
    });

    await enrollment.save();

    // Only increment totalEnrollments if enrollment is active (free courses)
    if (enrollment.status === "active") {
      await Course.findByIdAndUpdate(courseId, {
        $inc: { totalEnrollments: 1 },
      });
    }

    await User.findByIdAndUpdate(userId, {
      $addToSet: { enrolledCourses: courseId },
    });

    const populatedEnrollment = await Enrollment.findById(enrollment._id)
      .populate("userId", "name email avatarUrl")
      .populate(
        "courseId",
        "title description thumbnailUrl level durationHours price"
      );

    res.status(201).json({
      message: "Course enrolled successfully",
      enrollment: populatedEnrollment,
    });
  } catch (err: any) {
    console.error("Error enrolling course:", err);
    res
      .status(500)
      .json({ message: err.message || "Failed to enroll in course" });
  }
};

export const getMyEnrollments = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { status } = req.query;

    const filter: any = { userId };
    if (status) filter.status = status;

    const enrollments = await Enrollment.find(filter)
      .populate({
        path: "courseId",
        select:
          "title description thumbnailUrl level durationHours price category instructorId",
        populate: {
          path: "instructorId",
          select: "name email avatarUrl",
        },
      })
      .sort({ enrolledAt: -1 });

    res.status(200).json({ enrollments });
  } catch (err: any) {
    console.error("Error fetching enrollments:", err);
    res
      .status(500)
      .json({ message: err.message || "Failed to fetch enrollments" });
  }
};

export const cancelEnrollment = async (req: AuthRequest, res: Response) => {
  try {
    const { enrollmentId } = req.params;
    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const enrollment = await Enrollment.findById(enrollmentId);

    if (!enrollment) {
      return res.status(404).json({ message: "Enrollment not found" });
    }

    if (enrollment.userId.toString() !== userId.toString()) {
      return res
        .status(403)
        .json({ message: "You are not allowed to cancel this enrollment" });
    }

    if (enrollment.status === "dropped") {
      return res
        .status(400)
        .json({ message: "This enrollment has already been canceled" });
    }

    const wasActive =
      enrollment.status === "active" || enrollment.status === "completed";

    enrollment.status = "dropped";
    await enrollment.save();

    if (wasActive) {
      await Course.findByIdAndUpdate(enrollment.courseId, {
        $inc: { totalEnrollments: -1 },
      });
    }

    await User.findByIdAndUpdate(userId, {
      $pull: { enrolledCourses: enrollment.courseId },
    });

    res.status(200).json({
      message: "Enrollment canceled successfully",
      enrollment,
    });
  } catch (err: any) {
    console.error("Error canceling enrollment:", err);
    res
      .status(500)
      .json({ message: err.message || "Failed to cancel enrollment" });
  }
};

export const checkEnrollment = async (req: AuthRequest, res: Response) => {
  try {
    const { courseId } = req.params;
    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      return res.status(200).json({ isEnrolled: false });
    }

    const enrollment = await Enrollment.findOne({
      userId,
      courseId,
      status: { $ne: "dropped" },
    });

    res.status(200).json({
      isEnrolled: !!enrollment,
      enrollment: enrollment || null,
    });
  } catch (err: any) {
    console.error("Error checking enrollment:", err);
    res
      .status(500)
      .json({ message: err.message || "Failed to check enrollment" });
  }
};

export const getAllEnrollments = async (req: AuthRequest, res: Response) => {
  try {
    const { userId, courseId, status, paymentStatus } = req.query;

    const filter: any = {};
    if (userId) filter.userId = userId;
    if (courseId) filter.courseId = courseId;
    if (status) filter.status = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;

    const enrollments = await Enrollment.find(filter)
      .populate("userId", "name email avatarUrl role")
      .populate(
        "courseId",
        "title description thumbnailUrl level durationHours price"
      )
      .sort({ enrolledAt: -1 });

    res.status(200).json({ enrollments });
  } catch (err: any) {
    console.error("Error fetching all enrollments:", err);
    res
      .status(500)
      .json({ message: err.message || "Failed to fetch enrollments" });
  }
};

export const getEnrollmentById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id || req.user?.id;
    const userRole = req.user?.role;

    const enrollment = await Enrollment.findById(id)
      .populate("userId", "name email avatarUrl role major skills")
      .populate({
        path: "courseId",
        select:
          "title description thumbnailUrl level durationHours price category instructorId",
        populate: {
          path: "instructorId",
          select: "name email avatarUrl",
        },
      });

    if (!enrollment) {
      return res.status(404).json({ message: "Enrollment not found" });
    }

    // Allow access if user is admin, instructor, or the owner of the enrollment
    const isAdmin = userRole === "admin";
    const isInstructor = userRole === "instructor";
    // Handle both populated and non-populated userId
    const enrollmentUserId = enrollment.userId._id 
      ? enrollment.userId._id.toString() 
      : enrollment.userId.toString();
    const isOwner = enrollmentUserId === userId.toString();

    if (!isAdmin && !isInstructor && !isOwner) {
      return res.status(403).json({
        message: "You are not authorized to view this enrollment",
      });
    }

    res.status(200).json({ enrollment });
  } catch (err: any) {
    console.error("Error fetching enrollment:", err);
    res
      .status(500)
      .json({ message: err.message || "Failed to fetch enrollment details" });
  }
};

export const updateEnrollment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { progressPercent, status, score, certificateUrl, paymentStatus } =
      req.body;
    const user = req.user;

    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const enrollment = await Enrollment.findById(id);
    if (!enrollment) {
      return res.status(404).json({ message: "Enrollment not found" });
    }

    const course = await Course.findById(enrollment.courseId);
    const isAdmin = user.role === "admin";
    const isInstructor =
      course?.instructorId.toString() === user._id.toString();

    if (!isAdmin && !isInstructor) {
      return res
        .status(403)
        .json({ message: "You are not authorized to update this enrollment" });
    }

    if (progressPercent !== undefined)
      enrollment.progressPercent = progressPercent;

    if (status !== undefined) {
      enrollment.status = status;
      if (status === "completed" && !enrollment.completedAt) {
        enrollment.completedAt = new Date();
      }
    }

    if (score !== undefined) enrollment.score = score;
    if (certificateUrl !== undefined)
      enrollment.certificateUrl = certificateUrl;
    if (paymentStatus !== undefined) enrollment.paymentStatus = paymentStatus;

    await enrollment.save();

    const updatedEnrollment = await Enrollment.findById(id)
      .populate("userId", "name email avatarUrl")
      .populate("courseId", "title description thumbnailUrl");

    res.status(200).json({
      message: "Enrollment updated successfully",
      enrollment: updatedEnrollment,
    });
  } catch (err: any) {
    console.error("Error updating enrollment:", err);
    res
      .status(500)
      .json({ message: err.message || "Failed to update enrollment" });
  }
};

export const updateLessonProgress = async (req: AuthRequest, res: Response) => {
  try {
    const { lessonId } = req.params;
    const { completed } = req.body;
    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }

    const courseId = lesson.courseId;

    // 1. Find enrollment
    const enrollment = await Enrollment.findOne({ userId, courseId });
    if (!enrollment) {
      return res.status(403).json({
        message: "User is not enrolled in this course",
      });
    }

    // 2. Update completed lessons
    const lessonIdStr = lessonId;

    if (completed) {
      if (
        !enrollment.completedLessons.some((id) => id.toString() === lessonId)
      ) {
        enrollment.completedLessons.push(new Types.ObjectId(lessonId));
      }
    } else {
      enrollment.completedLessons = enrollment.completedLessons.filter(
        (id) => id.toString() !== lessonIdStr
      );
    }

    // 3. Recalculate progress percentage
    const totalLessons = await Lesson.countDocuments({ courseId });
    enrollment.progressPercent =
      totalLessons === 0
        ? 0
        : Math.round((enrollment.completedLessons.length / totalLessons) * 100);

    await enrollment.save();

    res.status(200).json({
      message: "Progress updated successfully",
      completedLessons: enrollment.completedLessons,
      progressPercent: enrollment.progressPercent,
    });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({
      message: err.message || "Failed to update progress",
    });
    const enrollmentSchema = new Schema<IEnrollment>(
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        courseId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Course",
          required: true,
        },
        enrolledAt: { type: Date, default: Date.now },
        completedAt: { type: Date },
        paymentStatus: {
          type: String,
          enum: ["pending", "paid", "refunded"],
          default: "pending",
        },
        score: { type: Number, min: 0, max: 100 },
        certificateUrl: { type: String },
        status: {
          type: String,
          enum: ["active", "completed", "dropped"],
          default: "active",
        },
        completedLessons: [{ type: Schema.Types.ObjectId, ref: "Lesson" }],
        progressPercent: { type: Number, default: 0, min: 0, max: 100 },
      },
      { timestamps: true }
    );
  }
};

export const getUserCourseProgress = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const { courseId } = req.params;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const enrollment = await Enrollment.findOne({
      userId,
      courseId,
    });

    res.status(200).json({
      completedLessons: enrollment?.completedLessons || [],
      progressPercent: enrollment?.progressPercent || 0,
    });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({
      message: "Failed to fetch course progress",
    });
  }
};
