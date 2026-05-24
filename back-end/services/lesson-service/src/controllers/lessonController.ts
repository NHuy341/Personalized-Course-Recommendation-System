import { Request, Response } from "express";
import Lesson from "../../../../shared/models/Lesson";
import Course from "../../../../shared/models/Course";
import mongoose from "mongoose";

interface AuthRequest extends Request {
  user?: any;
}

export const getLessonsByCourse = async (req: Request, res: Response) => {
  try {
    const { courseId } = req.params;

    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({ message: "Invalid courseId" });
    }

    const lessons = await Lesson.find({ courseId }).sort({
      orderIndex: 1,
      createdAt: 1,
    });

    return res.status(200).json(lessons);
  } catch (err: any) {
    console.error("getLessonsByCourse error:", err);
    return res.status(500).json({ message: "Failed to fetch lesson list" });
  }
};

export const getLessonById = async (req: Request, res: Response) => {
  try {
    const { lessonId } = req.params;

    if (!mongoose.isValidObjectId(lessonId)) {
      return res.status(400).json({ message: "Invalid lessonId" });
    }

    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }

    return res.status(200).json(lesson);
  } catch (err: any) {
    console.error("getLessonById error:", err);
    return res.status(500).json({ message: "Failed to fetch lesson" });
  }
};

export const createLesson = async (req: AuthRequest, res: Response) => {
  try {
    const {
      courseId,
      title,
      contentUrl,
      orderIndex,
      durationMinutes,
      resources,
    } = req.body;
    const user = req.user;

    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!courseId || !title) {
      return res
        .status(400)
        .json({ message: "Course ID and title are required" });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    if (
      user.role === "instructor" &&
      (!course.instructorId || course.instructorId.toString() !== user._id.toString())
    ) {
      return res.status(403).json({
        message: "You are not allowed to create lessons for this course",
      });
    }

    const resourcesFixed = (resources || []).map((r: any) => ({
      name: r.name?.trim() || "",
      url: r.url?.trim() || "",
    }));

    const lesson = new Lesson({
      courseId,
      title,
      description: req.body.description,
      contentUrl,
      videoName: req.body.videoName,
      orderIndex,
      durationMinutes,
      resources: resourcesFixed,
    });

    await lesson.save();

    res.status(201).json(lesson);
  } catch (err: any) {
    console.error("Error creating lesson:", err);
    res.status(500).json({ message: "Failed to create lesson" });
  }
};

export const updateLesson = async (req: AuthRequest, res: Response) => {
  try {
    const { lessonId } = req.params;
    const payload = req.body;
    const user = req.user;

    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }

    const course = await Course.findById(lesson.courseId);
    if (!course) {
      return res.status(404).json({ message: "Associated course not found" });
    }

    if (
      user.role === "instructor" &&
      (!course.instructorId || course.instructorId.toString() !== user._id.toString())
    ) {
      return res
        .status(403)
        .json({ message: "You are not allowed to update this lesson" });
    }

    if (
      user.role === "instructor" &&
      payload.courseId &&
      payload.courseId !== lesson.courseId.toString()
    ) {
      return res.status(403).json({
        message: "You are not allowed to change the course of this lesson",
      });
    }

    const updated = await Lesson.findByIdAndUpdate(
      lessonId,
      { $set: payload },
      { new: true, runValidators: true }
    );

    return res.status(200).json(updated);
  } catch (err: any) {
    console.error("updateLesson error:", err);
    return res.status(500).json({ message: "Failed to update lesson" });
  }
};

export const deleteLesson = async (req: AuthRequest, res: Response) => {
  try {
    const { lessonId } = req.params;
    const user = req.user;

    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }

    const course = await Course.findById(lesson.courseId);
    if (!course) {
      return res.status(404).json({ message: "Associated course not found" });
    }

    if (
      user.role === "instructor" &&
      (!course.instructorId || course.instructorId.toString() !== user._id.toString())
    ) {
      return res
        .status(403)
        .json({ message: "You are not allowed to delete this lesson" });
    }

    await Lesson.findByIdAndDelete(lessonId);

    return res.status(200).json({
      message: "Lesson deleted successfully",
    });
  } catch (err: any) {
    console.error("deleteLesson error:", err);
    return res.status(500).json({ message: "Failed to delete lesson" });
  }
};
