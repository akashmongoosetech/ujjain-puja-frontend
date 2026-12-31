import { Mail, ExternalLink } from 'lucide-react';

interface EmailInboxButtonProps {
  email: string | undefined;
}

const GMAIL_INBOX_URL = 'https://mail.google.com/mail/u/0/#inbox';

export function EmailInboxButton({ email }: EmailInboxButtonProps) {
  const handleOpenInbox = () => {
    window.open(GMAIL_INBOX_URL, '_blank', 'noopener,noreferrer');
  };

  if (!email) return null;

  return (
    <button
      type="button"
      onClick={handleOpenInbox}
      aria-label="Open Gmail inbox"
      title="Open Gmail inbox"
      className="relative p-2 rounded-lg text-[#35251D] hover:bg-[#FBF2E4] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E87516]"
    >
      <Mail className="w-5 h-5 shrink-0" aria-hidden="true" />
      <ExternalLink
        className="absolute top-0 right-0 w-2.5 h-2.5 text-[#9a836d] shrink-0"
        aria-hidden="true"
      />
    </button>
  );
}
