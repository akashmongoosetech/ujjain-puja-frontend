import { useMemo, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { PujaCard } from '../../components/puja/PujaCard';
import { useDataStore } from '../../context/DataStoreContext';
import { filterAndSortPujas, type PriceBand, type SortOption } from '../../utils/catalog';
import type { PujaCategorySlug } from '../../types';

export function AllPujasPage() {
  const { pujas, categories } = useDataStore();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<PujaCategorySlug | 'all'>('all');
  const [priceBand, setPriceBand] = useState<PriceBand>('all');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [sort, setSort] = useState<SortOption>('popular');

  const results = useMemo(
    () =>
      filterAndSortPujas(pujas, {
        query,
        category,
        priceBand,
        featuredOnly,
        sort,
      }),
    [pujas, query, category, priceBand, featuredOnly, sort]
  );

  const hasFilters =
    query.trim() !== '' ||
    category !== 'all' ||
    priceBand !== 'all' ||
    featuredOnly ||
    sort !== 'popular';

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setPriceBand('all');
    setFeaturedOnly(false);
    setSort('popular');
  };

  return (
    <>
      <Seo
        title="All Pujas in Ujjain – Complete Vedic Ritual Catalog"
        description="Browse, search, and filter 18 authentic Hindu pujas performed in Ujjain including Mangal Dosh, Bhat Puja, Kaal Sarp Dosh, Navgraha, and Rudrabhishek."
        canonicalPath="/pujas"
      />

      {/* Page Header */}
      <section className="bg-[#FBF2E4] border-b border-[#E8D9C3] temple-lattice">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'All Pujas' }]} />
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#35251D] mt-4">
            Traditional Pujas in Ujjain
          </h1>
          <p className="text-[15.5px] text-[#665045] max-w-2xl mt-3 leading-relaxed">
            Search and compare authentic Vedic rituals by category, estimated sample dakshina, or
            popularity. Click any puja for complete vidhi, samagri, muhurat notes, and packages.
          </p>
        </div>
      </section>

      {/* Filter Toolbar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-white border border-[#E8D9C3] rounded-2xl p-5 sm:p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Search */}
            <div className="md:col-span-5">
              <label htmlFor="puja-search" className="sr-only">
                Search pujas
              </label>
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#665045] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="puja-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by puja name, deity, or Sanskrit term..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/60 focus:bg-white text-[#35251D] placeholder:text-[#665045]/75"
                />
              </div>
            </div>

            {/* Price Filter */}
            <div className="md:col-span-3">
              <label htmlFor="price-filter" className="sr-only">
                Filter by sample price
              </label>
              <select
                id="price-filter"
                value={priceBand}
                onChange={(e) => setPriceBand(e.target.value as PriceBand)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/60 text-[#35251D]"
              >
                <option value="all">All Price Ranges</option>
                <option value="under-4000">Under ₹4,000</option>
                <option value="4000-8000">₹4,000 – ₹8,000</option>
                <option value="above-8000">Above ₹8,000</option>
              </select>
            </div>

            {/* Sort */}
            <div className="md:col-span-2">
              <label htmlFor="sort-pujas" className="sr-only">
                Sort pujas
              </label>
              <select
                id="sort-pujas"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8D9C3] bg-[#FFF9F0]/60 text-[#35251D]"
              >
                <option value="popular">Most Popular</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </div>

            {/* Popular Toggle */}
            <div className="md:col-span-2 flex items-center">
              <button
                type="button"
                onClick={() => setFeaturedOnly((v) => !v)}
                aria-pressed={featuredOnly}
                className={`w-full py-2.5 px-3 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                  featuredOnly
                    ? 'bg-[#701F27] text-white border-[#701F27]'
                    : 'bg-white text-[#35251D] border-[#E8D9C3] hover:border-[#701F27]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                Popular Only
              </button>
            </div>
          </div>

          {/* Interactive Category Filter Buttons */}
          <div className="mt-5 pt-4 border-t border-[#E8D9C3]/80 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                category === 'all'
                  ? 'bg-[#701F27] text-white'
                  : 'bg-[#FBF2E4] text-[#35251D] hover:bg-[#E8D9C3]/60'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id ?? cat.slug}
                type="button"
                onClick={() => setCategory(cat.slug)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  category === cat.slug
                    ? 'bg-[#701F27] text-white'
                    : 'bg-[#FBF2E4] text-[#35251D] hover:bg-[#E8D9C3]/60'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Result Count & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 text-sm text-[#665045]">
          <p>
            Showing <strong className="text-[#35251D] tabular-nums">{results.length}</strong> of{' '}
            <span className="tabular-nums">{pujas.length}</span> traditional pujas
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#701F27] hover:text-[#E87516] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset all filters
            </button>
          )}
        </div>

        {/* Grid or Empty State */}
        {results.length === 0 ? (
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-12 text-center">
            <h2 className="font-display text-2xl font-semibold text-[#35251D]">
              No matching pujas found
            </h2>
            <p className="text-sm text-[#665045] mt-2 max-w-md mx-auto">
              Try adjusting your search keywords, price range, or category selection to explore our
              complete Ujjain ritual guide.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 px-6 py-2.5 rounded-lg bg-[#E87516] hover:bg-[#C8600D] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Show All Pujas
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((puja) => (
              <PujaCard key={puja.slug} puja={puja} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
