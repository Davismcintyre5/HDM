import { HiExternalLink, HiStar } from 'react-icons/hi';
import { Link } from 'react-router-dom';
import { useHdm } from '../../context/HdmContext';

export default function ReviewsPage() {
  const { reviews } = useHdm();

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold">Client Reviews</h1>
        <p className="text-sm text-[var(--text-muted)] mt-2">
          Approved reviews from clients we have worked with
        </p>
      </div>

      {!reviews.length ? (
        <div className="text-center py-16 rounded-2xl border border-[var(--border-color)]">
          <p className="text-[var(--text-muted)]">No published reviews yet.</p>
          <Link to="/review" className="inline-block mt-4 text-[var(--accent)] font-semibold">
            Submit a review
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {reviews.map((review) => (
            <article key={review._id} className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 flex flex-col">
              <div className="flex text-yellow-400 mb-3" aria-label={`${review.rating || 5} stars`}>
                {[1, 2, 3, 4, 5].map((star) => <HiStar key={star} className={`w-4 h-4 ${star <= (review.rating || 5) ? 'fill-yellow-400' : 'text-gray-300'}`} />)}
              </div>
              <blockquote className="text-sm leading-relaxed flex-1">“{review.review}”</blockquote>
              {review.details && <p className="text-xs text-[var(--text-muted)] mt-3">{review.details}</p>}
              {review.images?.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-4">
                  {review.images.slice(0, 5).map((image) => {
                    const url = typeof image === 'string' ? image : image.url;
                    return <img key={url} src={url} alt={review.projectName} className="h-24 w-full rounded-lg object-cover" loading="lazy" />;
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
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
