import { useState } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Testimonial } from '../../types';

interface TestimonialSliderProps {
  testimonials: Testimonial[];
}

export function TestimonialSlider({ testimonials }: TestimonialSliderProps) {
  const [index, setIndex] = useState(0);
  const current = testimonials[index];

  const prev = () => setIndex((i) => (i === 0 ? testimonials.length - 1 : i - 1));
  const next = () => setIndex((i) => (i === testimonials.length - 1 ? 0 : i + 1));

  if (!current) return null;

  return (
    <div className="bg-white border border-[#E8D9C3] rounded-2xl p-7 sm:p-10 lg:p-12">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2 text-[#E87516]" aria-label={`Sample rating ${current.rating} out of 5`}>
          <Quote className="w-6 h-6 text-[#D4A64A] mr-2" aria-hidden="true" />
          {Array.from({ length: current.rating }).map((_, i) => (
            <Star key={i} className="w-4 h-4 fill-[#E87516] text-[#E87516]" aria-hidden="true" />
          ))}
        </div>
        <span className="text-xs text-[#665045] tabular-nums">
          {index + 1} / {testimonials.length}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.22 }}
          className="min-h-[140px] flex flex-col justify-between"
        >
          <blockquote className="font-display text-xl sm:text-2xl leading-relaxed text-[#35251D]">
            “{current.quote}”
          </blockquote>
          <div className="mt-8 pt-5 border-t border-[#E8D9C3] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="font-semibold text-[#701F27] text-base">{current.name}</p>
              <p className="text-xs text-[#665045] mt-0.5">
                {current.city}, {current.state} · {current.pujaPerformed} · {current.date}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous testimonial"
                className="w-10 h-10 rounded-full border border-[#E8D9C3] bg-[#FFF9F0] hover:bg-[#701F27] hover:text-white hover:border-[#701F27] text-[#35251D] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next testimonial"
                className="w-10 h-10 rounded-full border border-[#E8D9C3] bg-[#FFF9F0] hover:bg-[#701F27] hover:text-white hover:border-[#701F27] text-[#35251D] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
