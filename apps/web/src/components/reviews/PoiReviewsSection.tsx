"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { RatingStars } from "../ratings/RatingStars";

type ReviewItem = {
  id: string;
  rating: number;
  text: string;
  createdAt: string;
  user: {
    id: string;
    email: string;
  };
};

type ReviewsResponse = {
  items: ReviewItem[];
  total: number;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1";

export function PoiReviewsSection({ poiId }: { poiId: string }) {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadReviews = useCallback(async () => {
    const response = await fetch(`${API_BASE_URL}/reviews?targetType=POI&targetId=${poiId}&page=1&limit=20`, {
      cache: "no-store"
    });
    const payload = await response.json();
    if (response.ok && payload.success) {
      const data = payload.data as ReviewsResponse;
      setReviews(data.items);
    }
  }, [poiId]);

  useEffect(() => {
    loadReviews().catch(() => {
      setError("Failed to load reviews.");
    });
  }, [loadReviews]);

  async function onCreateReview(event: FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const accessToken = localStorage.getItem("accessToken");
      if (!accessToken) {
        throw new Error("Please login before posting a review.");
      }

      const response = await fetch(`${API_BASE_URL}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          targetType: "POI",
          targetId: poiId,
          rating,
          text
        })
      });

      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message || "Failed to create review");
      }

      setText("");
      setRating(5);
      await loadReviews();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Failed to create review");
    } finally {
      setLoading(false);
    }
  }

  async function onReportReview(reviewId: string) {
    setError("");
    try {
      const accessToken = localStorage.getItem("accessToken");
      if (!accessToken) {
        throw new Error("Please login before reporting reviews.");
      }

      const response = await fetch(`${API_BASE_URL}/reviews/${reviewId}/report`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({ reason: "Inappropriate or misleading content" })
      });

      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message || "Failed to report review");
      }
    } catch (reportError) {
      setError(reportError instanceof Error ? reportError.message : "Failed to report review");
    }
  }

  return (
    <section className="mt-8 rounded-box border border-base-300 bg-base-200 p-4">
      <h2 className="text-lg font-semibold">Reviews</h2>

      <form onSubmit={onCreateReview} className="mt-4 space-y-3">
        <div className="flex items-center gap-3">
          <label className="text-sm">Rating</label>
          <select
            className="select select-bordered select-sm"
            value={rating}
            onChange={(event) => setRating(Number(event.target.value))}
          >
            {[5, 4, 3, 2, 1].map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          <RatingStars rating={rating} />
        </div>

        <textarea
          className="textarea textarea-bordered w-full"
          rows={3}
          placeholder="Share your experience"
          value={text}
          onChange={(event) => setText(event.target.value)}
          minLength={5}
          required
        />

        <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
          {loading ? "Submitting..." : "Submit review"}
        </button>
      </form>

      {error ? <p className="mt-3 text-sm text-error">{error}</p> : null}

      <div className="mt-6 space-y-3">
        {reviews.length === 0 ? (
          <div className="rounded-box border border-dashed border-base-300 p-4 text-sm text-base-content/70">
            No reviews yet. Be the first to add one.
          </div>
        ) : (
          reviews.map((review) => (
            <article key={review.id} className="rounded-box border border-base-300 bg-base-100 p-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">{review.user.email}</p>
                <RatingStars rating={review.rating} />
              </div>
              <p className="mt-2 text-sm text-base-content/85">{review.text}</p>
              <div className="mt-3 flex items-center justify-between text-xs text-base-content/70">
                <span>{new Date(review.createdAt).toLocaleString()}</span>
                <button className="btn btn-ghost btn-xs" onClick={() => onReportReview(review.id)}>
                  Report
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
