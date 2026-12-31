import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Seo } from '../../components/common/Seo';

export function NotFoundPage() {
  return (
    <>
      <Seo
        title="Page Not Found"
        description="The page you requested could not be found on Ujjain Puja."
        noIndex
      />
      <div className="max-w-xl mx-auto px-4 py-28 text-center">
        <p className="font-display text-6xl font-bold text-[#D4A64A] tabular-nums">404</p>
        <h1 className="font-display text-3xl font-semibold text-[#35251D] mt-3">
          Page Not Found
        </h1>
        <p className="text-sm text-[#665045] mt-3 leading-relaxed">
          The page you are looking for may have moved or does not exist. Explore our complete
          catalog of traditional pujas in Ujjain.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#701F27] text-white text-sm font-semibold hover:bg-[#54151B]"
          >
            <ArrowLeft className="w-4 h-4" />
            Return Home
          </Link>
          <Link
            to="/pujas"
            className="inline-flex items-center px-6 py-3 rounded-lg border border-[#E8D9C3] bg-white text-[#35251D] text-sm font-semibold hover:border-[#E87516]"
          >
            Explore All Pujas
          </Link>
        </div>
      </div>
    </>
  );
}
