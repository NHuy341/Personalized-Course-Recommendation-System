import express from "express";
import {
    getAllMajors,
    createMajor,
    updateMajor,
    deleteMajor,
    getAllSkills,
    createSkill,
    updateSkill,
    deleteSkill,
} from "../controllers/metadataController";
import { authMiddleware, authorizeRole } from "../../../../shared/middleware/authMiddleware";

const router = express.Router();

router.get("/majors", getAllMajors);
router.post("/majors", authMiddleware, authorizeRole(["admin"]), createMajor);
router.put("/majors/:id", authMiddleware, authorizeRole(["admin"]), updateMajor);
router.delete("/majors/:id", authMiddleware, authorizeRole(["admin"]), deleteMajor);

router.get("/skills", getAllSkills);
router.post("/skills", authMiddleware, authorizeRole(["admin"]), createSkill);
router.put("/skills/:id", authMiddleware, authorizeRole(["admin"]), updateSkill);
router.delete("/skills/:id", authMiddleware, authorizeRole(["admin"]), deleteSkill);

export default router;

