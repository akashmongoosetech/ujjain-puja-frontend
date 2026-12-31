import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { SafeImage } from '../../components/common/SafeImage';
import { useDataStore } from '../../context/DataStoreContext';

export function CategoriesPage() {
  const { categories, pujas } = useDataStore();

  return (
    <>
      <Seo
        title="Puja Categories in Ujjain – Dosh Nivaran, Shiva, Navgraha & Pitru"
        description="Explore all traditional Hindu puja categories offered in Ujjain including Dosh Nivaran, Grah Shanti, Navgraha, Shiva, Pitru, and Special Anushthan."
        canonicalPath="/puja-categories"
      />

      <section className="bg-[#FBF2E4] border-b border-[#E8D9C3] temple-lattice">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Puja Categories' }]} />
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#35251D] mt-4">
            Puja Categories
          </h1>
          <p className="text-[15.5px] text-[#665045] max-w-2xl mt-3 leading-relaxed">
            Every Hindu ritual follows a distinct lineage and devotional focus. Select a category
            below to discover its spiritual background and matching ceremonies in Ujjain.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {categories.map((cat) => {
            const catId = cat.id ?? `cat-${cat.slug}`;
            const count = pujas.filter((p) => p.categoryId === catId || p.category === cat.slug).length;
            return (
              <article
                key={cat.slug}
                className="group bg-white border border-[#E8D9C3] rounded-xl overflow-hidden flex flex-col hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
              >
                <Link
                  to={`/puja-categories/${cat.slug}`}
                  className="block aspect-[16/10] overflow-hidden"
                >
                  <SafeImage
                    src={cat.image}
                    alt={cat.imageAlt}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </Link>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#665045] mb-2">
                    <span className="font-devanagari text-[#701F27]">{cat.sanskritName}</span>
                    <span className="tabular-nums">{count} {count === 1 ? 'Puja' : 'Pujas'}</span>
                  </div>
                  <Link to={`/puja-categories/${cat.slug}`}>
                    <h2 className="font-display text-2xl font-semibold text-[#35251D] group-hover:text-[#701F27] transition-colors">
                      {cat.name}
                    </h2>
                  </Link>
                  <p className="text-sm text-[#665045] leading-relaxed mt-2.5 flex-1">
                    {cat.shortDescription}
                  </p>
                  <div className="mt-5 pt-4 border-t border-[#E8D9C3] flex items-center justify-between">
                    <span className="text-xs text-[#665045] truncate pr-3">
                      {cat.keyDeities}
                    </span>
                    <Link
                      to={`/puja-categories/${cat.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[#701F27] hover:text-[#E87516] whitespace-nowrap shrink-0"
                    >
                      Explore
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
