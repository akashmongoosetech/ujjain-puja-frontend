import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Puja } from '../../types';
import { SafeImage } from '../common/SafeImage';
import { formatINR } from '../../utils/format';
import { getCategoryBySlug } from '../../data/categories';

interface PujaCardProps {
  puja: Puja;
}

export function PujaCard({ puja }: PujaCardProps) {
  const category = getCategoryBySlug(puja.category);

  return (
    <article className="group bg-white border border-[#E8D9C3] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link
        to={`/pujas/${puja.slug}`}
        className="block relative aspect-[4/3] overflow-hidden bg-[#FBF2E4]"
      >
        <SafeImage
          src={puja.image}
          alt={puja.imageAlt}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          fallbackLabel={puja.name}
        />
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        {/* Clean unboxed metadata row (zero pills) */}
        <div className="flex items-center gap-2 text-xs text-[#665045] mb-2">
          <span className="truncate">{category?.name ?? 'Vedic Ritual'}</span>
          <span aria-hidden="true">·</span>
          <span className="whitespace-nowrap shrink-0">{puja.duration}</span>
        </div>

        <Link to={`/pujas/${puja.slug}`} className="block">
          <h3 className="font-display text-xl font-semibold text-[#35251D] group-hover:text-[#701F27] transition-colors leading-snug">
            {puja.name}
          </h3>
        </Link>

        <p className="text-sm text-[#665045] leading-relaxed mt-2 line-clamp-2 flex-1">
          {puja.shortDescription}
        </p>

        <div className="mt-5 pt-4 border-t border-[#E8D9C3]/80 flex items-end justify-between gap-3">
          <div>
            <span className="block text-[11px] text-[#665045]">Sample starting price</span>
            <span className="text-lg font-semibold text-[#701F27] tabular-nums">
              {formatINR(puja.startingPrice)}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={`/pujas/${puja.slug}`}
              className="px-3 py-2 text-xs font-medium text-[#35251D] hover:text-[#701F27] border border-[#E8D9C3] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Details
            </Link>
            <Link
              to={`/book-puja?puja=${puja.slug}`}
              className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold text-white bg-[#E87516] hover:bg-[#C8600D] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Book Now
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
