import {
  buildCourseText,
  buildUserProfileText,
  recommendCourses,
} from "../utils/recommendationUtils";
import Course from "../../../../shared/models/Course";
import Enrollment from "../../../../shared/models/Enrollment";
import User from "../../../../shared/models/User";

// step 1: prepare data (INTERNAL)
async function prepareRecommendationData(userId: string) {
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  const courses = await Course.find();
  const enrollments = await Enrollment.find({ userId });

  const enrolledCourseIds = enrollments.map((e) => e.courseId.toString());

  const courseTexts = courses.map((c) => ({
    id: (c._id as any).toString(),
    text: buildCourseText(c),
  }));

  const userProfileText = buildUserProfileText(user);
  return {
    enrolledCourseIds,
    courseTexts,
    userProfileText,
  };
}
// step 2: get recommendations (PUBLIC)
export async function getCourseRecommendations(userId: string, topK = 5) {
  const { enrolledCourseIds, courseTexts, userProfileText } =
    await prepareRecommendationData(userId);

  const candidates = courseTexts.filter(
    (c) => !enrolledCourseIds.includes(c.id)
  );

  const recommendations = recommendCourses(userProfileText, candidates, topK);

  return {
    recommendations,
  };
}
