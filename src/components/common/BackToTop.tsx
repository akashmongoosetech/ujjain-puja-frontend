import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 520);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      className="fixed bottom-20 md:bottom-6 left-4 z-40 w-11 h-11 rounded-full bg-[#701F27] text-white shadow-md hover:bg-[#54151B] transition-colors flex items-center justify-center cursor-pointer no-print"
    >
      <ArrowUp className="w-4 h-4" />
    </button>
  );
}
