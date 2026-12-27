import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  Loader2,
  LockKeyhole,
  ShieldCheck,
  Smartphone,
  XCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import hdmApi from '../../api/hdm';
import { useHdm } from '../../context/HdmContext';

const formatAmount = (amount) =>
  Number(amount || 0).toLocaleString('en-KE', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

export default function PayPage() {
  const { company } = useHdm();
  const [form, setForm] = useState({ description: '', phone: '', amount: '' });
  const [paymentMethod, setPaymentMethod] = useState('mpesa');
  const [payment, setPayment] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [formError, setFormError] = useState('');
  const [statusError, setStatusError] = useState('');
  const paymentId = payment?.id;
  const paymentStatus = payment?.status;

  useEffect(() => {
    if (!paymentId || !['pending', 'processing'].includes(paymentStatus)) return undefined;

    let active = true;
    let timer;

    const checkStatus = async () => {
      try {
        const latest = await hdmApi.getPublicPaymentStatus(paymentId);
        if (!active) return;
        setPayment((current) => ({ ...current, ...latest }));
        setStatusError('');
      } catch {
        if (active) {
          setStatusError('We’re still waiting for a payment update. Keep this page open.');
        }
      } finally {
        if (active) timer = setTimeout(checkStatus, 3500);
      }
    };

    timer = setTimeout(checkStatus, 2500);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [paymentId, paymentStatus]);

  const updateForm = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
    setFormError('');
  };

  const submitPayment = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setFormError('');

    try {
      const created = await hdmApi.createPublicPayment({
        description: form.description.trim(),
        phone: form.phone.trim(),
        amount: Number(form.amount),
      });
      setPayment(created);
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const downloadReceipt = async () => {
    if (!payment || payment.status !== 'success') return;

    setDownloading(true);
    setStatusError('');
    try {
      const blob = await hdmApi.downloadPublicReceipt(payment.id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Receipt-${payment.mpesaReceiptNumber || payment.invoiceNumber}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setStatusError(error.message || 'The receipt could not be downloaded. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const startAnotherPayment = () => {
    setPayment(null);
    setFormError('');
    setStatusError('');
  };

  const paid = payment?.status === 'success';
  const failed = payment && ['failed', 'cancelled'].includes(payment.status);

  return (
    <main className="theme-hdm min-h-screen bg-slate-50 text-slate-900">
      <div className="relative isolate overflow-hidden bg-[#071b35] text-white">
        <div className="absolute -left-24 -top-32 -z-10 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl sm:h-80 sm:w-80" />
        <div className="absolute -bottom-40 right-0 -z-10 h-80 w-80 rounded-full bg-cyan-400/15 blur-3xl sm:h-96 sm:w-96" />
        <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-8 sm:py-5">
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3" aria-label="HDM Technologies home">
            <img
              src="/logo.jpeg"
              alt=""
              className="h-9 w-9 rounded-xl bg-white object-contain p-1 sm:h-10 sm:w-10"
            />
            <span className="text-xs font-bold tracking-wide sm:text-base">
              {company?.name || 'HDM Technologies'}
            </span>
          </Link>
          <div className="hidden items-center gap-2 text-sm text-blue-100 sm:flex">
            <LockKeyhole className="h-4 w-4" />
            Secure payment
          </div>
        </header>

        <section className="mx-auto grid max-w-6xl gap-6 px-4 pb-12 pt-6 sm:gap-10 sm:px-8 sm:pb-20 sm:pt-9 md:grid-cols-[1fr_0.85fr] md:items-center md:gap-16 md:pb-28 md:pt-14">
          <div className="max-w-xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-200/20 bg-white/5 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-blue-100 sm:mb-5 sm:text-xs">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300 sm:h-4 sm:w-4" />
              SIMPLE · SAFE · INSTANT
            </div>
            <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:text-5xl">
              Make a payment,
              <span className="mt-1 block bg-gradient-to-r from-cyan-200 to-blue-300 bg-clip-text text-transparent">
                the easy way.
              </span>
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-blue-100/80 sm:mt-5 sm:text-base sm:leading-7 lg:text-lg">
              Pay securely with M-PESA. Enter your payment details and we’ll send a prompt straight to your phone.
            </p>
            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-blue-100/90 sm:mt-8 sm:gap-x-6 sm:gap-y-3 sm:text-sm">
              <span className="inline-flex items-center gap-1.5 sm:gap-2">
                <Smartphone className="h-3.5 w-3.5 text-cyan-200 sm:h-4 sm:w-4" />
                No card details needed
              </span>
              <span className="inline-flex items-center gap-1.5 sm:gap-2">
                <FileText className="h-3.5 w-3.5 text-cyan-200 sm:h-4 sm:w-4" />
                Instant official receipt
              </span>
            </div>
          </div>

          <section
            className="mx-auto w-full max-w-md rounded-2xl bg-white p-4 text-slate-900 shadow-[0_24px_80px_-28px_rgba(0,0,0,0.65)] transition-all duration-300 ease-out sm:rounded-3xl sm:p-6 md:p-8"
            aria-label="Payment form"
          >
            {payment ? (
              <div aria-live="polite" className="animate-[fadeIn_0.25s_ease-out]">
                {paid ? (
                  <>
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 sm:mb-5 sm:h-14 sm:w-14">
                      <CheckCircle2 className="h-7 w-7 sm:h-8 sm:w-8" />
                    </div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 sm:text-sm">
                      Payment confirmed
                    </p>
                    <h2 className="mt-1.5 text-xl font-bold sm:mt-2 sm:text-2xl">Thank you!</h2>
                    <p className="mt-2 text-xs leading-5 text-slate-500 sm:text-sm sm:leading-6">
                      Your payment is complete. Download your official receipt before leaving this page.
                    </p>
                    <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 sm:mt-6 sm:p-4">
                      <div className="flex justify-between gap-4 text-xs sm:text-sm">
                        <span className="text-slate-500">Amount paid</span>
                        <span className="font-bold">KES {formatAmount(payment.amount)}</span>
                      </div>
                      <div className="mt-2.5 flex justify-between gap-4 text-xs sm:mt-3 sm:text-sm">
                        <span className="text-slate-500">M-PESA receipt</span>
                        <span className="font-semibold">{payment.mpesaReceiptNumber || 'Confirmed'}</span>
                      </div>
                      <div className="mt-2.5 flex justify-between gap-4 text-xs sm:mt-3 sm:text-sm">
                        <span className="text-slate-500">Invoice</span>
                        <span className="font-semibold">{payment.invoiceNumber}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={downloadReceipt}
                      disabled={downloading}
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 transition-all duration-200 hover:bg-blue-700 active:scale-[0.99] disabled:cursor-wait disabled:opacity-70 sm:mt-5 sm:py-3.5 sm:text-sm"
                    >
                      {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                      {downloading ? 'Preparing receipt…' : 'Download official receipt'}
                    </button>
                    {statusError && <p className="mt-3 text-xs text-rose-600 sm:text-sm">{statusError}</p>}
                    <button
                      type="button"
                      onClick={startAnotherPayment}
                      className="mt-3 w-full text-xs font-medium text-slate-500 transition hover:text-slate-800 sm:mt-4 sm:text-sm"
                    >
                      Make another payment
                    </button>
                  </>
                ) : failed ? (
                  <>
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 sm:mb-5 sm:h-14 sm:w-14">
                      <XCircle className="h-7 w-7 sm:h-8 sm:w-8" />
                    </div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-700 sm:text-sm">
                      Payment not completed
                    </p>
                    <h2 className="mt-1.5 text-xl font-bold sm:mt-2 sm:text-2xl">Let’s try again</h2>
                    <p className="mt-2 text-xs leading-5 text-slate-500 sm:text-sm sm:leading-6">
                      The payment wasn’t confirmed. You can try again with the same details or review them first.
                    </p>
                    <button
                      type="button"
                      onClick={startAnotherPayment}
                      className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-xs font-semibold text-white transition-all duration-200 hover:bg-blue-700 active:scale-[0.99] sm:mt-6 sm:py-3.5 sm:text-sm"
                    >
                      Try another payment
                      <ArrowLeft className="h-4 w-4 rotate-180" />
                    </button>
                  </>
                ) : (
                  <>
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 sm:mb-5 sm:h-14 sm:w-14">
                      <Smartphone className="h-6 w-6 sm:h-7 sm:w-7" />
                    </div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-700 sm:text-sm">
                      Waiting for M-PESA
                    </p>
                    <h2 className="mt-1.5 text-xl font-bold sm:mt-2 sm:text-2xl">Check your phone</h2>
                    <p className="mt-2 text-xs leading-5 text-slate-500 sm:text-sm sm:leading-6">
                      Enter your M-PESA PIN on the prompt to complete the payment. Keep this page open while we confirm it.
                    </p>
                    <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50/70 p-3.5 sm:mt-6 sm:p-4">
                      <div className="flex items-start gap-2.5 sm:gap-3">
                        <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-blue-600 sm:h-5 sm:w-5" />
                        <div>
                          <p className="text-xs font-semibold text-slate-800 sm:text-sm">Prompt sent to your phone</p>
                          <p className="mt-1 text-[11px] leading-4 text-slate-500 sm:text-xs sm:leading-5">
                            If you don’t see it, check your phone and make sure it has network coverage.
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex justify-between gap-4 text-xs sm:mt-5 sm:text-sm">
                      <span className="text-slate-500">Amount</span>
                      <span className="font-bold">KES {formatAmount(payment.amount)}</span>
                    </div>
                    <div className="mt-2 flex justify-between gap-4 text-xs sm:text-sm">
                      <span className="text-slate-500">Invoice</span>
                      <span className="font-semibold">{payment.invoiceNumber}</span>
                    </div>
                    {statusError && <p className="mt-3 text-xs text-amber-700 sm:mt-4 sm:text-sm">{statusError}</p>}
                    <p className="mt-4 text-center text-[11px] text-slate-400 sm:mt-5 sm:text-xs">This page updates automatically</p>
                  </>
                )}
              </div>
            ) : (
              <>
                <div className="mb-4 flex items-start justify-between gap-3 sm:mb-6 sm:gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-600 sm:text-xs">M-PESA checkout</p>
                    <h2 className="mt-1.5 text-xl font-bold tracking-tight sm:mt-2 sm:text-2xl">Payment details</h2>
                    <p className="mt-1 text-xs text-slate-500 sm:text-sm">Fill in the details to receive your payment prompt.</p>
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 sm:h-11 sm:w-11">
                    <ShieldCheck className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                </div>

                <fieldset className="mb-4 sm:mb-5">
                  <legend className="mb-2 text-xs font-semibold text-slate-700 sm:text-sm">Choose payment method</legend>
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 transition sm:p-3.5 ${
                      paymentMethod === 'mpesa' ? 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-500/10' : 'border-slate-200'
                    }`}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="mpesa"
                        checked={paymentMethod === 'mpesa'}
                        onChange={() => setPaymentMethod('mpesa')}
                        className="h-4 w-4 accent-blue-600"
                      />
                      <Smartphone className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span className="text-xs font-semibold text-slate-800 sm:text-sm">M-PESA</span>
                    </label>
                    <label className="flex cursor-not-allowed items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 opacity-60 sm:p-3.5">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="paystack"
                        disabled
                        className="h-4 w-4 accent-blue-600"
                      />
                      <CreditCard className="h-4 w-4 shrink-0 text-slate-500" />
                      <span>
                        <span className="block text-xs font-semibold text-slate-700 sm:text-sm">Paystack</span>
                        <span className="block text-[10px] text-slate-500 sm:text-[11px]">Temporarily disabled</span>
                      </span>
                    </label>
                  </div>
                </fieldset>

                <form onSubmit={submitPayment} className="space-y-3.5 sm:space-y-4">
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-700 sm:text-sm">Payment reason</span>
                    <input
                      name="description"
                      value={form.description}
                      onChange={updateForm}
                      maxLength={120}
                      required
                      placeholder="e.g. Website design deposit"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 sm:px-4 sm:py-3"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-700 sm:text-sm">M-PESA phone number</span>
                    <div className="flex overflow-hidden rounded-xl border border-slate-200 transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
                      <span className="flex items-center border-r border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-500 sm:px-3 sm:text-sm">KE</span>
                      <input
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        value={form.phone}
                        onChange={updateForm}
                        required
                        autoComplete="tel"
                        placeholder="07XX XXX XXX"
                        className="min-w-0 flex-1 px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 sm:px-4 sm:py-3"
                      />
                    </div>
                    <span className="mt-1.5 block text-[11px] text-slate-400 sm:text-xs">Use a Kenyan number registered for M-PESA.</span>
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold text-slate-700 sm:text-sm">Amount (KES)</span>
                    <div className="flex overflow-hidden rounded-xl border border-slate-200 transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
                      <span className="flex items-center border-r border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-500 sm:px-3 sm:text-sm">KES</span>
                      <input
                        name="amount"
                        type="number"
                        inputMode="numeric"
                        min="1"
                        max="250000"
                        step="1"
                        value={form.amount}
                        onChange={updateForm}
                        required
                        placeholder="0"
                        className="min-w-0 flex-1 px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 sm:px-4 sm:py-3"
                      />
                    </div>
                  </label>

                  {formError && (
                    <div role="alert" className="flex gap-2 rounded-xl border border-rose-100 bg-rose-50 px-3 py-2.5 text-xs text-rose-700 sm:px-3.5 sm:py-3 sm:text-sm">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 transition-all duration-200 hover:bg-blue-700 active:scale-[0.99] disabled:cursor-wait disabled:opacity-70 sm:py-3.5 sm:text-sm"
                  >
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <LockKeyhole className="h-4 w-4" />}
                    {submitting ? 'Sending secure prompt…' : 'Continue to M-PESA'}
                  </button>
                </form>

                <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] leading-4 text-slate-400 sm:mt-5 sm:text-xs sm:leading-5">
                  <LockKeyhole className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
                  Your payment details are sent securely.
                </p>
              </>
            )}
          </section>
        </section>
      </div>

      <footer className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-1.5 px-4 py-4 text-[11px] text-slate-400 sm:flex-row sm:gap-2 sm:px-8 sm:py-5 sm:text-xs">
        <span>© {new Date().getFullYear()} {company?.name || 'HDM Technologies'}</span>
        <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" /> Payments powered by M-PESA</span>
      </footer>
    </main>
  );
}