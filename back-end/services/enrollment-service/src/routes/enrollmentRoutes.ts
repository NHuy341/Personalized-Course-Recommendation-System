import express from "express";
import {
  enrollCourse,
  getMyEnrollments,
  cancelEnrollment,
  checkEnrollment,
  getAllEnrollments,
  getEnrollmentById,
  updateEnrollment,
  updateLessonProgress,
  getUserCourseProgress,
} from "../controllers/enrollmentController";
import {
  authMiddleware,
  authorizeRole,
} from "../../../../shared/middleware/authMiddleware";

const router = express.Router();

router.get("/me", authMiddleware, getMyEnrollments);
router.get("/check/:courseId", authMiddleware, checkEnrollment);
router.post("/", authMiddleware, enrollCourse);
router.delete("/:enrollmentId", authMiddleware, cancelEnrollment);

router.get("/", authMiddleware, authorizeRole(["admin"]), getAllEnrollments);
router.get("/:id", authMiddleware, getEnrollmentById);
router.put(
  "/:id",
  authMiddleware,
  authorizeRole(["admin", "instructor"]),
  updateEnrollment
);

router.patch("/lesson/:lessonId", authMiddleware, updateLessonProgress);
router.get("/course/:courseId", authMiddleware, getUserCourseProgress);

export default router;
