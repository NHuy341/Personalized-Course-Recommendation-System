"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Icon } from "@iconify/react/dist/iconify.js";
import toast from "react-hot-toast";
import Breadcrumb from "@/components/Common/Breadcrumb";

type User = {
  _id: string;
  name: string;
  email: string;
  role: "student" | "instructor" | "admin";
  major?: string;
  careerGoal?: string;
  skills?: string[];
  bio?: string;
  emailVerified?: boolean;
  createdAt: string;
  updatedAt: string;
};

type PaginationInfo = {
  currentPage: number;
  totalPages: number;
  totalUsers: number;
  limit: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

type Course = {
  _id: string;
  title: string;
  description?: string;
  level?: string;
  durationHours?: number;
  price?: number;
  category?: string;
  totalEnrollments?: number;
};

type CourseStudent = {
  user: User;
  enrollment: {
    enrolledAt: string;
    progressPercent: number;
    status: string;
    paymentStatus: string;
  };
};

type InstructorWithCourses = {
  instructor: User;
  courses: Course[];
  totalCourses: number;
  totalEnrollments: number;
};

type ActiveTab = "users" | "courseStudents" | "instructors";

export default function UsersManagementPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<ActiveTab>("users");
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState<Partial<User>>({});
  const [userRole, setUserRole] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const currentPage = parseInt(searchParams.get("page") || "1");

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [courseStudents, setCourseStudents] = useState<CourseStudent[]>([]);
  const [courseStudentsLoading, setCourseStudentsLoading] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  const [instructors, setInstructors] = useState<InstructorWithCourses[]>([]);
  const [instructorsLoading, setInstructorsLoading] = useState(false);

  // Check if current user is admin
  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/users/me", {
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          if (data.user?.role !== "admin") {
            toast.error("You do not have permission to access this page");
            router.push("/");
            return;
          }
          setUserRole(data.user.role);
        } else {
          router.push("/");
        }
      } catch (err) {
        router.push("/");
      }
    };
    checkAdmin();
  }, [router]);

  // Fetch all users
  useEffect(() => {
    if (userRole === "admin") {
      if (activeTab === "users") {
        fetchUsers(currentPage);
      } else if (activeTab === "courseStudents") {
        fetchCourses();
      } else if (activeTab === "instructors") {
        fetchInstructors();
      }
    }
  }, [userRole, currentPage, activeTab]);

  useEffect(() => {
    if (userRole === "admin" && activeTab === "courseStudents") {
      fetchCourses();
    }
  }, [userRole, activeTab]);

  useEffect(() => {
    if (selectedCourseId && activeTab === "courseStudents") {
      fetchCourseStudents(selectedCourseId);
    }
  }, [selectedCourseId, activeTab]);

  const fetchUsers = async (page: number = 1) => {
    try {
      setLoading(true);
      const limit = 9;
      const res = await fetch(
        `http://localhost:5000/api/users?page=${page}&limit=${limit}`,
        {
          credentials: "include",
        }
      );
      if (!res.ok) {
        throw new Error("Failed to load users list");
      }
      const data = await res.json();
      setUsers(data.users || []);
      setPagination(data.pagination || null);
    } catch (err: any) {
      toast.error(err.message || "Error loading users list");
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    router.push(`/admin/users?page=${newPage}`);
  };

  const fetchCourses = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/courses", {
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error("Failed to load courses list");
      }
      const data = await res.json();
      setCourses(Array.isArray(data) ? data : []);
    } catch (err: any) {
      toast.error(err.message || "Error loading courses list");
    }
  };

  const fetchCourseStudents = async (courseId: string) => {
    try {
      setCourseStudentsLoading(true);
      const res = await fetch(
        `http://localhost:5000/api/users/course/${courseId}/students`,
        {
          credentials: "include",
        }
      );
      if (!res.ok) {
        throw new Error("Failed to load students list");
      }
      const data = await res.json();
      setCourseStudents(data.students || []);
      setSelectedCourse(data.course || null);
    } catch (err: any) {
      toast.error(err.message || "Error loading students list");
    } finally {
      setCourseStudentsLoading(false);
    }
  };

  const fetchInstructors = async () => {
    try {
      setInstructorsLoading(true);
      const res = await fetch(
        "http://localhost:5000/api/users/instructors/courses",
        {
          credentials: "include",
        }
      );
      if (!res.ok) {
        throw new Error("Failed to load instructors list");
      }
      const data = await res.json();
      setInstructors(data.instructors || []);
    } catch (err: any) {
      toast.error(err.message || "Error loading instructors list");
    } finally {
      setInstructorsLoading(false);
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setEditForm({
      name: user.name,
      email: user.email,
      role: user.role,
      major: user.major,
      careerGoal: user.careerGoal,
      bio: user.bio,
    });
  };

  const handleSaveEdit = async () => {
    if (!editingUser) return;

    try {
      const res = await fetch(
        `http://localhost:5000/api/users/${editingUser._id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(editForm),
        }
      );

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to update user");
      }

      toast.success("User updated successfully");
      setEditingUser(null);
      fetchUsers(currentPage);
    } catch (err: any) {
      toast.error(err.message || "Error updating user");
    }
  };

  const handleDelete = async (userId: string, userName: string) => {
    if (!confirm(`Are you sure you want to delete user "${userName}"?`)) {
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/api/users/${userId}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to delete user");
      }

      toast.success("User deleted successfully");
      if (
        pagination &&
        pagination.currentPage === pagination.totalPages &&
        users.length === 1 &&
        pagination.currentPage > 1
      ) {
        handlePageChange(pagination.currentPage - 1);
      } else {
        fetchUsers(currentPage);
      }
    } catch (err: any) {
      toast.error(err.message || "Error deleting user");
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-red-500/20 text-red-400 border-red-500/50";
      case "instructor":
        return "bg-blue-500/20 text-blue-400 border-blue-500/50";
      case "student":
        return "bg-green-500/20 text-green-400 border-green-500/50";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/50";
    }
  };

  if (loading || userRole !== "admin") {
    return (
      <div className="min-h-screen bg-gradient-to-r from-[#0F172A] to-[#1E293B] flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-r from-[#0F172A] to-[#1E293B]">
      <Breadcrumb pageName="User Management" />

      <div className="container mx-auto px-4 py-10">
        <div className="bg-slate-800/50 rounded-lg border border-slate-700 p-6">
          {/* Tabs */}
          <div className="flex gap-2 mb-6 border-b border-slate-700">
            <button
              onClick={() => setActiveTab("users")}
              className={`px-4 py-2 font-medium transition ${
                activeTab === "users"
                  ? "text-sky-400 border-b-2 border-sky-400"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              All Users
            </button>
            <button
              onClick={() => setActiveTab("courseStudents")}
              className={`px-4 py-2 font-medium transition ${
                activeTab === "courseStudents"
                  ? "text-sky-400 border-b-2 border-sky-400"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Course Students
            </button>
            <button
              onClick={() => setActiveTab("instructors")}
              className={`px-4 py-2 font-medium transition ${
                activeTab === "instructors"
                  ? "text-sky-400 border-b-2 border-sky-400"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Instructors & Courses
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === "users" && (
            <>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">List Users</h2>
                <div className="text-sm text-slate-400">
                  {pagination ? (
                    <>
                      Display{" "}
                      <span className="text-white font-semibold">
                        {users.length}
                      </span>{" "}
                      /{" "}
                      <span className="text-white font-semibold">
                        {pagination.totalUsers}
                      </span>{" "}
                      users
                    </>
                  ) : (
                    <span className="text-white font-semibold">
                      {users.length}
                    </span>
                  )}
                </div>
              </div>

              {/* Users Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {users.map((user) => (
                  <div
                    key={user._id}
                    className="bg-slate-900/50 border border-slate-700 rounded-lg p-4 hover:border-slate-600 transition"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-white mb-1">
                          {user.name}
                        </h3>
                        <p className="text-sm text-slate-400 mb-2">
                          {user.email}
                        </p>
                        <span
                          className={`inline-block px-2 py-1 rounded text-xs font-medium border ${getRoleBadgeColor(
                            user.role
                          )}`}
                        >
                          {user.role.toUpperCase()}
                        </span>
                      </div>
                    </div>

                    {user.major && (
                      <p className="text-sm text-slate-300 mb-1">
                        <span className="text-slate-500">Major:</span>{" "}
                        {user.major}
                      </p>
                    )}

                    {user.emailVerified !== undefined && (
                      <div className="flex items-center gap-2 text-xs mb-3">
                        <Icon
                          icon={
                            user.emailVerified
                              ? "mdi:check-circle"
                              : "mdi:close-circle"
                          }
                          className={
                            user.emailVerified
                              ? "text-green-400"
                              : "text-red-400"
                          }
                        />
                        <span
                          className={
                            user.emailVerified
                              ? "text-green-400"
                              : "text-red-400"
                          }
                        >
                          {user.emailVerified ? "Verified" : "Not Verified"}
                        </span>
                      </div>
                    )}

                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => handleEdit(user)}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded text-sm font-medium transition"
                      >
                        <Icon icon="mdi:pencil" className="inline mr-1" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(user._id, user.name)}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded text-sm font-medium transition"
                      >
                        <Icon icon="mdi:delete" className="inline mr-1" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {users.length === 0 && !loading && (
                <div className="text-center py-12 text-slate-400">
                  <Icon icon="mdi:account-off" className="text-4xl mb-2" />
                  <p>No users in the system</p>
                </div>
              )}

              {/* Pagination Controls */}
              {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-6 pt-6 border-t border-slate-700">
                  <button
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                    disabled={!pagination.hasPrevPage}
                    className={`px-4 py-2 rounded-lg font-medium transition ${
                      pagination.hasPrevPage
                        ? "bg-slate-700 hover:bg-slate-600 text-white"
                        : "bg-slate-800 text-slate-500 cursor-not-allowed"
                    }`}
                  >
                    <Icon icon="mdi:chevron-left" className="inline text-xl" />
                    Previous
                  </button>

                  <div className="flex items-center gap-2">
                    {Array.from(
                      { length: pagination.totalPages },
                      (_, i) => i + 1
                    ).map((pageNum) => {
                      // Show first page, last page, current page, and pages around current
                      if (
                        pageNum === 1 ||
                        pageNum === pagination.totalPages ||
                        (pageNum >= pagination.currentPage - 1 &&
                          pageNum <= pagination.currentPage + 1)
                      ) {
                        return (
                          <button
                            key={pageNum}
                            onClick={() => handlePageChange(pageNum)}
                            className={`px-4 py-2 rounded-lg font-medium transition ${
                              pageNum === pagination.currentPage
                                ? "bg-sky-500 text-white"
                                : "bg-slate-700 hover:bg-slate-600 text-white"
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      } else if (
                        pageNum === pagination.currentPage - 2 ||
                        pageNum === pagination.currentPage + 2
                      ) {
                        return (
                          <span key={pageNum} className="text-slate-400 px-2">
                            ...
                          </span>
                        );
                      }
                      return null;
                    })}
                  </div>

                  <button
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                    disabled={!pagination.hasNextPage}
                    className={`px-4 py-2 rounded-lg font-medium transition ${
                      pagination.hasNextPage
                        ? "bg-slate-700 hover:bg-slate-600 text-white"
                        : "bg-slate-800 text-slate-500 cursor-not-allowed"
                    }`}
                  >
                    Next
                    <Icon icon="mdi:chevron-right" className="inline text-xl" />
                  </button>
                </div>
              )}

              {pagination && (
                <div className="text-center mt-4 text-sm text-slate-400">
                  Page {pagination.currentPage} / {pagination.totalPages}
                </div>
              )}
            </>
          )}

          {/* Course Students Tab */}
          {activeTab === "courseStudents" && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">
                Students enrolled in Courses
              </h2>

              {/* Course Selector */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Select Course
                </label>
                <select
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="">-- Select course --</option>
                  {courses.map((course) => (
                    <option key={course._id} value={course._id}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>

              {courseStudentsLoading ? (
                <div className="text-center py-12 text-slate-400">
                  Loading...
                </div>
              ) : selectedCourseId && courseStudents.length > 0 ? (
                <div>
                  {selectedCourse && (
                    <div className="bg-slate-900/50 rounded-lg p-4 mb-6 border border-slate-700">
                      <h3 className="text-lg font-semibold text-white mb-2">
                        {selectedCourse.title}
                      </h3>
                      {selectedCourse.description && (
                        <p className="text-sm text-slate-400 mb-2">
                          {selectedCourse.description}
                        </p>
                      )}
                      <p className="text-sm text-slate-300">
                        Total students:{" "}
                        <span className="font-semibold text-white">
                          {courseStudents.length}
                        </span>
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {courseStudents.map((item) => (
                      <div
                        key={item.user._id}
                        className="bg-slate-900/50 border border-slate-700 rounded-lg p-4 hover:border-slate-600 transition"
                      >
                        <h3 className="text-lg font-semibold text-white mb-1">
                          {item.user.name}
                        </h3>
                        <p className="text-sm text-slate-400 mb-2">
                          {item.user.email}
                        </p>

                        {item.user.major && (
                          <p className="text-sm text-slate-300 mb-2">
                            <span className="text-slate-500">Major:</span>{" "}
                            {item.user.major}
                          </p>
                        )}

                        <div className="mt-3 space-y-1 text-xs">
                          <div className="flex justify-between">
                            <span className="text-slate-500">Progress:</span>
                            <span className="text-white font-medium">
                              {item.enrollment.progressPercent}%
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Status:</span>
                            <span
                              className={`font-medium ${
                                item.enrollment.status === "active"
                                  ? "text-green-400"
                                  : item.enrollment.status === "completed"
                                  ? "text-blue-400"
                                  : "text-red-400"
                              }`}
                            >
                              {item.enrollment.status}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Payment:</span>
                            <span
                              className={`font-medium ${
                                item.enrollment.paymentStatus === "paid"
                                  ? "text-green-400"
                                  : item.enrollment.paymentStatus === "pending"
                                  ? "text-yellow-400"
                                  : "text-red-400"
                              }`}
                            >
                              {item.enrollment.paymentStatus}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Enrolled:</span>
                            <span className="text-white">
                              {new Date(
                                item.enrollment.enrolledAt
                              ).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : selectedCourseId ? (
                <div className="text-center py-12 text-slate-400">
                  <Icon icon="mdi:account-off" className="text-4xl mb-2" />
                  <p>No students enrolled in this course</p>
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400">
                  <p>Please select a course to view the list of students</p>
                </div>
              )}
            </div>
          )}

          {/* Instructors & Courses Tab */}
          {activeTab === "instructors" && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">
                Instructors & Courses
              </h2>

              {instructorsLoading ? (
                <div className="text-center py-12 text-slate-400">
                  Loading...
                </div>
              ) : instructors.length > 0 ? (
                <div className="space-y-6">
                  {instructors.map((item) => (
                    <div
                      key={item.instructor._id}
                      className="bg-slate-900/50 border border-slate-700 rounded-lg p-6 hover:border-slate-600 transition"
                    >
                      <div className="flex items-start gap-4 mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold text-white mb-1">
                            {item.instructor.name}
                          </h3>
                          <p className="text-sm text-slate-400 mb-2">
                            {item.instructor.email}
                          </p>
                          {item.instructor.major && (
                            <p className="text-sm text-slate-300 mb-2">
                              <span className="text-slate-500">Major:</span>{" "}
                              {item.instructor.major}
                            </p>
                          )}
                          {item.instructor.bio && (
                            <p className="text-sm text-slate-300 mb-2">
                              {item.instructor.bio}
                            </p>
                          )}
                          <div className="flex gap-4 mt-3 text-sm">
                            <span className="text-slate-400">
                              Courses:{" "}
                              <span className="text-white font-semibold">
                                {item.totalCourses}
                              </span>
                            </span>
                            <span className="text-slate-400">
                              Total Enrollments:{" "}
                              <span className="text-white font-semibold">
                                {item.totalEnrollments}
                              </span>
                            </span>
                          </div>
                        </div>
                      </div>

                      {item.courses.length > 0 ? (
                        <div className="mt-4">
                          <h4 className="text-lg font-semibold text-white mb-3">
                            Courses by {item.instructor.name}:
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {item.courses.map((course) => (
                              <div
                                key={course._id}
                                className="bg-slate-800/50 border border-slate-700 rounded-lg p-3 hover:border-slate-600 transition cursor-pointer"
                                onClick={() =>
                                  router.push(`/courses/${course._id}`)
                                }
                              >
                                <h5 className="text-sm font-semibold text-white mb-1 line-clamp-1">
                                  {course.title}
                                </h5>
                                {course.description && (
                                  <p className="text-xs text-slate-400 mb-2 line-clamp-2">
                                    {course.description}
                                  </p>
                                )}
                                <div className="flex gap-3 text-xs text-slate-400">
                                  {course.level && (
                                    <span className="bg-blue-500/20 text-blue-400 px-2 py-1 rounded">
                                      {course.level}
                                    </span>
                                  )}
                                  {course.price !== undefined && (
                                    <span className="text-green-400">
                                      {course.price.toLocaleString()}$
                                    </span>
                                  )}
                                  {course.totalEnrollments !== undefined && (
                                    <span className="text-slate-400">
                                      {course.totalEnrollments} students
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-slate-400 mt-4">
                          No courses created by this instructor.
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400">
                  <Icon icon="mdi:account-off" className="text-4xl mb-2" />
                  <p>No instructors found</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-lg border border-slate-700 p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-white">Edit User</h3>
              <button
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-white"
              >
                <Icon icon="mdi:close" className="text-2xl" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={editForm.name || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={editForm.email || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, email: e.target.value })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Role
                </label>
                <select
                  value={editForm.role || "student"}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      role: e.target.value as User["role"],
                    })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="student">Student</option>
                  <option value="instructor">Instructor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Major
                </label>
                <input
                  type="text"
                  value={editForm.major || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, major: e.target.value })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Career Goal
                </label>
                <input
                  type="text"
                  value={editForm.careerGoal || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, careerGoal: e.target.value })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleSaveEdit}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium transition"
              >
                Save
              </button>
              <button
                onClick={() => setEditingUser(null)}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded font-medium transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
