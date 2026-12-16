import { useState } from 'react';
import hdmApi from '../../api/hdm';
import { HiCheckCircle, HiStar } from 'react-icons/hi';
import { Link } from 'react-router-dom';

const initialForm = {
  name: '',
  role: '',
  rating: 5,
  email: '',
  phone: '',
  projectName: '',
  review: '',
};

export default function ReviewPage() {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const setField = (field) => (event) => {
    setForm((current) => ({
      ...current,
      [field]: field === 'rating' ? Number(event.target.value) : event.target.value,
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await hdmApi.submitReview(form);
      setSubmitted(true);
      setForm(initialForm);
    } catch (err) {
      setError(err.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <HiCheckCircle className="w-16 h-16 mx-auto text-green-500 mb-4" />
        <h1 className="text-3xl font-bold mb-3">Thank you!</h1>
        <p className="text-[var(--text-muted)] mb-6">
          Your review has been submitted and is awaiting approval.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="px-5 py-2.5 rounded-lg bg-[var(--accent)] text-white font-medium"
          >
            Submit another review
          </button>
          <Link
            to="/"
            className="px-5 py-2.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] font-medium"
          >
            Return home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <HiStar className="w-10 h-10 mx-auto text-yellow-500 mb-3" />
        <h1 className="text-3xl font-bold mb-2">Leave a Client Review</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Tell us about your experience with our team or project.
        </p>
      </div>

      <form onSubmit={submit} className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 sm:p-7 space-y-5">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        <fieldset>
          <legend className="block text-sm font-medium mb-2">Rating *</legend>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((rating) => (
              <button
                key={rating}
                type="button"
                onClick={() => setForm((current) => ({ ...current, rating }))}
                className="p-0.5"
                aria-label={`${rating} star${rating === 1 ? '' : 's'}`}
              >
                <HiStar className={`w-8 h-8 ${rating <= form.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
              </button>
            ))}
            <span className="ml-2 text-sm text-[var(--text-muted)]">{form.rating}/5</span>
          </div>
        </fieldset>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="text-sm">
            <span className="block font-medium mb-1.5">Name *</span>
            <input required maxLength={120} value={form.name} onChange={setField('name')} className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2.5" />
          </label>
          <label className="text-sm">
            <span className="block font-medium mb-1.5">Role / Position</span>
            <input maxLength={120} value={form.role} onChange={setField('role')} placeholder="e.g. CEO" className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2.5" />
          </label>
          <label className="text-sm">
            <span className="block font-medium mb-1.5">Email</span>
            <input type="email" maxLength={254} value={form.email} onChange={setField('email')} className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2.5" />
          </label>
          <label className="text-sm">
            <span className="block font-medium mb-1.5">Phone</span>
            <input type="tel" maxLength={40} value={form.phone} onChange={setField('phone')} className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2.5" />
          </label>
          <label className="text-sm">
            <span className="block font-medium mb-1.5">Project name *</span>
            <input required maxLength={160} value={form.projectName} onChange={setField('projectName')} className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2.5" />
          </label>
        </div>
        <label className="block text-sm">
          <span className="block font-medium mb-1.5">Review *</span>
          <textarea required rows={6} maxLength={5000} value={form.review} onChange={setField('review')} className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2.5 resize-y" />
        </label>
        <button type="submit" disabled={submitting} className="w-full rounded-lg bg-[var(--accent)] text-white px-5 py-3 font-semibold disabled:opacity-60">
          {submitting ? 'Submitting...' : 'Submit review'}
        </button>
      </form>
    </div>
  );
}
