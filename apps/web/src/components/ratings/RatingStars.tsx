type RatingStarsProps = {
  rating: number;
  max?: number;
};

export function RatingStars({ rating, max = 5 }: RatingStarsProps) {
  const safeRating = Math.max(0, Math.min(max, Math.round(rating)));

  return (
    <span className="inline-flex items-center gap-1" aria-label={`Rating ${safeRating} out of ${max}`}>
      {Array.from({ length: max }).map((_, index) => {
        const active = index < safeRating;
        return (
          <span key={index} className={active ? "text-warning" : "text-base-300"}>
            ★
          </span>
        );
      })}
    </span>
  );
}
