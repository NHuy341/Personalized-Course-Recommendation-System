import { Request, Response } from "express";
import { getCourseRecommendations } from "../services/recommendationService";

export const getRecommendationsHandler = async (
  req: Request,
  res: Response
) => {
  try {
    const { userId } = req.params;

    const recommendations = await getCourseRecommendations(userId, 5);

    return res.json({
      ...recommendations,
    });
  } catch (error: any) {
    return res.status(500).json({
      message: error.message || "Recommendation failed",
    });
  }
};
