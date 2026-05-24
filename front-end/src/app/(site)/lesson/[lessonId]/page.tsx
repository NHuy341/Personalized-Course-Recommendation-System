"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import Loader from "@/components/Common/Loader";

type Resource = {
  name: string;
  url: string;
};

type Lesson = {
  _id: string;
  courseId: string;
  title: string;
  description?: string;
  contentUrl?: string;
  videoName?: string;
  orderIndex?: number;
  durationMinutes?: number;
  resources?: Resource[];
};

type Course = {
  _id: string;
  title: string;
  price?: number;
};

type User = {
  id: string;
  email: string;
  name: string;
  role: string;
};

export default function LessonViewPage() {
  const { lessonId } = useParams();
  const router = useRouter();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null);
  const [enrollmentStatus, setEnrollmentStatus] = useState<string | null>(null);
  const [enrollmentId, setEnrollmentId] = useState<string | null>(null);
  const [coursePrice, setCoursePrice] = useState<number>(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // fetch current user
        const resUser = await fetch("http://localhost:5000/api/users/me", {
          credentials: "include",
        });
        const userData = await resUser.json();

        if (!userData?.user) {
          try {
            localStorage.setItem("postLoginRedirect", window.location.pathname);
          } catch {}

          window.dispatchEvent(new Event("auth:open-login"));

          toast("Please log in to view the lesson");
          setLoading(false);
          return;
        }

        setRole(userData.user.role);

        // fetch lesson
        const resLesson = await fetch(
          `http://localhost:5000/api/lessons/${lessonId}`
        );
        const lessonData = await resLesson.json();

        if (!resLesson.ok)
          throw new Error(lessonData?.message || "Failed to load lesson");

        setLesson(lessonData);

        // fetch course (if available)
        if (lessonData?.courseId) {
          const resCourse = await fetch(
            `http://localhost:5000/api/courses/${lessonData.courseId}`
          );
          const courseData = await resCourse.json();
          if (resCourse.ok) {
            setCourse(courseData);

            // Check enrollment and payment status
            setCoursePrice(courseData.price || 0);
            const enrollRes = await fetch(
              `http://localhost:5000/api/enrollments/check/${lessonData.courseId}`,
              { credentials: "include" }
            );
            const enrollData = await enrollRes.json();

            if (enrollData.isEnrolled && enrollData.enrollment) {
              setIsEnrolled(true);
              setPaymentStatus(enrollData.enrollment.paymentStatus);
              setEnrollmentStatus(enrollData.enrollment.status);
              setEnrollmentId(enrollData.enrollment._id);
            }
          }
        }
      } catch (e: any) {
        toast.error(e?.message || "Error loading lesson data");
      } finally {
        setLoading(false);
      }
    };

    if (lessonId) fetchData();
  }, [lessonId, router]);

  if (loading) return <Loader />;

  if (!lesson)
    return (
      <div className="container mx-auto py-20 text-center text-gray-600">
        Lesson not found
      </div>
    );

  const canEdit = role === "admin" || role === "instructor";
  const canAccess =
    canEdit ||
    (isEnrolled && enrollmentStatus === "active" && (paymentStatus === "paid" || course?.price === 0));

  return (
    <div className="w-full px-16 py-10 pt-24 bg-gradient-to-r from-[#0F172A] to-[#1E293B] text-[#E2E8F0] scroll-pt-24">
      {/* --- Header --- */}
      <div className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.push(`/courses/${lesson.courseId || ""}`)}
          className="px-5 py-2 rounded-lg border border-gray-600 text-[#E2E8F0] hover:bg-[#0F172A]/50"
        >
          Back
        </button>

        {canEdit && (
          <Link
            href={`/courses/${lesson.courseId}/lessons/${lesson._id}/edit`}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Edit Lesson
          </Link>
        )}
      </div>

      {/* --- Lesson Info --- */}
      <h1 className="text-3xl font-bold mb-2 text-white">
        {lesson.orderIndex ? `${lesson.orderIndex}. ` : ""}
        {lesson.title}
      </h1>

      {lesson.description && (
        <p className="text-gray-300 mb-3">Main content: {lesson.description}</p>
      )}

      {lesson.durationMinutes && (
        <p className="text-gray-400 mb-3">⏱ {lesson.durationMinutes} minutes</p>
      )}

      {/* --- Access Control --- */}
      {!canAccess && (
        <div className="bg-yellow-900 border border-yellow-700 rounded-lg p-6 mb-6">
          {isEnrolled && enrollmentStatus === "pending" && paymentStatus === "pending" && coursePrice > 0 ? (
            <>
              <p className="text-yellow-200 mb-4">
                You have enrolled in the course but haven't paid yet. Please
                complete payment to access this lesson.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                {enrollmentId && (
                  <Link
                    href={`/payment?enrollmentId=${enrollmentId}`}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition text-center"
                  >
                    Pay Now
                  </Link>
                )}
                <Link
                  href={`/courses/${lesson.courseId}`}
                  className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg transition text-center"
                >
                  Back to Course
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className="text-yellow-200 mb-4">
                You need to enroll and pay for the course to access this lesson.
              </p>
              {lesson.courseId && (
                <Link
                  href={`/courses/${lesson.courseId}`}
                  className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
                >
                  Enroll in Course →
                </Link>
              )}
            </>
          )}
        </div>
      )}

      {/* --- Content --- */}
      {lesson.contentUrl && canAccess && (
        <a
          href={lesson.contentUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block w-auto max-w-full p-4 bg-[#1E293B] rounded-xl shadow-md hover:shadow-lg hover:bg-[#273449] transition text-blue-400 hover:text-blue-300 mb-2"
        >
          {lesson.videoName ? lesson.videoName : "Lesson video link"}
        </a>
      )}

      {!lesson.contentUrl && canAccess && (
        <p className="text-gray-400 mb-6">
          This lesson does not have main content yet.
        </p>
      )}

      {/* --- Resources --- */}
      {lesson.resources && lesson.resources.length > 0 && canAccess && (
        <div className="mt-8">
          <h3 className="text-xl font-semibold mb-4 text-white">
            Learning Resources
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {lesson.resources.map((r, i) => (
              <a
                key={i}
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block p-4 bg-[#1E293B] rounded-xl shadow-md hover:shadow-lg hover:bg-[#273449] transition break-words text-blue-400 hover:text-blue-300"
              >
                <div className="flex flex-col">
                  <span className="font-medium">{r.name}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
