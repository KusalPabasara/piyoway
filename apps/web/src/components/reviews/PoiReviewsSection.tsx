"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { RatingStars } from "../ratings/RatingStars";
import { Flag, X } from "lucide-react";

type ReviewTarget = "POI" | "LISTING";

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

export function TargetReviewsSection({
  targetType,
  targetId,
  title = "Reviews",
  className = "mt-8",
}: {
  targetType: ReviewTarget;
  targetId: string;
  title?: string;
  className?: string;
}) {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportingId, setReportingId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState("Spam");

  const loadReviews = useCallback(async () => {
    const response = await fetch(`${API_BASE_URL}/reviews?targetType=${targetType}&targetId=${targetId}&page=1&limit=20`, {
      cache: "no-store"
    });
    const payload = await response.json();
    if (response.ok && payload.success) {
      const data = payload.data as ReviewsResponse;
      setReviews(data.items);
    }
  }, [targetId, targetType]);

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
          targetType,
          targetId,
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

  async function onReportReview(reviewId: string, reason: string) {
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
        body: JSON.stringify({ reason })
      });

      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message || "Failed to report review");
      }
      alert("Report submitted successfully.");
    } catch (reportError) {
      setError(reportError instanceof Error ? reportError.message : "Failed to report review");
    }
  }

  const openReportModal = (id: string) => {
    setReportingId(id);
    setReportModalOpen(true);
  };

  const closeReportModal = () => {
    setReportModalOpen(false);
    setReportingId(null);
    setReportReason("Spam");
  };

  const handleReportSubmit = async () => {
    if (reportingId) {
      await onReportReview(reportingId, reportReason);
      closeReportModal();
    }
  };

  return (
    <section className={`${className} rounded-box border border-base-300 bg-base-200 p-4`}>
      <h2 className="text-lg font-semibold">{title}</h2>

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
                <button className="btn btn-ghost btn-xs text-base-content/50 hover:text-error" onClick={() => openReportModal(review.id)}>
                  <Flag className="w-3 h-3 mr-1" /> Report
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Report Modal */}
      {reportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-base-100 rounded-box max-w-sm w-full p-6 shadow-xl relative animate-in fade-in zoom-in duration-200">
            <button onClick={closeReportModal} className="absolute top-4 right-4 btn btn-circle btn-ghost btn-sm">
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-bold text-lg mb-4">Report Review</h3>
            <p className="text-sm mb-4">Why are you reporting this review?</p>

            <div className="form-control">
              <label className="label cursor-pointer justify-start gap-2">
                <input type="radio" name="reason" className="radio radio-primary radio-sm" checked={reportReason === "Spam"} onChange={() => setReportReason("Spam")} />
                <span className="label-text">Spam or advertising</span>
              </label>
              <label className="label cursor-pointer justify-start gap-2">
                <input type="radio" name="reason" className="radio radio-primary radio-sm" checked={reportReason === "Inappropriate"} onChange={() => setReportReason("Inappropriate")} />
                <span className="label-text">Inappropriate content</span>
              </label>
              <label className="label cursor-pointer justify-start gap-2">
                <input type="radio" name="reason" className="radio radio-primary radio-sm" checked={reportReason === "Misleading"} onChange={() => setReportReason("Misleading")} />
                <span className="label-text">Misleading information</span>
              </label>
              <label className="label cursor-pointer justify-start gap-2">
                <input type="radio" name="reason" className="radio radio-primary radio-sm" checked={reportReason === "Other"} onChange={() => setReportReason("Other")} />
                <span className="label-text">Other</span>
              </label>
            </div>

            <div className="modal-action mt-6">
              <button className="btn btn-ghost" onClick={closeReportModal}>Cancel</button>
              <button className="btn btn-error" onClick={handleReportSubmit}>Submit Report</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function PoiReviewsSection({ poiId }: { poiId: string }) {
  return <TargetReviewsSection targetType="POI" targetId={poiId} />;
}
