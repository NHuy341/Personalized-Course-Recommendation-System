import { Request, Response } from "express";
import Course from "../../../../shared/models/Course";

export const getCourses = async (req: Request, res: Response) => {
  try {
    const {
      category,
      level,
      minDuration,
      maxDuration,
      minPrice,
      maxPrice,
      minRating,
    } = req.query;

    const filter: any = {};

    if (category) filter.category = category;
    if (level) filter.level = level;

    if (minDuration || maxDuration) {
      filter.durationHours = {
        ...(minDuration ? { $gte: Number(minDuration) } : {}),
        ...(maxDuration ? { $lte: Number(maxDuration) } : {}),
      };
    }

    if (minPrice || maxPrice) {
      filter.price = {
        ...(minPrice ? { $gte: Number(minPrice) } : {}),
        ...(maxPrice ? { $lte: Number(maxPrice) } : {}),
      };
    }

    if (minRating) filter.ratingAvg = { $gte: Number(minRating) };

    const courses = await Course.find(filter).sort({ createdAt: -1 });

    res.status(200).json(courses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch courses" });
  }
};

export const createCourse = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;


    const instructorId = req.body.instructorId || null;

    const newCourse = new Course({
      ...req.body,
      instructorId: instructorId || undefined,
    });

    await newCourse.save();
    res.status(201).json(newCourse);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getCourseById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const course = await Course.findById(id);

    if (!course) {
      res.status(404).json({ message: "Course not found" });
      return;
    }

    res.status(200).json(course);
  } catch (err: any) {
    console.error("Error fetching course by ID:", err);
    res.status(500).json({ message: "Failed to retrieve course details" });
  }
};

export const updateCourse = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const course = await Course.findById(id);
    if (!course) {
      res.status(404).json({ message: "Course not found" });
      return;
    }

    const updated = await Course.findByIdAndUpdate(id, req.body, {
      new: true,
    });

    res.status(200).json(updated);
  } catch (err: any) {
    console.error("Error updating course:", err);
    res.status(500).json({ message: "Failed to update course" });
  }
};

export const deleteCourse = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const course = await Course.findById(id);
    if (!course) {
      res.status(404).json({ message: "Course not found" });
      return;
    }

    await Course.findByIdAndDelete(id);
    res.status(200).json({ message: "Course deleted successfully" });
  } catch (err: any) {
    console.error("Error deleting course:", err);
    res.status(500).json({ message: "Failed to delete course" });
  }
};

export const assignCourse = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { instructorId } = req.body;

    if (!instructorId) {
      return res.status(400).json({ message: "Instructor ID is required" });
    }

    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const User = (await import("../../../../shared/models/User")).default;
    const instructor = await User.findById(instructorId);
    
    if (!instructor) {
      return res.status(404).json({ message: "Instructor not found" });
    }

    if (instructor.role !== "instructor") {
      return res.status(400).json({ message: "User is not an instructor" });
    }

    course.instructorId = instructorId;
    await course.save();

    res.status(200).json({
      message: "Course assigned successfully",
      course,
    });
  } catch (err: any) {
    console.error("Error assigning course:", err);
    res.status(500).json({ message: "Failed to assign course" });
  }
};

export const getCoursesForAssignment = async (req: Request, res: Response) => {
  try {
    const courses = await Course.find()
      .populate("instructorId", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({ courses });
  } catch (err: any) {
    console.error("Error fetching courses for assignment:", err);
    res.status(500).json({ message: "Failed to fetch courses" });
  }
};
