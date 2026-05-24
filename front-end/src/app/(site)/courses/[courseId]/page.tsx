"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import Loader from "@/components/Common/Loader";
import Breadcrumb from "@/components/Common/Breadcrumb";
import ReviewSection from "@/components/ReviewSection/ReviewSection";

type Lesson = {
  _id: string;
  courseId: string;
  title: string;
  orderIndex?: number;
  durationMinutes?: number;
};

type Course = {
  _id: string;
  title: string;
  description: string;
  level: string;
  category?: string;
  price: number;
  durationHours: number;
  ratingAvg: number;
  totalEnrollments: number;
  thumbnailUrl?: string;
  instructorId?: string;
};

export default function CourseDetailPage() {
  const { courseId } = useParams();
  const router = useRouter();

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [role, setRole] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [isEnrolled, setIsEnrolled] = useState(false);
  const [checkingEnroll, setCheckingEnroll] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [isReviewUpdated, setIsReviewUpdated] = useState(false);
  const [enrollmentStatus, setEnrollmentStatus] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null);
  const [enrollmentId, setEnrollmentId] = useState<string | null>(null);

  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [updatingLesson, setUpdatingLesson] = useState<{
    [lessonId: string]: boolean;
  }>({});

  const progressPercent =
    lessons.length === 0
      ? 0
      : Math.round((completedLessons.length / lessons.length) * 100);

  const isCourseInstructor = course?.instructorId === userId;

  const canManageCourse = role === "admin";
  const canManageLessons = role === "admin" || (role === "instructor" && isCourseInstructor);

  // --- Fetch course info ---
  const fetchCourse = useCallback(async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/courses/${courseId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Failed to load course");
      setCourse(data);
    } catch (err: any) {
      toast.error(err.message || "Error loading course");
    }
  }, [courseId]);

  // --- Fetch lessons ---
  const fetchLessons = useCallback(async () => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/lessons/course/${courseId}`,
        { credentials: "include" }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Failed to load lessons");
      setLessons(Array.isArray(data) ? data : []);
    } catch (err: any) {
      toast.error(err.message || "Error loading lessons list");
    }
  }, [courseId]);

  // --- Fetch user info ---
  const fetchUserRole = useCallback(async () => {
    try {
      const res = await fetch("http://localhost:5000/api/users/me", {
        credentials: "include",
      });
      const data = await res.json();
      setRole(data?.user?.role || null);
      setUserId(data?.user?.id || data?.user?._id || null);
    } catch {
      setRole(null);
      setUserId(null);
    }
  }, []);

  // --- Check enrollment ---
  const checkEnrollment = useCallback(async () => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/enrollments/check/${courseId}`,
        { credentials: "include" }
      );
      const data = await res.json();
      setIsEnrolled(!!data.isEnrolled);

      if (data.isEnrolled && data.enrollment) {
        setEnrollmentStatus(data.enrollment.status);
        setPaymentStatus(data.enrollment.paymentStatus);
        setEnrollmentId(data.enrollment._id);

        try {
          const progressRes = await fetch(
            `http://localhost:5000/api/enrollments/course/${courseId}`,
            { credentials: "include" }
          );

          if (progressRes.ok) {
            const progressData = await progressRes.json();
            setCompletedLessons(progressData.completedLessons || []);
          }
        } catch (err) {
          console.error("Failed to get course progress", err);
        }
      } else {
        setEnrollmentStatus(null);
        setPaymentStatus(null);
        setEnrollmentId(null);
      }
    } catch {
      setIsEnrolled(false);
      setEnrollmentStatus(null);
      setPaymentStatus(null);
      setEnrollmentId(null);
    } finally {
      setCheckingEnroll(false);
    }
  }, [courseId]);

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      const res = await fetch("http://localhost:5000/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ courseId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Enrollment failed");

      toast.success("Course enrolled successfully 🎉");
      setIsEnrolled(true);
      
      // Update enrollment status and payment status
      if (data.enrollment) {
        setEnrollmentStatus(data.enrollment.status);
        setPaymentStatus(data.enrollment.paymentStatus);
        setEnrollmentId(data.enrollment._id);
      }

      // Fetch completed lessons ngay sau khi enroll
      const progressRes = await fetch(
        `http://localhost:5000/api/enrollments/course/${courseId}`,
        { credentials: "include" }
      );
      const progressData = await progressRes.json();
      setCompletedLessons(progressData.completedLessons || []);
    } catch (err: any) {
      toast.error(err.message || "Failed to enroll in course");
    } finally {
      setEnrolling(false);
    }
  };

  // --- Delete lesson ---
  const handleDeleteLesson = async (lessonId: string) => {
    if (!confirm("Are you sure you want to delete this lesson?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/lessons/${lessonId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Failed to delete lesson");
      toast.success("Lesson deleted successfully");
      await fetchLessons();
    } catch (err: any) {
      toast.error(err.message || "Error deleting lesson");
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm("Are you sure you want to delete this course?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/courses/${courseId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Failed to delete course");
      toast.success("Course deleted successfully");
      await fetchLessons();
    } catch (err: any) {
      toast.error(err.message || "Error deleting course");
    }
  };

  useEffect(() => {
    if (!courseId) return;
    setLoading(true);
    Promise.all([
      fetchCourse(),
      fetchLessons(),
      fetchUserRole(),
      checkEnrollment(),
    ]).finally(() => setLoading(false));
  }, [courseId, isEnrolled, isReviewUpdated]);

  if (!course)
    return (
      <div className="container mx-auto px-4 py-20 text-center text-gray-600">
        Course not found.
      </div>
    );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-r from-[#0F172A] to-[#1E293B] flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="border border-slate-700">
      <div className="bg-gradient-to-r from-[#0F172A] to-[#1E293B] text-gray-100">
        <Breadcrumb pageName="Lessons" />
      </div>

      <div className="w-full px-4 py-10 bg-gradient-to-r from-[#0F172A] to-[#1E293B] text-gray-100">
        {/* --- Course Info --- */}
        <div className="mb-4 flex flex-col md:flex-row gap-6 items-start">
          {course.thumbnailUrl && (
            <img
              src={course.thumbnailUrl}
              alt={course.title}
              className="w-full md:w-48 lg:w-64 h-auto object-contain rounded-lg"
            />
          )}

          <div className="flex-1">
            <h1 className="text-3xl font-bold text-white mb-2">
              {course.title}
            </h1>
            <p className="text-gray-300 mb-2">
              Description: {course.description}
            </p>
            <div className="text-sm text-gray-400 flex flex-wrap gap-3">
              <span>Level: {course.level}</span>
              <span>Category: {course.category}</span>
              <span>Price: {course.price.toLocaleString()}$</span>
            </div>
            {isEnrolled && (
              <div className="mt-2 text-sm text-green-400">
                Progress: {progressPercent}%
              </div>
            )}
          </div>
          {canManageCourse && (
            <>
              <Link
                href={`/courses/${courseId}/edit`}
                className="px-3 py-1 rounded-md border border-blue-600 text-blue-400 hover:bg-blue-700"
              >
                Edit
              </Link>
              <button
                onClick={async () => {
                  await handleDeleteCourse(course._id);
                  router.push("/courses");
                }}
                className="px-3 py-1 rounded-md border border-red-600 text-red-400 hover:bg-red-700"
              >
                Delete
              </button>
            </>
          )}
        </div>
        {course.ratingAvg !== undefined && (
          <div className="flex items-center gap-2 mb-4">
            {/* Stars */}
            <div className="flex items-center">
              {Array.from({ length: 5 }).map((_, i) => (
                <span
                  key={i}
                  className={
                    i < Math.round(course.ratingAvg)
                      ? "text-yellow-400 text-lg"
                      : "text-gray-500 text-lg"
                  }
                >
                  ★
                </span>
              ))}
            </div>

            {/* Rating number */}
            <span className="text-yellow-400 font-semibold">
              {course.ratingAvg.toFixed(1)}
            </span>
          </div>
        )}
        {/* --- Enroll button --- */}
        {role !== "admin" && !isCourseInstructor && (
          <div className="my-4 flex gap-3">
            {checkingEnroll ? (
              <button
                disabled
                className="px-6 py-2 rounded-lg bg-gray-600 text-gray-300 cursor-not-allowed"
              >
                Checking
              </button>
            ) : isEnrolled ? (
              <>
                {enrollmentStatus === "pending" && paymentStatus === "pending" && course.price > 0 ? (
                  <>
                    <button
                      disabled
                      className="px-6 py-2 rounded-lg bg-yellow-600 text-white cursor-default"
                    >
                      Pending Payment
                    </button>
                    {enrollmentId && (
                      <Link
                        href={`/payment?enrollmentId=${enrollmentId}`}
                        className="px-6 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white"
                      >
                        Pay Now
                      </Link>
                    )}
                  </>
                ) : (
                  <button
                    disabled
                    className="px-6 py-2 rounded-lg bg-green-600 text-white cursor-default"
                  >
                    Enrolled
                  </button>
                )}
              </>
            ) : (
              <button
                onClick={handleEnroll}
                disabled={enrolling}
                className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60"
              >
                {enrolling ? "Enrolling..." : "Enroll Course"}
              </button>
            )}
          </div>
        )}

        {/* --- Lessons --- */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-white">Lessons List</h2>
          {canManageLessons && (
            <button
              onClick={() => router.push(`/courses/${courseId}/add-lesson`)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Add new lesson
            </button>
          )}
        </div>

        {lessons.length === 0 ? (
          <div className="border rounded-xl p-6 bg-gray-800 text-gray-400">
            No lessons in this course.
            {canManageLessons && (
              <div className="mt-4">
                <button
                  onClick={() => router.push(`/courses/${courseId}/add-lesson`)}
                  className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
                >
                  Add the first lesson
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lessons
              .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
              .map((lesson) => (
                <div
                  key={lesson._id}
                  className="p-4 border rounded-xl shadow-sm hover:shadow-md bg-gray-800 transition flex flex-col justify-between"
                >
                  <div>
                    <h3 className="font-semibold text-lg mb-2 text-white">
                      {lesson.orderIndex ? `${lesson.orderIndex}. ` : ""}
                      {lesson.title}
                    </h3>
                    {lesson.durationMinutes && (
                      <p className="text-gray-400 text-sm mb-2">
                        ⏱ {lesson.durationMinutes} mins
                      </p>
                    )}
                  </div>

                  {/* --- Checkbox Mark as Complete --- */}
                  {isEnrolled && enrollmentStatus === "active" && (paymentStatus === "paid" || course.price === 0) && (
                    <div className="flex items-center gap-2 mb-2">
                      <input
                        type="checkbox"
                        checked={completedLessons.includes(lesson._id)}
                        disabled={updatingLesson[lesson._id]}
                        onChange={async (e) => {
                          const completed = e.target.checked;

                          setUpdatingLesson((prev) => ({
                            ...prev,
                            [lesson._id]: true,
                          }));

                          try {
                            const res = await fetch(
                              `http://localhost:5000/api/enrollments/lesson/${lesson._id}`,
                              {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                credentials: "include",
                                body: JSON.stringify({ completed }),
                              }
                            );

                            const data = await res.json();
                            if (!res.ok) {
                              throw new Error(data.message || "Update failed");
                            }

                            setCompletedLessons(data.completedLessons);
                          } catch (err: any) {
                            toast.error(
                              err.message || "Failed to update lesson"
                            );
                          } finally {
                            setUpdatingLesson((prev) => ({
                              ...prev,
                              [lesson._id]: false,
                            }));
                          }
                        }}
                        className="w-5 h-5 accent-green-500"
                      />
                      <label className="text-gray-300 text-sm">Finished</label>
                    </div>
                  )}

                  <div className="mt-3 flex items-center gap-2">
                    {(canManageLessons || 
                      (isEnrolled && enrollmentStatus === "active" && (paymentStatus === "paid" || course.price === 0))) ? (
                      <Link
                        href={`/lesson/${lesson._id}`}
                        className="px-3 py-1 rounded-md border border-gray-600 hover:bg-gray-700 text-gray-200"
                      >
                        Explore
                      </Link>
                    ) : (
                      <button
                        disabled
                        className="px-3 py-1 rounded-md border border-gray-600 text-gray-400 cursor-not-allowed"
                        title={isEnrolled && enrollmentStatus === "pending" ? "Please complete payment to access lessons" : "You need to enroll first"}
                      >
                        Explore
                      </button>
                    )}
                    {canManageLessons && (
                      <>
                        <Link
                          href={`/courses/${courseId}/lessons/${lesson._id}/edit`}
                          className="px-3 py-1 rounded-md border border-blue-600 text-blue-400 hover:bg-blue-700"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDeleteLesson(lesson._id)}
                          className="px-3 py-1 rounded-md border border-red-600 text-red-400 hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
          </div>
        )}

        <ReviewSection
          courseId={String(courseId)}
          role={role}
          userId={userId}
          setIsReviewUpdated={setIsReviewUpdated}
        />
      </div>
    </div>
  );
}
