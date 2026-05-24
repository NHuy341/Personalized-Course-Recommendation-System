"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

interface Course {
  _id: string;
  title: string;
  description: string;
  instructorId?: {
    _id: string;
    name: string;
    email: string;
  } | string;
  category: string;
  level: string;
  price: number;
  thumbnailUrl?: string;
}

interface Instructor {
  _id: string;
  name: string;
  email: string;
  major?: string;
  avatarUrl?: string;
}

export default function AssignCoursePage() {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState<string | null>(null);
  const [selectedInstructor, setSelectedInstructor] = useState<{ [courseId: string]: string }>({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [coursesRes, instructorsRes] = await Promise.all([
        fetch("http://localhost:5000/api/courses/for-assignment", {
          credentials: "include",
        }),
        fetch("http://localhost:5000/api/users/instructors", {
          credentials: "include",
        }),
      ]);

      if (!coursesRes.ok || !instructorsRes.ok) {
        throw new Error("Failed to fetch data");
      }

      const coursesData = await coursesRes.json();
      const instructorsData = await instructorsRes.json();

      setCourses(coursesData.courses || []);
      setInstructors(instructorsData.instructors || []);

      // Initialize selected instructor for each course
      const initialSelected: { [courseId: string]: string } = {};
      coursesData.courses?.forEach((course: Course) => {
        if (course.instructorId) {
          const instructorId = typeof course.instructorId === "string" 
            ? course.instructorId 
            : course.instructorId._id;
          initialSelected[course._id] = instructorId;
        }
      });
      setSelectedInstructor(initialSelected);
    } catch (err: any) {
      toast.error(err.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async (courseId: string) => {
    const instructorId = selectedInstructor[courseId];
    if (!instructorId) {
      toast.error("Please select an instructor");
      return;
    }

    try {
      setAssigning(courseId);
      const res = await fetch(`http://localhost:5000/api/courses/${courseId}/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ instructorId }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to assign course");
      }

      toast.success("Course assigned successfully");
      fetchData(); // Refresh data
    } catch (err: any) {
      toast.error(err.message || "Failed to assign course");
    } finally {
      setAssigning(null);
    }
  };

  const getInstructorName = (instructorId?: string | { _id: string; name: string; email: string }) => {
    if (!instructorId) return "Not assigned";
    if (typeof instructorId === "string") {
      const instructor = instructors.find((i) => i._id === instructorId);
      return instructor ? instructor.name : "Unknown";
    }
    return instructorId.name;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-[#0F172A] to-[#1E293B]">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-r from-[#0F172A] to-[#1E293B] py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Assign Courses to Instructors</h1>
          <button
            onClick={() => router.push("/admin/users")}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
          >
            Back to Admin
          </button>
        </div>

        <div className="bg-[#1E293B] rounded-lg shadow-lg p-6">
          {courses.length === 0 ? (
            <div className="text-center text-gray-400 py-12">
              <p>No courses available</p>
            </div>
          ) : (
            <div className="space-y-4">
              {courses.map((course) => {
                const currentInstructorId = typeof course.instructorId === "string"
                  ? course.instructorId
                  : course.instructorId?._id;
                
                return (
                  <div
                    key={course._id}
                    className="bg-[#0F172A] rounded-lg p-6 border border-gray-700"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-white mb-2">
                          {course.title}
                        </h3>
                        <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                          {course.description}
                        </p>
                        <div className="flex gap-4 text-sm text-gray-400">
                          <span>Category: {course.category}</span>
                          <span>Level: {course.level}</span>
                          <span>Price: {course.price}VND</span>
                        </div>
                        <div className="mt-2 text-sm text-gray-500">
                          Current Instructor:{" "}
                          <span className="text-gray-300">
                            {getInstructorName(course.instructorId)}
                          </span>
                        </div>
                      </div>

                      <div className="ml-6 flex items-center gap-4">
                        <select
                          value={selectedInstructor[course._id] || ""}
                          onChange={(e) =>
                            setSelectedInstructor({
                              ...selectedInstructor,
                              [course._id]: e.target.value,
                            })
                          }
                          className="bg-[#1E293B] text-white border border-gray-600 rounded-lg px-4 py-2 min-w-[200px]"
                        >
                          <option value="">Select Instructor</option>
                          {instructors.map((instructor) => (
                            <option key={instructor._id} value={instructor._id}>
                              {instructor.name} ({instructor.email})
                            </option>
                          ))}
                        </select>

                        <button
                          onClick={() => handleAssign(course._id)}
                          disabled={
                            assigning === course._id ||
                            !selectedInstructor[course._id] ||
                            selectedInstructor[course._id] === currentInstructorId
                          }
                          className={`px-6 py-2 rounded-lg font-medium transition ${
                            assigning === course._id ||
                            !selectedInstructor[course._id] ||
                            selectedInstructor[course._id] === currentInstructorId
                              ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                              : "bg-blue-600 text-white hover:bg-blue-700"
                          }`}
                        >
                          {assigning === course._id
                            ? "Assigning..."
                            : selectedInstructor[course._id] === currentInstructorId
                            ? "Already Assigned"
                            : "Assign"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

