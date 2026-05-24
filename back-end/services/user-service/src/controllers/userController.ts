import { Request, Response } from "express";
import User from "../../../../shared/models/User";
import Enrollment from "../../../../shared/models/Enrollment";
import Course from "../../../../shared/models/Course";

interface AuthRequest extends Request {
  user?: any;
}

export const getAllUsers = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Forbidden: Admin access required" });
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 9;
    const skip = (page - 1) * limit;

    const totalUsers = await User.countDocuments();
    const totalPages = Math.ceil(totalUsers / limit);

    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      users,
      pagination: {
        currentPage: page,
        totalPages,
        totalUsers,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message || "Server error" });
  }
};

export const getMe = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(200).json({ user: null });
    }

    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(200).json({ user: null });
    }

    res.status(200).json({ user });
  } catch (err) {
    console.error("Error in getMe:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateMe = async (req: AuthRequest, res: Response) => {
  try {
    const { name, major, skills, careerGoal } = req.body;
    const user = req.user;

    if (!user) return res.status(401).json({ message: "Not authenticated" });

    user.name = name;
    user.major = major;
    user.skills = skills;
    user.careerGoal = careerGoal;

    await user.save();
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

export const updateUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, email, role, major, careerGoal, skills, bio } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (role !== undefined) {
      if (!["student", "instructor", "admin"].includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }
      user.role = role;
    }
    if (major !== undefined) user.major = major;
    if (careerGoal !== undefined) user.careerGoal = careerGoal;
    if (skills !== undefined) user.skills = skills;
    if (bio !== undefined) user.bio = bio;

    await user.save();
    res.json({
      user: user.toObject({
        transform: (doc, ret) => {
          if ("password" in ret) delete (ret as any).password;
          return ret;
        },
      }),
    });
  } catch (err: any) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Email already exists" });
    }
    res.status(500).json({ message: err.message || "Server error" });
  }
};

export const deleteUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    if (req.user?._id?.toString() === id) {
      return res
        .status(400)
        .json({ message: "Cannot delete your own account" });
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "User deleted successfully" });
  } catch (err: any) {
    res.status(500).json({ message: err.message || "Server error" });
  }
};

export const getCourseStudents = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Forbidden: Admin access required" });
    }

    const { courseId } = req.params;

    if (!courseId) {
      return res.status(400).json({ message: "Course ID is required" });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const enrollments = await Enrollment.find({
      courseId,
      status: { $ne: "dropped" },
    })
      .populate({
        path: "userId",
        select: "name email role major careerGoal avatarUrl createdAt",
        match: { role: "student" },
      })
      .sort({ enrolledAt: -1 });

    const students = enrollments
      .filter(
        (enrollment) =>
          enrollment.userId && (enrollment.userId as any).role === "student"
      )
      .map((enrollment) => ({
        user: enrollment.userId,
        enrollment: {
          enrolledAt: enrollment.enrolledAt,
          progressPercent: enrollment.progressPercent,
          status: enrollment.status,
          paymentStatus: enrollment.paymentStatus,
        },
      }));

    res.json({
      course: {
        _id: course._id,
        title: course.title,
        description: course.description,
      },
      students,
      total: students.length,
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message || "Server error" });
  }
};

export const getInstructorsWithCourses = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (req.user?.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Forbidden: Admin access required" });
    }

    const instructors = await User.find({ role: "instructor" })
      .select("-password")
      .sort({ createdAt: -1 });

    const instructorsWithCourses = await Promise.all(
      instructors.map(async (instructor) => {
        const courses = await Course.find({ instructorId: instructor._id })
          .select(
            "title description level price totalEnrollments thumbnailUrl category createdAt"
          )
          .sort({ createdAt: -1 });

        return {
          instructor: {
            _id: instructor._id,
            name: instructor.name,
            email: instructor.email,
            major: instructor.major,
            bio: instructor.bio,
            avatarUrl: instructor.avatarUrl,
            createdAt: instructor.createdAt,
          },
          courses,
          totalCourses: courses.length,
          totalEnrollments: courses.reduce(
            (sum, course) => sum + (course.totalEnrollments || 0),
            0
          ),
        };
      })
    );

    res.json({
      instructors: instructorsWithCourses,
      total: instructorsWithCourses.length,
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message || "Server error" });
  }
};

export const getInstructors = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Forbidden: Admin access required" });
    }

    const instructors = await User.find({ role: "instructor" })
      .select("name email major avatarUrl")
      .sort({ name: 1 });

    res.json({ instructors });
  } catch (err: any) {
    res.status(500).json({ message: err.message || "Server error" });
  }
};