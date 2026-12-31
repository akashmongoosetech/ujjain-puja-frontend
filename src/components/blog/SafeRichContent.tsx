import { useMemo } from 'react';
import { sanitizeRichHtml } from '../../utils/blogHelpers';

interface SafeRichContentProps {
  html: string;
  className?: string;
}

export function SafeRichContent({ html, className = '' }: SafeRichContentProps) {
  const cleanHtml = useMemo(() => sanitizeRichHtml(html || ''), [html]);

  if (!cleanHtml) return null;

  return (
    <div
      className={`text-[15.5px] leading-relaxed text-[#35251D]/90 [&_h1]:font-display [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:text-[#35251D] [&_h1]:mt-8 [&_h1]:mb-3 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-[#701F27] [&_h2]:mt-7 [&_h2]:mb-3 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-[#35251D] [&_h3]:mt-5 [&_h3]:mb-2 [&_p]:mb-4 [&_strong]:font-semibold [&_strong]:text-[#35251D] [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4 [&_ol]:space-y-1.5 [&_blockquote]:border-l-4 [&_blockquote]:border-[#D4A64A] [&_blockquote]:bg-[#FBF2E4]/60 [&_blockquote]:px-5 [&_blockquote]:py-3 [&_blockquote]:rounded-r-lg [&_blockquote]:italic [&_blockquote]:text-[#665045] [&_blockquote]:my-5 [&_a]:text-[#701F27] [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-[#E87516] [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-xl [&_img]:border [&_img]:border-[#E8D9C3] [&_img]:my-5 [&_table]:w-full [&_table]:border-collapse [&_table]:my-5 [&_table]:text-sm [&_th]:border [&_th]:border-[#E8D9C3] [&_th]:bg-[#FBF2E4] [&_th]:px-3.5 [&_th]:py-2.5 [&_th]:text-left [&_th]:font-semibold [&_th]:text-[#35251D] [&_td]:border [&_td]:border-[#E8D9C3] [&_td]:px-3.5 [&_td]:py-2.5 [&_td]:text-[#665045] ${className}`}
      dangerouslySetInnerHTML={{ __html: cleanHtml }}
    />
  );
}
