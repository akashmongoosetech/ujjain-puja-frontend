import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, MailX } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { newsletterApi } from '../../services/newsletterApi';
import {
  NEWSLETTER_MESSAGES,
  isValidUnsubscribeToken,
} from '../../utils/newsletterRules';

export function NewsletterUnsubscribePage() {
  const { token: paramToken } = useParams();
  const [searchParams] = useSearchParams();
  const token = (paramToken || searchParams.get('token') || '').trim();

  const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>(
    token ? 'idle' : 'error'
  );
  const [message, setMessage] = useState(
    token ? '' : NEWSLETTER_MESSAGES.INVALID_TOKEN
  );

  useEffect(() => {
    if (!token || !isValidUnsubscribeToken(token)) {
      setState('error');
      setMessage(NEWSLETTER_MESSAGES.INVALID_TOKEN);
    }
  }, [token]);

  const handleConfirmUnsubscribe = async () => {
    if (!isValidUnsubscribeToken(token)) {
      setState('error');
      setMessage(NEWSLETTER_MESSAGES.INVALID_TOKEN);
      return;
    }

    setState('loading');
    setMessage('');
    try {
      const res = await newsletterApi.unsubscribe(token);
      setState('success');
      setMessage(res.message || NEWSLETTER_MESSAGES.UNSUBSCRIBED);
    } catch {
      setState('error');
      setMessage(NEWSLETTER_MESSAGES.INVALID_TOKEN);
    }
  };

  return (
    <>
      <Seo
        title="Newsletter Unsubscribe | Ujjain Puja"
        description="Manage your email newsletter subscription preference."
        noIndex
      />

      <section className="max-w-xl mx-auto px-4 sm:px-6 py-20">
        <div className="bg-white border border-[#E8D9C3] rounded-2xl p-8 text-center space-y-5">
          {state === 'success' ? (
            <>
              <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" aria-hidden="true" />
              <h1 className="font-display text-3xl font-bold text-[#35251D]">Unsubscribed</h1>
              <p className="text-sm text-[#665045] leading-relaxed">{message}</p>
            </>
          ) : state === 'error' ? (
            <>
              <AlertCircle className="w-12 h-12 text-[#701F27] mx-auto" aria-hidden="true" />
              <h1 className="font-display text-3xl font-bold text-[#35251D]">
                Unable to Unsubscribe
              </h1>
              <p className="text-sm text-[#665045] leading-relaxed">{message}</p>
            </>
          ) : (
            <>
              <MailX className="w-12 h-12 text-[#E87516] mx-auto" aria-hidden="true" />
              <h1 className="font-display text-3xl font-bold text-[#35251D]">
                Unsubscribe from Newsletter
              </h1>
              <p className="text-sm text-[#665045] leading-relaxed">
                Confirm below to stop receiving newsletter updates from Ujjain Puja. You do not need
                to log in.
              </p>
              <button
                type="button"
                disabled={state === 'loading'}
                onClick={() => void handleConfirmUnsubscribe()}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#701F27] hover:bg-[#54151B] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {state === 'loading' && (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                )}
                Confirm Unsubscribe
              </button>
            </>
          )}

          <div className="pt-4 border-t border-[#E8D9C3]">
            <Link to="/" className="text-sm font-semibold text-[#701F27] hover:underline">
              Return to Home Page
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
