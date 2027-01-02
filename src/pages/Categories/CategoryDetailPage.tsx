import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { SafeImage } from '../../components/common/SafeImage';
import { PujaCard } from '../../components/puja/PujaCard';
import { useDataStore } from '../../context/DataStoreContext';

export function CategoryDetailPage() {
  const { categorySlug } = useParams<{ categorySlug: string }>();
  const { categories, pujas: allPujas } = useDataStore();
  const category = categorySlug ? categories.find((c) => c.slug === categorySlug) : undefined;

  if (!category) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#35251D]">Category Not Found</h1>
        <p className="text-sm text-[#665045] mt-3">
          The requested puja category could not be found. Browse our complete list of categories.
        </p>
        <Link
          to="/puja-categories"
          className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-lg bg-[#701F27] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Puja Categories
        </Link>
      </div>
    );
  }

  const catId = category.id ?? `cat-${category.slug}`;
  const pujas = allPujas.filter((p) => p.categoryId === catId || p.category === category.slug);

  const seo = category.seo || {};
  const metaTitle = seo.metaTitle || `${category.name} in Ujjain`;
  const metaDescription = seo.metaDescription || category.shortDescription;
  const canonicalUrl = seo.canonicalUrl || `/puja-categories/${category.slug}`;
  const ogTitle = seo.ogTitle || metaTitle;
  const ogDescription = seo.ogDescription || metaDescription;
  const ogImageUrl = seo.ogImageUrl || category.image;
  const twitterTitle = seo.twitterTitle || metaTitle;
  const twitterDescription = seo.twitterDescription || metaDescription;
  const twitterImageUrl = seo.twitterImageUrl || category.image;
  const focusKeyword = seo.focusKeyword;
  const secondaryKeywords = seo.secondaryKeywords || [];
  const schemaType = seo.schemaType || 'CollectionPage';
  const noIndex = seo.noIndex;
  const noFollow = seo.noFollow;

  // Build JSON-LD schema
  const categorySchema = {
    '@context': 'https://schema.org',
    '@type': schemaType,
    name: category.name,
    description: metaDescription,
    url: canonicalUrl,
    image: ogImageUrl,
    ...(schemaType === 'CollectionPage' && {
      itemListElement: pujas.map((puja, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Service',
          name: puja.name,
          description: puja.shortDescription,
          url: `/pujas/${puja.slug}`,
          image: puja.image,
          offers: {
            '@type': 'Offer',
            price: puja.startingPrice,
            priceCurrency: 'INR',
            availability: 'https://schema.org/InStock',
          },
        },
      })),
    }),
  };

  return (
    <>
      <Seo
        title={metaTitle}
        description={metaDescription}
        canonicalPath={canonicalUrl}
        ogTitle={ogTitle}
        ogDescription={ogDescription}
        ogImage={ogImageUrl}
        twitterTitle={twitterTitle}
        twitterDescription={twitterDescription}
        twitterImage={twitterImageUrl}
        keywords={[focusKeyword, ...secondaryKeywords].filter(Boolean)}
        schema={categorySchema}
        noIndex={noIndex}
        noFollow={noFollow}
        htmlLang="en-IN"
        hreflangAlternates={{
          'en-IN': canonicalUrl,
          'x-default': canonicalUrl,
        }}
      />

      <section className="relative bg-[#35251D] text-white overflow-hidden">
        <SafeImage
          src={category.image}
          alt={category.imageAlt}
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#24130D]/90 to-[#351A13]/75"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <Breadcrumbs
            light
            items={[
              { label: 'Home', to: '/' },
              { label: 'Puja Categories', to: '/puja-categories' },
              { label: category.name },
            ]}
          />
          <p className="font-devanagari text-sm text-[#F3E4BE] mt-4">{category.sanskritName}</p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white mt-1">
            {category.name}
          </h1>
          <p className="text-[15.5px] text-[#FFF9F0]/85 max-w-2xl mt-4 leading-relaxed">
            {category.overview}
          </p>
          <p className="text-xs text-[#F3E4BE]/85 mt-4">
            Primary deities honored: {category.keyDeities}
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pujas.map((puja) => (
            <PujaCard key={puja.slug} puja={puja} />
          ))}
        </div>

        {/* Cross-links to other categories */}
        <div className="mt-16 pt-10 border-t border-[#E8D9C3]">
          <h2 className="font-display text-2xl font-semibold text-[#35251D] mb-5">
            Explore Other Categories
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {categories.filter((c) => c.slug !== category.slug).map((c) => (
              <Link
                key={c.id ?? c.slug}
                to={`/puja-categories/${c.slug}`}
                className="px-4 py-2 rounded-lg bg-white border border-[#E8D9C3] text-sm font-medium text-[#35251D] hover:border-[#E87516] hover:text-[#701F27] transition-colors"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
