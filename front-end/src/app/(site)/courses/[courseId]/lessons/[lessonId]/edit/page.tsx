"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";

interface Resource {
  name: string;
  url: string;
}

export default function EditLessonPage() {
  const router = useRouter();
  const params = useParams<{ courseId: string; lessonId: string }>();
  const courseId = params.courseId;
  const lessonId = params.lessonId;

  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [contentUrl, setContentUrl] = useState("");
  const [orderIndex, setOrderIndex] = useState<number | "">("");
  const [durationMinutes, setDurationMinutes] = useState<number | "">("");
  const [description, setDescription] = useState("");
  const [videoName, setVideoName] = useState("");
  const [resources, setResources] = useState<Resource[]>([]);

  // Fetch data
  const fetchLesson = async () => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:5000/api/lessons/${lessonId}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to load lesson");

      setTitle(data.title || "");
      setDescription(data.description || "");
      setContentUrl(data.contentUrl || "");
      setVideoName(data.videoName || "");
      setOrderIndex(typeof data.orderIndex === "number" ? data.orderIndex : "");
      setDurationMinutes(
        typeof data.durationMinutes === "number" ? data.durationMinutes : ""
      );

      setResources(
        Array.isArray(data.resources)
          ? data.resources.map((r: any) => ({
              name: r.name || "",
              url: r.url || "",
            }))
          : []
      );
    } catch (e: any) {
      toast.error(e?.message || "Error loading lesson");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLesson();
  }, [lessonId]);

  // Resource helper
  const handleResourceChange = (
    index: number,
    field: keyof Resource,
    value: string
  ) => {
    setResources((prev) => {
      const newRes = [...prev];
      newRes[index] = { ...newRes[index], [field]: value };
      return newRes;
    });
  };

  const addResource = () =>
    setResources((prev) => [...prev, { name: "", url: "" }]);

  const removeResource = (index: number) =>
    setResources((prev) => prev.filter((_, i) => i !== index));

  // Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      title,
      description,
      contentUrl,
      videoName,
      orderIndex: orderIndex === "" ? undefined : Number(orderIndex),
      durationMinutes:
        durationMinutes === "" ? undefined : Number(durationMinutes),
      resources,
    };

    try {
      setLoading(true);

      const res = await fetch(`http://localhost:5000/api/lessons/${lessonId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Update failed");
        return;
      }

      toast.success("Update successful!");
      router.push(`/courses/${courseId}`);
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-r from-[#0F172A] to-[#1E293B] flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }
  return (
    <div className="min-h-screen flex justify-center bg-[#0F172A] p-6">
      <div className="w-full max-w-2xl bg-[#1E293B] p-8 rounded-xl shadow-lg text-white px-16">
        <h1 className="text-3xl font-semibold mb-6 text-center">Edit Lesson</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div>
            <label className="block mb-1">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#0F172A] px-3 py-2 rounded"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-[#0F172A] px-3 py-2 rounded"
            />
          </div>

          {/* Content URL */}
          <div>
            <label className="block mb-1">Content URL</label>
            <input
              value={contentUrl}
              onChange={(e) => setContentUrl(e.target.value)}
              className="w-full bg-[#0F172A] px-3 py-2 rounded"
            />
          </div>

          {/* videoName */}
          <div>
            <label className="block mb-1">Video name</label>
            <input
              value={videoName}
              onChange={(e) => setVideoName(e.target.value)}
              className="w-full bg-[#0F172A] px-3 py-2 rounded"
            />
          </div>

          {/* Order & Duration */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1">Order Index</label>
              <input
                type="number"
                value={orderIndex}
                onChange={(e) =>
                  setOrderIndex(
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
                className="w-full bg-[#0F172A] px-3 py-2 rounded"
              />
            </div>

            <div>
              <label className="block mb-1">Duration (min)</label>
              <input
                type="number"
                value={durationMinutes}
                onChange={(e) =>
                  setDurationMinutes(
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
                className="w-full bg-[#0F172A] px-3 py-2 rounded"
              />
            </div>
          </div>

          {/* Resources */}
          <div>
            <label className="block text-sm font-medium mb-2">Resources</label>

            {resources.map((res, idx) => (
              <div key={idx} className="flex gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Resource name"
                  value={res.name}
                  onChange={(e) =>
                    handleResourceChange(idx, "name", e.target.value)
                  }
                  className="flex-1 bg-[#0F172A] px-3 py-2 rounded"
                />

                <input
                  type="text"
                  placeholder="Resource URL"
                  value={res.url}
                  onChange={(e) =>
                    handleResourceChange(idx, "url", e.target.value)
                  }
                  className="flex-1 bg-[#0F172A] px-3 py-2 rounded"
                />

                <button
                  type="button"
                  onClick={() => removeResource(idx)}
                  className="px-3 py-1 bg-red-600 rounded"
                >
                  X
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={addResource}
              className="bg-blue-500 text-white px-4 py-2 rounded mb-4"
            >
              Add Resource
            </button>
          </div>

          {/* Action buttons */}
          <div className="flex justify-between items-center">
            <button
              type="button"
              onClick={() => router.push(`/courses/${courseId}`)}
              className="px-5 py-2 rounded-lg border border-gray-600 text-[#E2E8F0] hover:bg-[#0F172A]/50"
            >
              Back
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Lesson"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
