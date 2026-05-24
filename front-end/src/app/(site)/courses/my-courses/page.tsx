"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Breadcrumb from "@/components/Common/Breadcrumb";

interface Course {
  _id: string;
  title: string;
  price: number;
  level: string;
  thumbnailUrl?: string;
}

interface Enrollment {
  _id: string;
  status: "active" | "completed" | "cancelled";
  progressPercent: number;
  enrolledAt: string;
  courseId: Course;
}

export default function MyCoursesPage() {
  const router = useRouter();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMyCourses = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/enrollments/me", {
        credentials: "include",
      });
      const data = await res.json();
      setEnrollments(data.enrollments || data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyCourses();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-r from-[#0F172A] to-[#1E293B]">
      <div className="container mx-auto px-4 py-10">
        {enrollments.length === 0 ? (
          <div className="text-center text-slate-400 py-20">
            You have not enrolled in any courses yet.
          </div>
        ) : (
          <>
            <div className="bg-gradient-to-r from-[#0F172A] to-[#1E293B] text-gray-100">
              <Breadcrumb pageName="Progress Learning" />
            </div>
            <div className="flex items-center justify-between mb-6 mx-4">
              <h2 className="text-2xl font-bold text-white">
                Enrolled Courses
              </h2>
              <span className="text-sm text-slate-400">
                Total:{" "}
                <span className="text-white font-semibold">
                  {enrollments.length}
                </span>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrollments.map((item) => (
                <div
                  key={item._id}
                  onClick={() => router.push(`/courses/${item.courseId._id}`)}
                  className="bg-slate-800 border border-slate-700 rounded-xl p-4 cursor-pointer hover:border-slate-600 transition"
                >
                  {item.courseId.thumbnailUrl && (
                    <img
                      src={item.courseId.thumbnailUrl}
                      alt={item.courseId.title}
                      className="w-full h-40 object-cover rounded-lg mb-3"
                    />
                  )}

                  <h3 className="text-lg font-semibold text-white mb-1">
                    {item.courseId.title}
                  </h3>

                  <div className="flex justify-between items-center text-sm text-slate-400 mb-2">
                    <span>{item.courseId.level}</span>
                    <span className="text-sky-400 font-semibold">
                      {item.courseId.price}$
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                      <span>Progress</span>
                      <span>{item.progressPercent}%</span>
                    </div>
                    <div className="w-full bg-slate-700 h-2 rounded">
                      <div
                        className="bg-sky-500 h-2 rounded"
                        style={{ width: `${item.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center mt-3 text-xs">
                    <span
                      className={`font-medium ${
                        item.status === "completed"
                          ? "text-green-400"
                          : "text-blue-400"
                      }`}
                    >
                      {item.status === "completed"
                        ? "Completed"
                        : "In Progress"}
                    </span>

                    <span className="text-slate-400">
                      Enrolled on{" "}
                      {new Date(item.enrolledAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
