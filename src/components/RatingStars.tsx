interface Props {
  rating?: number;
  onChange: (rating?: number) => void;
}

/** 1～5 顆星；再按一次目前的星數會取消評分。 */
export default function RatingStars({ rating, onChange }: Props) {
  return (
    <div className="rating" role="group" aria-label="評分">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={rating !== undefined && n <= rating ? "rating__star on" : "rating__star"}
          aria-label={`${n} 顆星`}
          aria-pressed={rating === n}
          onClick={() => onChange(rating === n ? undefined : n)}
        >
          ★
        </button>
      ))}
    </div>
  );
}
