import { CheckCircle2, Landmark, Video } from 'lucide-react';
import type { Puja, PujaMode } from '../../types';
import { formatINR } from '../../utils/format';
import { getEffectiveModeConfig } from '../../utils/pujaMode';

interface PujaModeSelectorProps {
  puja: Puja;
  selectedMode: PujaMode | null;
  onSelectMode: (mode: PujaMode) => void;
  onlineRemaining?: number;
  offlineRemaining?: number;
  error?: string;
}

export function PujaModeSelector({
  puja,
  selectedMode,
  onSelectMode,
  onlineRemaining,
  offlineRemaining,
  error,
}: PujaModeSelectorProps) {
  const cfg = getEffectiveModeConfig(puja);
  const neitherEnabled = !cfg.onlineEnabled && !cfg.offlineEnabled;

  if (neitherEnabled) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900"
      >
        <p className="font-semibold">Bookings Temporarily Unavailable</p>
        <p className="text-xs mt-1 leading-relaxed">
          Neither Online Puja nor Offline Puja is currently enabled for {puja.name}. Please choose another ritual or contact our Ujjain coordinator.
        </p>
      </div>
    );
  }

  const cards: Array<{
    mode: PujaMode;
    title: string;
    description: string;
    enabled: boolean;
    price: number;
    remaining?: number;
    meta: string;
    icon: typeof Video;
    buttonLabel: string;
  }> = [
    {
      mode: 'ONLINE',
      title: 'Online Puja',
      description: 'Participate in the Puja remotely from your home via live video session.',
      enabled: cfg.onlineEnabled,
      price: cfg.onlinePrice,
      remaining: onlineRemaining,
      meta: 'Live streaming / video call details shared once confirmed',
      icon: Video,
      buttonLabel: 'Select Online',
    },
    {
      mode: 'OFFLINE',
      title: 'Offline Puja',
      description: 'Attend the Puja physically at the temple or designated Ujjain location.',
      enabled: cfg.offlineEnabled,
      price: cfg.offlinePrice,
      remaining: offlineRemaining,
      meta: cfg.offlineLocation,
      icon: Landmark,
      buttonLabel: 'Select Offline',
    },
  ];

  return (
    <div className="space-y-3">
      <div>
        <h3 className="font-display text-lg font-semibold text-[#35251D]">
          How would you like to perform your Puja? <span className="text-[#701F27]">*</span>
        </h3>
        <p className="text-xs text-[#665045] mt-0.5">
          Select one participation mode configured for {puja.name}. Pricing and required details update automatically.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const isSelected = selectedMode === card.mode;
          const isFull = typeof card.remaining === 'number' && card.remaining <= 0;
          const disabled = !card.enabled || isFull;

          return (
            <button
              key={card.mode}
              type="button"
              disabled={disabled}
              aria-pressed={isSelected}
              onClick={() => onSelectMode(card.mode)}
              className={`text-left rounded-2xl border p-5 transition-all flex flex-col justify-between gap-4 ${
                disabled
                  ? 'border-[#E8D9C3] bg-stone-50 opacity-60 cursor-not-allowed'
                  : isSelected
                  ? 'border-[#E87516] bg-[#FFF5E8] ring-2 ring-[#E87516]/30 shadow-sm cursor-pointer'
                  : 'border-[#E8D9C3] bg-white hover:border-[#701F27]/60 cursor-pointer'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-[#E87516] text-white'
                        : card.mode === 'ONLINE'
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'bg-[#FBF2E4] text-[#701F27]'
                    }`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>

                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold border whitespace-nowrap ${
                      !card.enabled
                        ? 'bg-stone-100 text-stone-600 border-stone-200'
                        : isFull
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    }`}
                  >
                    {!card.enabled
                      ? 'Not Available'
                      : isFull
                      ? 'Full on Selected Date'
                      : typeof card.remaining === 'number'
                      ? `${card.remaining} slots left`
                      : 'Available'}
                  </span>
                </div>

                <div>
                  <h4 className="font-display text-xl font-bold text-[#35251D]">{card.title}</h4>
                  <p className="text-xs text-[#665045] leading-relaxed mt-1">{card.description}</p>
                  <p className="text-[11px] text-[#701F27] mt-2 line-clamp-2">{card.meta}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E8D9C3]/80 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] text-[#665045] block">Starting at</span>
                  <span className="font-display text-lg font-bold text-[#701F27] tabular-nums">
                    {formatINR(card.price)}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold ${
                    disabled
                      ? 'bg-stone-200 text-stone-600'
                      : isSelected
                      ? 'bg-[#701F27] text-white'
                      : 'bg-[#FFF9F0] text-[#701F27] border border-[#701F27]/30'
                  }`}
                >
                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                  {disabled ? 'Unavailable' : isSelected ? `${card.title} Selected` : card.buttonLabel}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-rose-800">
          {error}
        </p>
      )}
    </div>
  );
}
