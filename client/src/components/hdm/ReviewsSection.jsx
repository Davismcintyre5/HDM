import { useHdm } from '../../context/HdmContext';
import { HiExternalLink, HiStar } from 'react-icons/hi';
import { Link } from 'react-router-dom';

export default function ReviewsSection() {
  const { reviews } = useHdm();
  if (!reviews?.length) return null;

  return (
    <section className="my-16">
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold">Client Reviews</h2>
        <p className="text-sm text-[var(--text-muted)] mt-2">What clients say about our work</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {reviews.slice(0, 4).map((review) => (
          <article key={review._id} className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 flex flex-col">
            <div className="flex text-yellow-400 mb-3" aria-label={`${review.rating || 5} stars`}>
              {[1, 2, 3, 4, 5].map((star) => <HiStar key={star} className={`w-4 h-4 ${star <= (review.rating || 5) ? 'fill-yellow-400' : 'text-gray-300'}`} />)}
            </div>
            <blockquote className="text-sm leading-relaxed flex-1">“{review.review}”</blockquote>
            {review.details && <p className="text-xs text-[var(--text-muted)] mt-3">{review.details}</p>}
            {review.images?.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mt-4">
                {review.images.slice(0, 5).map((image) => {
                  const url = typeof image === 'string' ? image : image.url;
                  return <img key={url} src={url} alt={review.projectName} className="h-20 w-full rounded-lg object-cover" loading="lazy" />;
                })}
              </div>
            )}
            <div className="mt-4 pt-4 border-t border-[var(--border-color)] flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-sm">{review.name}</p>
                {review.role && <p className="text-xs text-[var(--text-secondary)]">{review.role}</p>}
                {review.projectName && <p className="text-xs text-[var(--text-muted)]">{review.projectName}</p>}
              </div>
              {review.projectUrl && (
                <a
                  href={review.projectUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                >
                  View project
                  <HiExternalLink className="w-5 h-5" />
                </a>
              )}
              <Link
                to="/reviews"
                className="ml-auto rounded-md border border-[var(--border-color)] px-2.5 py-1 text-xs font-medium text-[var(--accent)] hover:border-[var(--accent)] transition"
              >
                View
              </Link>
            </div>
          </article>
        ))}
      </div>
      {reviews.length > 4 && (
        <div className="text-center mt-8">
          <Link
            to="/reviews"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] text-sm font-semibold hover:border-[var(--accent)] transition"
          >
            View all reviews ({reviews.length})
          </Link>
        </div>
      )}
      <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 text-center">
        <p className="text-sm text-[var(--text-muted)]">Want to submit a review?</p>
        <Link
          to="/review"
          className="inline-flex items-center justify-center rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90 transition"
        >
          Write a review
        </Link>
      </div>
    </section>
  );
}
