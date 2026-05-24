import express from "express";
import { getRecommendationsHandler } from "../controllers/recommendationController";

const router = express.Router();

router.get("/:userId", getRecommendationsHandler);

export default router;
