import { Landmark, Video } from 'lucide-react';
import type { PujaMode } from '../../types';

interface PujaModeBadgeProps {
  mode?: PujaMode;
  compact?: boolean;
}

export function PujaModeBadge({ mode, compact = false }: PujaModeBadgeProps) {
  if (mode === 'ONLINE') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-md border font-medium whitespace-nowrap ${
          compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
        } bg-indigo-50 text-indigo-800 border-indigo-200`}
      >
        <Video className="w-3 h-3 shrink-0" aria-hidden="true" />
        ONLINE
      </span>
    );
  }

  if (mode === 'OFFLINE') {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-md border font-medium whitespace-nowrap ${
          compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
        } bg-[#FFF2E6] text-[#9A4707] border-[#E87516]/35`}
      >
        <Landmark className="w-3 h-3 shrink-0" aria-hidden="true" />
        OFFLINE
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center rounded-md border font-medium whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
      } bg-stone-100 text-stone-600 border-stone-200`}
    >
      LEGACY
    </span>
  );
}
