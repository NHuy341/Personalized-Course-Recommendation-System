import express from "express";
import { getMe, updateMe, getAllUsers, updateUser, deleteUser, getCourseStudents, getInstructorsWithCourses, getInstructors } from "../controllers/userController";
import { authMiddleware, authorizeRole } from "../../../../shared/middleware/authMiddleware";

const router = express.Router();

router.get("/me", authMiddleware, getMe);
router.put("/me", authMiddleware, updateMe);

router.get("/", authMiddleware, authorizeRole(["admin"]), getAllUsers);
router.put("/:id", authMiddleware, authorizeRole(["admin"]), updateUser);
router.delete("/:id", authMiddleware, authorizeRole(["admin"]), deleteUser);

router.get("/course/:courseId/students", authMiddleware, authorizeRole(["admin"]), getCourseStudents);
router.get("/instructors/courses", authMiddleware, authorizeRole(["admin"]), getInstructorsWithCourses);
router.get("/instructors", authMiddleware, authorizeRole(["admin"]), getInstructors);

export default router;

