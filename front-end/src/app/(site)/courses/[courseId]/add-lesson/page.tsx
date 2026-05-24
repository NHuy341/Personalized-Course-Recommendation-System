"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

interface Resource {
  name: string;
  url: string;
}

export default function AddLessonPage() {
  const { courseId } = useParams();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [contentUrl, setContentUrl] = useState("");
  const [videoName, setVideoName] = useState("");
  const [orderIndex, setOrderIndex] = useState<number | "">("");
  const [durationMinutes, setDurationMinutes] = useState<number | "">("");
  const [resources, setResources] = useState<Resource[]>([
    { name: "", url: "" },
  ]);
  const [loading, setLoading] = useState(false);

  const handleResourceChange = (
    index: number,
    field: keyof Resource,
    value: string
  ) => {
    const newResources = [...resources];
    newResources[index][field] = value;
    setResources(newResources);
  };

  const addResource = () => setResources([...resources, { name: "", url: "" }]);
  const removeResource = (index: number) => {
    setResources(resources.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("Please enter lesson title");
      return;
    }

    // Validate resources
    if (resources.some((r) => !r.name.trim() || !r.url.trim())) {
      toast.error("All resource names and URLs must be filled");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/lessons", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          title: title.trim(),
          description: description.trim() || undefined,
          contentUrl: contentUrl.trim() || undefined,
          videoName: videoName.trim() || undefined,
          orderIndex: orderIndex === "" ? undefined : Number(orderIndex),
          durationMinutes:
            durationMinutes === "" ? undefined : Number(durationMinutes),
          resources: resources.map((r) => ({
            name: r.name.trim(),
            url: r.url.trim(),
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create lesson");

      toast.success("Lesson created successfully!");
      router.push(`/courses/${courseId}`);
    } catch (err: any) {
      toast.error(err.message || "Error creating lesson");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-[#0F172A] to-[#1E293B] py-10 px-4">
      <div className="w-full max-w-2xl bg-[#1E293B] rounded-2xl p-8 shadow-2xl ">
        <form onSubmit={handleSubmit} className="space-y-6">
          <h1 className="text-3xl font-semibold mb-8 text-center text-[#E2E8F0]">
            Add Lesson
          </h1>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium mb-2 text-[#E2E8F0]">
              Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Introduction to Node.js"
              className="w-full rounded-lg px-3 py-2 bg-[#0F172A] text-[#E2E8F0] placeholder-[#94A3B8] outline-none"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2 text-[#E2E8F0]">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary about the lesson..."
              className="w-full rounded-lg px-3 py-2 bg-[#0F172A] text-[#E2E8F0] placeholder-[#94A3B8] outline-none h-28"
            />
          </div>

          {/* Content URL */}
          <div>
            <label className="block text-sm font-medium mb-2 text-[#E2E8F0]">
              Content URL (optional)
            </label>
            <input
              type="text"
              value={contentUrl}
              onChange={(e) => setContentUrl(e.target.value)}
              placeholder="https://example.com/video"
              className="w-full rounded-lg px-3 py-2 bg-[#0F172A] text-[#E2E8F0] placeholder-[#94A3B8] outline-none"
            />
          </div>

          {/* Video Name */}
          <div>
            <label className="block text-sm font-medium mb-2 text-[#E2E8F0]">
              Video Name (optional)
            </label>
            <input
              type="text"
              value={videoName}
              onChange={(e) => setVideoName(e.target.value)}
              placeholder="Lesson introduction video"
              className="w-full rounded-lg px-3 py-2 bg-[#0F172A] text-[#E2E8F0] placeholder-[#94A3B8] outline-none"
            />
          </div>

          {/* Order & Duration */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-2 text-[#E2E8F0]">
                Order (optional)
              </label>
              <input
                type="number"
                value={orderIndex}
                onChange={(e) =>
                  setOrderIndex(
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
                placeholder="1, 2, 3..."
                className="w-full rounded-lg px-3 py-2 bg-[#0F172A] text-[#E2E8F0] placeholder-[#94A3B8] outline-none"
              />
            </div>

            <div className="flex-1">
              <label className="block text-sm font-medium mb-2 text-[#E2E8F0]">
                Duration (minutes)
              </label>
              <input
                type="number"
                value={durationMinutes}
                onChange={(e) =>
                  setDurationMinutes(
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
                placeholder="45"
                className="w-full rounded-lg px-3 py-2 bg-[#0F172A] text-[#E2E8F0] placeholder-[#94A3B8] outline-none"
              />
            </div>
          </div>

          {/* Resources */}
          <div>
            <label className="block text-sm font-medium mb-2 text-[#E2E8F0]">
              Resources
            </label>
            {resources.map((res, idx) => (
              <div key={idx} className="flex gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Resource URL"
                  value={res.url}
                  onChange={(e) =>
                    handleResourceChange(idx, "url", e.target.value)
                  }
                  className="w-[70%] px-3 py-2 rounded bg-[#0F172A] text-[#E2E8F0]"
                />

                <input
                  type="text"
                  placeholder="Resource name"
                  value={res.name}
                  onChange={(e) =>
                    handleResourceChange(idx, "name", e.target.value)
                  }
                  className="w-[30%] px-3 py-2 rounded bg-[#0F172A] text-[#E2E8F0]"
                />

                <button
                  type="button"
                  onClick={() => removeResource(idx)}
                  className="bg-red-500 text-white px-2 py-1 rounded"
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
