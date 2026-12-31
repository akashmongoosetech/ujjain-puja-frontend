import { useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { newsletterApi } from '../../services/newsletterApi';
import {
  NEWSLETTER_MESSAGES,
  formatNewsletterSubscribeError,
  validateNewsletterEmailInput,
} from '../../utils/newsletterRules';

type FeedbackState =
  | { type: 'idle' }
  | { type: 'success'; message: string }
  | { type: 'duplicate' | 'error'; message: string };

export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>({ type: 'idle' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const check = validateNewsletterEmailInput(email);
    if (!check.valid) {
      setFeedback({
        type: 'error',
        message: check.error || NEWSLETTER_MESSAGES.INVALID_EMAIL,
      });
      return;
    }

    setSubmitting(true);
    setFeedback({ type: 'idle' });

    try {
      const res = await newsletterApi.subscribe(check.normalized);
      setEmail('');
      setFeedback({
        type: 'success',
        message: res.message || NEWSLETTER_MESSAGES.SUBSCRIBED,
      });
    } catch (err) {
      const mapped = formatNewsletterSubscribeError(err);
      setFeedback({
        type: mapped.code === 'EMAIL_ALREADY_EXISTS' ? 'duplicate' : 'error',
        message: mapped.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#36251C] border border-[#D4A64A]/25 rounded-2xl p-6 space-y-4">
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 rounded-xl bg-[#E87516]/15 border border-[#E87516]/30 flex items-center justify-center shrink-0">
          <Mail className="w-5 h-5 text-[#F3E4BE]" aria-hidden="true" />
        </span>
        <div>
          <h3 className="font-display text-lg font-semibold text-white leading-snug">
            Newsletter Subscription
          </h3>
          <p className="text-xs leading-relaxed text-[#FFF9F0]/75 mt-1">
            Receive auspicious dates, temple ritual guides, and seasonal travel updates.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div>
          <label htmlFor="footer-newsletter-email" className="sr-only">
            Email address for newsletter subscription
          </label>
          <input
            id="footer-newsletter-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            disabled={submitting}
            onChange={(e) => {
              setEmail(e.target.value);
              if (feedback.type !== 'idle') setFeedback({ type: 'idle' });
            }}
            placeholder="Enter your email address"
            aria-invalid={feedback.type === 'error' || feedback.type === 'duplicate'}
            aria-describedby={
              feedback.type !== 'idle' ? 'footer-newsletter-feedback' : undefined
            }
            className="w-full px-4 py-2.5 rounded-lg bg-[#261912] border border-[#F3E4BE]/25 text-sm text-white placeholder:text-[#FFF9F0]/45 focus:outline-none focus:border-[#E87516] focus:ring-2 focus:ring-[#E87516]/30 disabled:opacity-60 transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-65 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              Subscribing...
            </>
          ) : (
            <>
              Subscribe
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </>
          )}
        </button>

        {feedback.type !== 'idle' && (
          <div
            id="footer-newsletter-feedback"
            role={feedback.type === 'success' ? 'status' : 'alert'}
            aria-live="polite"
            className={`flex items-start gap-2 rounded-lg px-3.5 py-2.5 text-xs leading-relaxed border ${
              feedback.type === 'success'
                ? 'bg-emerald-950/60 border-emerald-400/40 text-emerald-100'
                : feedback.type === 'duplicate'
                ? 'bg-amber-950/60 border-amber-400/40 text-amber-100'
                : 'bg-rose-950/60 border-rose-400/40 text-rose-100'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-300" aria-hidden="true" />
            ) : (
              <AlertCircle
                className={`w-4 h-4 shrink-0 mt-0.5 ${
                  feedback.type === 'duplicate' ? 'text-amber-300' : 'text-rose-300'
                }`}
                aria-hidden="true"
              />
            )}
            <span>{feedback.message}</span>
          </div>
        )}
      </form>

      <p className="text-[11px] text-[#FFF9F0]/55 leading-relaxed">
        No login required. We respect your privacy and you can unsubscribe anytime.
      </p>
    </div>
  );
}
