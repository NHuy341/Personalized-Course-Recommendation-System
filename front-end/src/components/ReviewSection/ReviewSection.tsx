"use client";

import { useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";

type Review = {
  _id: string;
  userId: {
    _id: string;
    name?: string;
    avatar?: string;
  };
  rating: number;
  comment?: string;
  createdAt: string;
};

type ReviewSectionProps = {
  courseId: string;
  role: string | null;
  userId: string | null;
  setIsReviewUpdated: React.Dispatch<React.SetStateAction<boolean>>;
};

export default function ReviewSection({
  courseId,
  role,
  userId,
  setIsReviewUpdated,
}: ReviewSectionProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [myReview, setMyReview] = useState<Review | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchReviews = useCallback(async () => {
    try {
      if (!courseId) throw new Error("Missing courseId");

      const res = await fetch(
        `http://localhost:5000/api/reviews/course/${courseId}`
      );

      const text = await res.text();
      let data: any;
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }

      if (!res.ok) {
        console.error("Fetch reviews failed:", res.status, data);
        throw new Error((data && data.message) || `HTTP ${res.status}`);
      }

      setReviews(data || []);

      if (userId) {
        const mine = (data || []).find(
          (r: Review) => String(r.userId?._id) === String(userId)
        );
        setMyReview(mine || null);
        if (mine) {
          setRating(mine.rating);
          setComment(mine.comment || "");
        }
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to load reviews");
    } finally {
      setLoading(false);
    }
  }, [courseId, userId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleSubmit = async () => {
    try {
      const method = myReview ? "PUT" : "POST";
      const url = myReview
        ? `http://localhost:5000/api/reviews/${myReview._id}`
        : `http://localhost:5000/api/reviews`;

      const res = await fetch(url, {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, rating, comment }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.message);

      toast.success(
        myReview
          ? "Review updated successfully"
          : "Review submitted successfully"
      );
      fetchReviews();
    } catch (err: any) {
      toast.error(err.message || "Error submitting review");
    }
  };

  const handleDelete = async () => {
    if (!myReview) return;
    if (!confirm("Delete your review?")) return;

    try {
      const res = await fetch(
        `http://localhost:5000/api/reviews/${myReview._id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );
      if (!res.ok) throw new Error();

      toast.success("Review deleted successfully");
      setMyReview(null);
      setRating(5);
      setComment("");
      fetchReviews();
    } catch {
      toast.error("Failed to delete review");
    }
  };

  if (loading) {
    return <p className="text-gray-400">Loading reviews...</p>;
  }

  return (
    <div className="mt-14 border-t border-gray-700 pt-8">
      <h2 className="text-2xl font-semibold mb-4 text-white">
        Reviews of this course
      </h2>

      {/* Write / Edit Review */}
      {role === "student" && (
        <div className="mb-6 bg-gray-800 p-4 rounded-lg">
          <h3 className="font-semibold mb-2 text-white">
            {myReview ? "Edit your review" : "Write a review"}
          </h3>

          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="bg-gray-700 text-white px-3 py-2 rounded mb-3"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} ⭐
              </option>
            ))}
          </select>

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your thoughts..."
            className="w-full bg-gray-700 text-white p-3 rounded mb-3"
          />

          <div className="flex gap-3">
            <button
              onClick={async () => {
                await handleSubmit();
                setIsReviewUpdated(true);
              }}
              className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700"
            >
              {myReview ? "Update" : "Send Review"}
            </button>

            {myReview && (
              <button
                onClick={async () => {
                  await handleDelete();
                  setIsReviewUpdated(true);
                }}
                className="bg-red-600 px-4 py-2 rounded hover:bg-red-700"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      )}

      {/* Review List */}
      <div className="space-y-4">
        {reviews.map((r) => (
          <div
            key={r._id}
            className="bg-gray-800 p-4 rounded-lg border border-gray-700"
          >
            <div className="flex justify-between mb-1">
              <span className="font-semibold text-white">
                {r.userId?.name || "User"}
              </span>
              <span className="text-yellow-400">{r.rating} ⭐</span>
            </div>
            <p className="text-gray-300 text-sm">{r.comment}</p>
          </div>
        ))}

        {reviews.length === 0 && (
          <p className="text-gray-400">No reviews yet.</p>
        )}
      </div>
    </div>
  );
}
