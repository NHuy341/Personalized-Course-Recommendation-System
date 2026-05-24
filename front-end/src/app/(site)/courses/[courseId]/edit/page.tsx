"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";

interface Major {
  _id: string;
  name: string;
}

export default function EditCourseForm() {
  const router = useRouter();
  const params = useParams<{ courseId: string }>();
  const courseId = params.courseId;

  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [level, setLevel] = useState("");
  const [durationHours, setDurationHours] = useState<number | "">("");
  const [price, setPrice] = useState<number | "">("");
  const [category, setCategory] = useState("");
  const [language, setLanguage] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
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

    const fetchCourse = async () => {
      try {
        setLoading(true);
        const res = await axios.get(
          `http://localhost:5000/api/courses/${courseId}`,
          { withCredentials: true }
        );

        const data = res.data;

        setTitle(data.title || "");
        setDescription(data.description || "");
        setLevel(data.level || "");
        setDurationHours(
          typeof data.durationHours === "number" ? data.durationHours : ""
        );
        setPrice(typeof data.price === "number" ? data.price : "");
        setCategory(data.category || "");
        setLanguage(data.language || "");
        setThumbnailUrl(data.thumbnailUrl || "");
      } catch (error: any) {
        toast.error("Course not found");
        router.push("/courses");
      } finally {
        setLoading(false);
      }
    };

    fetchMajors();
    if (courseId) fetchCourse();
  }, [courseId, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      title,
      description,
      level,
      durationHours: durationHours === "" ? undefined : Number(durationHours),
      price: price === "" ? undefined : Number(price),
      category,
      language,
      thumbnailUrl,
    };

    try {
      setLoading(true);
      await axios.put(
        `http://localhost:5000/api/courses/${courseId}`,
        payload,
        { withCredentials: true }
      );

      toast.success("Course updated successfully!");
      router.push("/courses");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Error updating course");
    } finally {
      setLoading(false);
    }
  };

  if (loading && !title) return <div className="p-8 text-white">Loading…</div>;

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-gradient-to-r from-[#0F172A] to-[#1E293B]">
      <div className="w-full max-w-3xl bg-[#1E293B] rounded-2xl p-8 shadow-2xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          <h1 className="text-3xl font-semibold mb-8 text-center text-[#E2E8F0]">
            Edit Course
          </h1>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg p-3 bg-[#0F172A] text-white"
            placeholder="Title"
          />

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg p-3 bg-[#0F172A] text-white h-28"
            placeholder="Description"
          />

          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="w-full rounded-lg p-3 bg-[#0F172A] text-white"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <div className="grid grid-cols-2 gap-4">
            <input
              type="number"
              value={durationHours}
              onChange={(e) =>
                setDurationHours(
                  e.target.value === "" ? "" : Number(e.target.value)
                )
              }
              className="rounded-lg p-3 bg-[#0F172A] text-white"
              placeholder="Duration (hours)"
            />

            <input
              type="number"
              value={price}
              onChange={(e) =>
                setPrice(e.target.value === "" ? "" : Number(e.target.value))
              }
              className="rounded-lg p-3 bg-[#0F172A] text-white"
              placeholder="Price"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-lg p-3 bg-[#0F172A] text-white"
            >
              <option value="">-- Select Category --</option>
              {majors.map((major) => (
                <option key={major._id} value={major.name}>
                  {major.name}
                </option>
              ))}
            </select>

            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-lg p-3 bg-[#0F172A] text-white"
            >
              <option value="Vietnamese">Vietnamese</option>
              <option value="English">English</option>
            </select>
          </div>

          <input
            value={thumbnailUrl}
            onChange={(e) => setThumbnailUrl(e.target.value)}
            className="w-full rounded-lg p-3 bg-[#0F172A] text-white"
            placeholder="Thumbnail URL"
          />

          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => router.push("/courses")}
              className="px-5 py-2 border border-gray-600 rounded-lg text-white"
            >
              Back
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-blue-600 rounded-lg text-white disabled:opacity-50"
            >
              {loading ? "Updating..." : "Update course"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
