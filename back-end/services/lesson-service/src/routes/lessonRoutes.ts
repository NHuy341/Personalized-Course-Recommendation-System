import express from "express";
import { 
  getLessonsByCourse, 
  createLesson, 
  updateLesson, 
  deleteLesson, 
  getLessonById 
} from "../controllers/lessonController";
import { 
  authMiddleware, 
  authorizeRole 
} from "../../../../shared/middleware/authMiddleware";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  authorizeRole(["admin", "instructor"]),
  createLesson
);

router.get("/course/:courseId", getLessonsByCourse);

router.get("/:lessonId", getLessonById);

router.put(
  "/:lessonId",
  authMiddleware,
  authorizeRole(["admin", "instructor"]),
  updateLesson
);

router.delete(
  "/:lessonId",
  authMiddleware,
  authorizeRole(["admin", "instructor"]),
  deleteLesson
);

export default router;

