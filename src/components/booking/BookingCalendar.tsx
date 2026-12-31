import { useState } from 'react';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { isDateSelectable } from '../../utils/booking';

interface BookingCalendarProps {
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (isoDate: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function BookingCalendar({ selectedDate, onSelectDate }: BookingCalendarProps) {
  const today = startOfDay(new Date());
  const todayIso = format(today, 'yyyy-MM-dd');
  const selectedParsed = selectedDate ? new Date(`${selectedDate}T00:00:00`) : today;
  const [viewMonth, setViewMonth] = useState<Date>(startOfMonth(selectedParsed));

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(viewMonth)),
    end: endOfWeek(endOfMonth(viewMonth)),
  });

  const canGoPrev = startOfMonth(viewMonth) > startOfMonth(today);

  return (
    <div className="bg-white border border-[#E8D9C3] rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-4 mb-4">
        <button
          type="button"
          onClick={() => canGoPrev && setViewMonth((m) => subMonths(m, 1))}
          disabled={!canGoPrev}
          aria-label="Previous month"
          className="w-9 h-9 rounded-lg border border-[#E8D9C3] flex items-center justify-center text-[#35251D] hover:bg-[#FFF9F0] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <h3 className="font-display text-lg font-semibold text-[#35251D]">
          {format(viewMonth, 'MMMM yyyy')}
        </h3>
        <button
          type="button"
          onClick={() => setViewMonth((m) => addMonths(m, 1))}
          aria-label="Next month"
          className="w-9 h-9 rounded-lg border border-[#E8D9C3] flex items-center justify-center text-[#35251D] hover:bg-[#FFF9F0] cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="text-center text-[11px] font-medium text-[#665045] py-1"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const iso = format(day, 'yyyy-MM-dd');
          const inMonth = isSameMonth(day, viewMonth);
          const selectable = isDateSelectable(iso, todayIso);
          const selected = isSameDay(day, selectedParsed);

          return (
            <button
              key={iso}
              type="button"
              disabled={!selectable}
              onClick={() => onSelectDate(iso)}
              aria-label={format(day, 'EEEE, MMMM d, yyyy')}
              aria-pressed={selected}
              className={`h-10 rounded-lg text-sm tabular-nums transition-colors ${
                selected
                  ? 'bg-[#E87516] text-white font-semibold shadow-sm cursor-pointer'
                  : selectable
                  ? inMonth
                    ? 'text-[#35251D] hover:bg-[#FBF2E4] cursor-pointer font-medium'
                    : 'text-[#665045]/70 hover:bg-[#FBF2E4] cursor-pointer'
                  : 'text-[#665045]/30 cursor-not-allowed'
              }`}
            >
              {format(day, 'd')}
            </button>
          );
        })}
      </div>

      <p className="text-[11px] text-[#665045] mt-4 pt-3 border-t border-[#E8D9C3]">
        Sample calendar availability shown for frontend demo. Past dates are disabled.
      </p>
    </div>
  );
}
