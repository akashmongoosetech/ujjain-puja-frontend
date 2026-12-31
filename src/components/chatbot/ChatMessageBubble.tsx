import { Link } from 'react-router-dom';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import type { ChatMessageItem } from '../../types/chat';

interface ChatMessageBubbleProps {
  message: ChatMessageItem;
  onRetry?: (originalQuery: string) => void;
}

function renderSafeFormattedLines(text: string) {
  const lines = String(text || '').split('\n');
  return lines.map((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={idx} className="h-2" aria-hidden="true" />;
    }
    const isBullet = /^([•\-*])\s+/.test(trimmed);
    const content = isBullet ? trimmed.replace(/^([•\-*])\s+/, '') : trimmed;

    return (
      <p
        key={idx}
        className={`text-[13.5px] leading-relaxed break-words ${isBullet ? 'pl-3.5 relative' : ''}`}
      >
        {isBullet && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-[0.52em] w-1.5 h-1.5 rounded-full bg-[#D4A64A]"
          />
        )}
        {content}
      </p>
    );
  });
}

export function ChatMessageBubble({ message, onRetry }: ChatMessageBubbleProps) {
  const isUser = message.sender === 'USER';
  const timeLabel = new Date(message.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-[#701F27] text-white px-3.5 py-2.5 shadow-sm">
          <p className="text-[13.5px] leading-relaxed whitespace-pre-wrap break-words">
            {message.content}
          </p>
          <p className="text-[10.5px] text-white/70 text-right mt-1 tabular-nums">{timeLabel}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start">
      <div
        className={`max-w-[92%] rounded-2xl rounded-bl-sm px-3.5 py-2.5 border ${
          message.failed
            ? 'bg-rose-50 border-rose-200 text-rose-900'
            : 'bg-white border-[#E8D9C3] text-[#35251D] shadow-xs'
        }`}
      >
        {message.streaming && !message.content ? (
          <div className="flex items-center gap-1.5 py-1" aria-label="Assistant is typing">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E87516] animate-bounce [animation-delay:-0.2s]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#E87516] animate-bounce [animation-delay:-0.1s]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#E87516] animate-bounce" />
          </div>
        ) : (
          <div className="space-y-1">{renderSafeFormattedLines(message.content)}</div>
        )}

        {message.failed && message.originalQuery && onRetry && (
          <button
            type="button"
            onClick={() => onRetry(message.originalQuery!)}
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#701F27] hover:text-[#54151B] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Retry message
          </button>
        )}

        {!message.streaming && !message.isFallback && message.sources && message.sources.length > 0 && (
          <div className="mt-2.5 pt-2 border-t border-[#E8D9C3]/70">
            <p className="text-[11px] font-medium text-[#665045] mb-1">Related pages</p>
            <div className="flex flex-col gap-1">
              {message.sources.slice(0, 3).map((src) => {
                const safeHref = src.href && src.href.startsWith('/') ? src.href : '/pujas';
                return (
                  <Link
                    key={`${src.sourceType}-${src.sourceId}`}
                    to={safeHref}
                    className="inline-flex items-center justify-between gap-2 text-xs text-[#701F27] hover:text-[#E87516] transition-colors min-w-0"
                  >
                    <span className="truncate">{src.title}</span>
                    <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {!message.streaming && (
          <p className="text-[10.5px] text-[#665045]/75 mt-1.5 tabular-nums">{timeLabel}</p>
        )}
      </div>
    </div>
  );
}
