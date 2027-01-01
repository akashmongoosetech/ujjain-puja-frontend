import { Link } from 'react-router-dom';
import { ArrowUpRight, RotateCcw, Sparkles, Target, BarChart2 } from 'lucide-react';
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

function getConfidenceColor(confidence: number) {
  if (confidence >= 0.8) return 'text-[#228B22]';
  if (confidence >= 0.6) return 'text-[#E87516]';
  if (confidence >= 0.4) return 'text-[#D4A64A]';
  return 'text-[#DC2626]';
}

function getConfidenceLabel(confidence: number) {
  if (confidence >= 0.8) return 'High';
  if (confidence >= 0.6) return 'Good';
  if (confidence >= 0.4) return 'Fair';
  return 'Low';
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

  // Enhanced typing indicator with animated dots and "thinking" label
  const TypingIndicator = () => (
    <div className="flex items-center gap-1.5 py-1" aria-label="Assistant is thinking">
      <div className="flex items-center gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-[#E87516] animate-bounce [animation-delay:-0.2s]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#E87516] animate-bounce [animation-delay:-0.1s]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#E87516] animate-bounce" />
      </div>
      <span className="text-xs text-[#665045]/70 font-medium ml-1">Thinking...</span>
    </div>
  );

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
          <TypingIndicator />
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

        {/* Confidence indicator for assistant responses */}
        {!message.streaming && !message.failed && !message.isFallback && message.confidence !== undefined && (
          <div className="mt-2 pt-2 border-t border-[#E8D9C3]/50 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className={`text-[11px] font-medium ${getConfidenceColor(message.confidence)}`}>
                {message.confidence > 0 && (
                  <>
                    <BarChart2 className="w-3 h-3" aria-hidden="true" />
                    Confidence: <strong>{Math.round(message.confidence * 100)}%</strong> ({getConfidenceLabel(message.confidence)})
                  </>
                )}
              </span>
            </div>
            {message.searchEngine && (
              <span className="text-[10px] text-[#665045]/60 px-2 py-0.5 rounded bg-[#FAF7F2] font-mono">
                {message.searchEngine}
              </span>
            )}
          </div>
        )}

        {/* Sources section with improved UX */}
        {!message.streaming && !message.isFallback && message.sources && message.sources.length > 0 && (
          <div className="mt-2.5 pt-2 border-t border-[#E8D9C3]/70">
            <div className="flex items-center gap-1.5 mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#E87516]" aria-hidden="true" />
              <p className="text-[11px] font-medium text-[#665045]">Sources & References</p>
            </div>
            <div className="flex flex-col gap-1">
              {message.sources.slice(0, 4).map((src, index) => {
                const safeHref = src.href && src.href.startsWith('/') ? src.href : '/pujas';
                const sourceTypeLabel = src.sourceType === 'PUJA' ? 'Puja' :
                                       src.sourceType === 'CATEGORY' ? 'Category' :
                                       src.sourceType === 'PANDIT' ? 'Pandit' :
                                       src.sourceType === 'FAQ' ? 'FAQ' :
                                       src.sourceType === 'SETTING' ? 'Info' : 'Doc';
                return (
                  <Link
                    key={`${src.sourceType}-${src.sourceId}-${index}`}
                    to={safeHref}
                    className="inline-flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#E8D9C3]/50 hover:bg-[#F3E4BE]/70 hover:border-[#E87516]/30 transition-all text-xs text-[#35251D] min-w-0 group"
                    title={`View ${sourceTypeLabel}: ${src.title}`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                      <span className="text-[10px] font-semibold text-[#E87516] px-1.5 py-0.5 rounded bg-[#FFF9F0] border border-[#E87516]/20 shrink-0">
                        {sourceTypeLabel}
                      </span>
                      <span className="truncate font-medium group-hover:text-[#E87516] transition-colors">
                        {src.title}
                      </span>
                    </div>
                    {src.score !== undefined && (
                      <span className="text-[10px] text-[#665045]/60 font-mono shrink-0">
                        {Math.round(src.score * 100)}%
                      </span>
                    )}
                    <ArrowUpRight className="w-3 h-3 text-[#E87516]/50 group-hover:text-[#E87516] transition-colors shrink-0" aria-hidden="true" />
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
