"use client";
import React, { useEffect, useState, ChangeEvent, useCallback } from "react";
import Breadcrumb from "@/components/Common/Breadcrumb";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface User {
  id?: string;
  _id?: string;
  email: string;
  name: string;
  role: string;
}

interface Course {
  _id: string;
  title: string;
  description: string;
  category: string;
  level: string;
  price: number;
  ratingAvg: number;
  durationHours: number;
  thumbnailUrl?: string;
  instructorId?: string;
  score?: number;
}

interface Enrollment {
  courseId: Course;
  status: string;
  progressPercent: number;
}

interface Recommendation {
  courseId: string;
  score: number;
}

interface Major {
  _id: string;
  name: string;
}

const CoursesPage = () => {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);

  const [courses, setCourses] = useState<Course[]>([]);

  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);

  const [onlyEnrolled, setOnlyEnrolled] = useState(false);

  const [onlyRecommended, setOnlyRecommended] = useState(false);
  const [recommendedCourses, setRecommendedCourses] = useState<Course[]>([]);

  const [majors, setMajors] = useState<Major[]>([]);

  const [filters, setFilters] = useState({
    category: "",
    level: "",
    minPrice: "",
    maxPrice: "",
  });

  const fetchUser = async () => {
    const res = await fetch("http://localhost:5000/api/users/me", {
      credentials: "include",
    });
    const data = await res.json();
    setUser(data.user);
  };

  const fetchCourses = async () => {
    const params = new URLSearchParams(
      Object.entries(filters).filter(([_, v]) => v)
    ).toString();

    const res = await fetch(`http://localhost:5000/api/courses?${params}`);
    const data = await res.json();
    setCourses(data.courses || data); // depends on API
  };

  const fetchEnrollments = async () => {
    const res = await fetch(`http://localhost:5000/api/enrollments/me`, {
      credentials: "include",
    });
    const data = await res.json();
    setEnrollments(data.enrollments || []);
  };

  const fetchRecommendedCourses = async (
    userId: string = user?._id as string
  ) => {
    if (!userId) return;

    try {
      // 1️⃣ Fetch recommendation IDs + score
      const recRes = await fetch(
        `http://localhost:5000/api/recommendations/${userId}`,
        { credentials: "include" }
      );
      const recData = await recRes.json();
      const recommendations: Recommendation[] = recData.recommendations || [];
      if (!recommendations.length) {
        setRecommendedCourses([]);
        return;
      }

      console.log("Recommendations raw:", recommendations);

      // 2️⃣ Fetch course details in 1 request
      const ids = recommendations.map((r) => r.courseId).join(",");
      const courseRes = await fetch(
        `http://localhost:5000/api/courses?ids=${ids}`
      );
      const courseData = await courseRes.json();
      const courses: Course[] = courseData.courses || courseData;

      // 3️⃣ Get list of enrolled courseIds
      const enrolledCourseIds = enrollments.map((e) => e.courseId._id);

      // 4️⃣ Merge score + filter out enrolled courses
      const coursesWithScore = courses
        .map((c) => {
          const rec = recommendations.find((r) => r.courseId === c._id);
          return { ...c, score: rec?.score };
        })
        .filter((c) => !enrolledCourseIds.includes(c._id)); // remove enrolled

      // 5️⃣ Sort descending by score
      coursesWithScore.sort((a, b) => (b.score || 0) - (a.score || 0));

      setRecommendedCourses(coursesWithScore);
      console.log("Recommended Courses:", coursesWithScore);
    } catch (error) {
      console.error("Fetch recommended error:", error);
      setRecommendedCourses([]);
    } finally {
    }
  };

  const fetchMajors = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/metadata/majors");
      const data = await res.json();
      setMajors(data.majors || []);
    } catch (error) {
      console.error("Failed to fetch majors:", error);
    }
  };

  useEffect(() => {
    fetchUser();
    fetchEnrollments();
    fetchCourses();
    fetchMajors();
  }, []);

  useEffect(() => {
    fetchRecommendedCourses();
  }, [onlyRecommended]);

  const canManage = user?.role === "admin";

  const enrolledCourseIds = enrollments
    .filter((e) => e.status === "active")
    .map((e) => e.courseId._id);

  const displayedCourses = onlyRecommended
    ? recommendedCourses.filter((c) => !enrolledCourseIds.includes(c._id))
    : onlyEnrolled
    ? courses.filter((c) => enrolledCourseIds.includes(c._id))
    : courses;

  const handleFilter = () => fetchCourses();

  const handleChange = (
    e: ChangeEvent<HTMLSelectElement | HTMLInputElement>
  ) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="border-b border-slate-700">
      <div className="bg-gradient-to-r from-[#0F172A] to-[#1E293B]">
        <Breadcrumb pageName="Courses" />
      </div>

      <div className="container mx-auto px-4 py-8 bg-gradient-to-r from-[#0F172A] to-[#1E293B] text-gray-100">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4 mx-4">
          {/* --- Filter Section --- */}
          <div className="mb-6 flex flex-wrap gap-3 items-center rounded-xl">
            {/* Category */}
            <select
              name="category"
              value={filters.category}
              onChange={handleChange}
              className="bg-slate-900 border border-slate-600 text-slate-200 rounded-lg px-3 py-2
               focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Categories</option>
              {majors.map((major) => (
                <option key={major._id} value={major.name}>
                  {major.name}
                </option>
              ))}
            </select>

            {/* Level */}
            <select
              name="level"
              value={filters.level}
              onChange={handleChange}
              className="bg-slate-900 border border-slate-600 text-slate-200 rounded-lg px-3 py-2
               focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            {/* Min Price */}
            <input
              type="number"
              min={0}
              name="minPrice"
              placeholder="Min Price"
              value={filters.minPrice || ""}
              onChange={handleChange}
              className="w-28 bg-slate-900 border border-slate-600 text-slate-200 rounded-lg px-3 py-2
               focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            {/* Max Price */}
            <input
              type="number"
              min={0}
              name="maxPrice"
              placeholder="Max Price"
              value={filters.maxPrice || ""}
              onChange={handleChange}
              className="w-28 bg-slate-900 border border-slate-600 text-slate-200 rounded-lg px-3 py-2
               focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            {/* Apply */}
            <button
              onClick={handleFilter}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg
               hover:bg-blue-600 transition"
            >
              Apply
            </button>
          </div>

          <div className="mb-6 flex flex-wrap items-center gap-4">
            {/* --- Show Enrolled Only --- */}
            {!canManage && (
              <label
                className="
                  flex items-center gap-2 cursor-pointer font-semibold
                  px-3 py-2 rounded-lg
                  hover:bg-blue-500
                  transition-colors duration-200
                  select-none
                  hover:shadow-lg"
              >
                <input
                  type="checkbox"
                  checked={onlyEnrolled}
                  onChange={(e) => {
                    setOnlyEnrolled(e.target.checked);

                    if (e.target.checked) setOnlyRecommended(false);
                  }}
                  className="accent-yellow-400 w-5 h-5"
                />
                <span className="flex items-center gap-1 text-sm">
                  Show Enrolled Only
                </span>
              </label>
            )}

            {/* --- Recommended --- */}
            {!canManage && user && (
              <label
                className="
                  flex items-center gap-2 cursor-pointer
                  font-semibold
                  px-3 py-2 rounded-lg
                  hover:bg-blue-500
                  transition-colors duration-200
                  select-none
                  hover:shadow-lg"
              >
                <input
                  type="checkbox"
                  checked={onlyRecommended}
                  onChange={(e) => {
                    setOnlyRecommended(e.target.checked);

                    // If Recommended is enabled, disable Show Enrolled
                    if (e.target.checked) setOnlyEnrolled(false);
                  }}
                  className="accent-yellow-400 w-5 h-5"
                />
                <span className="flex items-center gap-1 text-sm">
                  Top pick for you{" "}
                  <span className="text-yellow-400 animate-bounce">🌟</span>
                </span>
              </label>
            )}

            {/* --- Total courses --- */}
            <span className="ml-auto text-sm text-slate-400 font-medium">
              Total:{" "}
              <span className="text-white font-semibold">
                {onlyEnrolled
                  ? enrollments.length
                  : onlyRecommended
                  ? recommendedCourses.length
                  : courses.length}
              </span>
            </span>

            {/* --- Add Course (Admin) --- */}
            {canManage && (
              <button
                onClick={() => router.push(`/courses/add`)}
                className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition"
              >
                Add Course
              </button>
            )}
          </div>
        </div>

        <Link
          href={"/courses/my-courses"}
          className="text-sky-400 text-lg font-medium hover:tracking-widest duration-500 justify-end flex mb-4"
        >
          My progress learning&nbsp;&gt;&nbsp;
        </Link>

        {/* --- Course Grid --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedCourses.map((course) => (
            <div
              key={course._id}
              onClick={() => router.push(`/courses/${course._id}`)}
              className="bg-slate-800 border border-slate-700 rounded-xl p-4 cursor-pointer hover:border-slate-600 transition"
            >
              {course.thumbnailUrl && (
                <img
                  src={course.thumbnailUrl}
                  alt={course.title}
                  className="w-full h-40 object-cover rounded-lg mb-3"
                />
              )}

              <h3 className="font-semibold text-lg mb-1 text-white">
                {course.title}
              </h3>
              <p className="text-slate-400 text-sm line-clamp-2 mb-2">
                {course.description || "No description"}
              </p>

              <div className="flex justify-between items-center text-sm text-slate-400 mb-1">
                <span>{course.level}</span>
                <span className="font-semibold text-sky-400">
                  {course.price}$
                </span>
              </div>

              <div className="text-yellow-400 text-sm">
                ⭐ {course.ratingAvg?.toFixed(1) || "0.0"}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CoursesPage;
