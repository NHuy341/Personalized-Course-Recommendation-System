import express from "express";
import {
  getCourses,
  createCourse,
  getCourseById,
  updateCourse,
  deleteCourse,
  assignCourse,
  getCoursesForAssignment,
} from "../controllers/courseController";
import {
  authMiddleware,
  authorizeRole,
} from "../../../../shared/middleware/authMiddleware";

const router = express.Router();

router.get("/", getCourses);
router.get("/for-assignment", authMiddleware, authorizeRole(["admin"]), getCoursesForAssignment);
router.post(
  "/",
  authMiddleware,
  authorizeRole(["admin"]),
  createCourse
);
router.get("/:id", getCourseById);
router.put(
  "/:id",
  authMiddleware,
  authorizeRole(["admin"]),
  updateCourse
);
router.delete(
  "/:id",
  authMiddleware,
  authorizeRole(["admin"]),
  deleteCourse
);
router.post(
  "/:id/assign",
  authMiddleware,
  authorizeRole(["admin"]),
  assignCourse
);

export default router;
