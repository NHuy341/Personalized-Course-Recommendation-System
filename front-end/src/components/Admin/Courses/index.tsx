"use client";

import { useForm } from "react-hook-form";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

interface CourseForm {
  title: string;
  description: string;
  level: string;
  durationHours: number;
  price: number;
  category: string;
  language: string;
  thumbnailUrl: string;
}

interface Major {
  _id: string;
  name: string;
}

const AddCourseForm = () => {
  const router = useRouter();
  const { register, handleSubmit, reset } = useForm<CourseForm>();
  const [loading, setLoading] = useState(false);
  const [majors, setMajors] = useState<Major[]>([]);

  useEffect(() => {
    const fetchMajors = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/metadata/majors");
        const data = await res.json();
        setMajors(data.majors || []);
      } catch (error) {
        console.error("Failed to fetch majors:", error);
      }
    };
    fetchMajors();
  }, []);

  const onSubmit = async (data: CourseForm) => {
    try {
      setLoading(true);
      const res = await axios.post("http://localhost:5000/api/courses", data, {
        withCredentials: true,
      });

      if (res.status === 201) {
        alert("Course created successfully!");
        router.push("/courses");
      }
    } catch (error: any) {
      alert(error.response?.data?.message || "Error creating course");
    } finally {
      setLoading(false);
      reset();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-gradient-to-r from-[#0F172A] to-[#1E293B]">
      <div className="w-full max-w-3xl bg-[#1E293B] rounded-2xl p-8 shadow-2xl ">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <h1 className="text-3xl font-semibold mb-8 text-center text-[#E2E8F0]">
            Add Course
          </h1>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-[#E2E8F0] mb-1">
              Title*
            </label>
            <input
              {...register("title", { required: true })}
              placeholder="Enter course title..."
              className="w-full rounded-lg p-3 bg-[#0F172A] text-[#E2E8F0] placeholder-[#94A3B8] outline-none"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-[#E2E8F0] mb-1">
              Description
            </label>
            <textarea
              {...register("description", { required: true })}
              placeholder="Enter a brief description of the course..."
              className="w-full rounded-lg p-3 bg-[#0F172A] text-[#E2E8F0] placeholder-[#94A3B8] outline-none resize-none h-28"
            />
          </div>

          {/* Level */}
          <div>
            <label className="block text-sm font-medium text-[#E2E8F0] mb-1">
              Level
            </label>
            <select
              {...register("level", { required: true })}
              className="w-full rounded-lg p-3 bg-[#0F172A] text-[#E2E8F0] outline-none"
            >
              <option value="">-- Select Level --</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          {/* Duration + Price */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#E2E8F0] mb-1">
                Duration (hours)
              </label>
              <input
                type="number"
                {...register("durationHours", { required: true })}
                className="w-full rounded-lg p-3 bg-[#0F172A] text-[#E2E8F0] placeholder-[#94A3B8] outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#E2E8F0] mb-1">
                Price ($)
              </label>
              <input
                type="number"
                {...register("price", { required: true })}
                className="w-full rounded-lg p-3 bg-[#0F172A] text-[#E2E8F0] placeholder-[#94A3B8] outline-none"
              />
            </div>
          </div>

          {/* Category + Language */}
          <div className="grid grid-cols-1 md-grid-cols-2 gap-4">
            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-[#E2E8F0] mb-1">
                Category
              </label>
              <select
                {...register("category", { required: true })}
                className="w-full rounded-lg p-3 bg-[#0F172A] text-[#E2E8F0] outline-none"
              >
                <option value="">-- Select Category --</option>
                {majors.map((major) => (
                  <option key={major._id} value={major.name}>
                    {major.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Language */}
            <div>
              <label className="block text-sm font-medium text-[#E2E8F0] mb-1">
                Language
              </label>
              <select
                {...register("language", { required: true })}
                className="w-full rounded-lg p-3 bg-[#0F172A] text-[#E2E8F0] outline-none"
              >
                <option value="">-- Select Language --</option>
                <option value="Vietnamese">Vietnamese</option>
                <option value="English">English</option>
              </select>
            </div>
          </div>

          {/* Thumbnail */}
          <div>
            <label className="block text-sm font-medium text-[#E2E8F0] mb-1">
              Thumbnail (URL)
            </label>
            <input
              {...register("thumbnailUrl")}
              placeholder="https://example.com/image.jpg"
              className="w-full rounded-lg p-3 bg-[#0F172A] text-[#E2E8F0] placeholder-[#94A3B8] outline-none"
            />
          </div>

          {/* Action buttons */}
          <div className="flex justify-between items-center">
            <button
              type="button"
              onClick={() => router.push(`/courses`)}
              className="px-5 py-2 rounded-lg border border-gray-600 text-[#E2E8F0] hover:bg-[#0F172A]/50"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50`}
            >
              {loading ? "Saving..." : "Add course"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export { AddCourseForm };
