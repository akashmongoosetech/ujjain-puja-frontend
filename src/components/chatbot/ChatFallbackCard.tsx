import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MessageCircle, Phone, Send } from 'lucide-react';
import type { ChatFallbackContact, CustomerQueryRecord } from '../../types/chat';
import { validateCustomerQueryForm } from '../../utils/chatRag';

interface ChatFallbackCardProps {
  contact: ChatFallbackContact;
  initialQuery: string;
  sessionId: string;
  onSubmitQuery: (payload: {
    fullName: string;
    email: string;
    mobile: string;
    query: string;
    additionalDetails?: string;
    sessionId: string;
  }) => Promise<CustomerQueryRecord>;
}

export function ChatFallbackCard({
  contact,
  initialQuery,
  sessionId,
  onSubmitQuery,
}: ChatFallbackCardProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [queryText, setQueryText] = useState(initialQuery);
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<CustomerQueryRecord | null>(null);

  const hasDirectContact = Boolean(
    contact.contactNumber || contact.whatsappConfigured || contact.supportEmail
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const validation = validateCustomerQueryForm({
      fullName,
      email,
      mobile,
      query: queryText,
      additionalDetails,
    });
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      const record = await onSubmitQuery({
        fullName: fullName.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        query: queryText.trim(),
        additionalDetails: additionalDetails.trim(),
        sessionId,
      });
      setSubmittedRecord(record);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not submit your query right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const fieldIdPrefix = `chat-qry-${sessionId.slice(-6)}`;

  return (
    <div className="bg-[#FBF2E4] border border-[#E8D9C3] rounded-2xl p-3.5 space-y-3">
      {hasDirectContact && (
        <div className="space-y-2 pb-3 border-b border-[#E8D9C3]">
          <p className="text-xs font-semibold text-[#701F27]">Direct Support</p>
          <div className="flex flex-wrap gap-2">
            {contact.contactNumber && contact.phoneHref && (
              <a
                href={contact.phoneHref}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E8D9C3] text-xs font-medium text-[#35251D] hover:border-[#E87516] transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#E87516]" aria-hidden="true" />
                <span className="tabular-nums">{contact.contactNumber}</span>
              </a>
            )}
            {contact.whatsappConfigured && contact.whatsappHref && (
              <a
                href={`${contact.whatsappHref}?text=${encodeURIComponent(
                  `Namaste, I have a query: ${initialQuery}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#256D43] text-white text-xs font-medium hover:bg-[#1D5735] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                WhatsApp
              </a>
            )}
            {contact.supportEmail && contact.emailHref && (
              <a
                href={contact.emailHref}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E8D9C3] text-xs font-medium text-[#35251D] hover:border-[#E87516] transition-colors max-w-full"
              >
                <Mail className="w-3.5 h-3.5 text-[#701F27] shrink-0" aria-hidden="true" />
                <span className="truncate">{contact.supportEmail}</span>
              </a>
            )}
          </div>
        </div>
      )}

      {submittedRecord ? (
        <div className="bg-white border border-emerald-200 rounded-xl p-3 space-y-1.5">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-emerald-900">
                Query submitted successfully
              </p>
              <p className="text-xs text-[#35251D] mt-0.5 leading-relaxed">
                Thank you for contacting us! Our team will get back to you soon.
              </p>
              <p className="text-[11px] text-[#665045] mt-1 tabular-nums">
                Reference ID: <span className="font-semibold text-[#701F27]">{submittedRecord.referenceId}</span> · Status: {submittedRecord.status}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
          <p className="text-xs font-semibold text-[#701F27]">Submit Your Query</p>

          <div>
            <label htmlFor={`${fieldIdPrefix}-name`} className="block text-[11px] font-medium text-[#35251D] mb-0.5">
              Full Name *
            </label>
            <input
              id={`${fieldIdPrefix}-name`}
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="w-full px-3 py-1.5 rounded-lg border border-[#E8D9C3] bg-white text-xs text-[#35251D] placeholder:text-[#665045]/60"
            />
            {errors.fullName && <p className="text-[11px] text-rose-700 mt-0.5">{errors.fullName}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label htmlFor={`${fieldIdPrefix}-email`} className="block text-[11px] font-medium text-[#35251D] mb-0.5">
                Email Address *
              </label>
              <input
                id={`${fieldIdPrefix}-email`}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="devotee@sosapient.in"
                className="w-full px-3 py-1.5 rounded-lg border border-[#E8D9C3] bg-white text-xs text-[#35251D] placeholder:text-[#665045]/60"
              />
              {errors.email && <p className="text-[11px] text-rose-700 mt-0.5">{errors.email}</p>}
            </div>
            <div>
              <label htmlFor={`${fieldIdPrefix}-mobile`} className="block text-[11px] font-medium text-[#35251D] mb-0.5">
                Mobile Number *
              </label>
              <input
                id={`${fieldIdPrefix}-mobile`}
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-3 py-1.5 rounded-lg border border-[#E8D9C3] bg-white text-xs text-[#35251D] placeholder:text-[#665045]/60 tabular-nums"
              />
              {errors.mobile && <p className="text-[11px] text-rose-700 mt-0.5">{errors.mobile}</p>}
            </div>
          </div>

          <div>
            <label htmlFor={`${fieldIdPrefix}-query`} className="block text-[11px] font-medium text-[#35251D] mb-0.5">
              Your Query *
            </label>
            <textarea
              id={`${fieldIdPrefix}-query`}
              rows={2}
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-[#E8D9C3] bg-white text-xs text-[#35251D] resize-none"
            />
            {errors.query && <p className="text-[11px] text-rose-700 mt-0.5">{errors.query}</p>}
          </div>

          <div>
            <label htmlFor={`${fieldIdPrefix}-extra`} className="block text-[11px] font-medium text-[#35251D] mb-0.5">
              Additional Details (optional)
            </label>
            <input
              id={`${fieldIdPrefix}-extra`}
              type="text"
              value={additionalDetails}
              onChange={(e) => setAdditionalDetails(e.target.value)}
              placeholder="Preferred date, city, or ritual notes"
              className="w-full px-3 py-1.5 rounded-lg border border-[#E8D9C3] bg-white text-xs text-[#35251D] placeholder:text-[#665045]/60"
            />
          </div>

          {submitError && <p className="text-[11px] text-rose-700">{submitError}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            {submitting ? 'Submitting...' : 'Submit Query'}
          </button>
        </form>
      )}
    </div>
  );
}
