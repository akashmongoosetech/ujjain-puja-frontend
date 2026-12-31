import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import {
  buildBreadcrumbSchema,
  DEFAULT_PUBLIC_SITE_URL,
  safeJsonLdStringify,
} from '../../utils/seoRules';
import { useSeoConfig } from '../../context/SeoConfigContext';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  light?: boolean;
  emitSchema?: boolean;
}

export function Breadcrumbs({ items, light = false, emitSchema = true }: BreadcrumbsProps) {
  const { settings } = useSeoConfig();
  const baseText = light ? 'text-[#F3E4BE]/85' : 'text-[#665045]';
  const activeText = light ? 'text-white' : 'text-[#701F27]';
  const hoverText = light ? 'hover:text-white' : 'hover:text-[#E87516]';

  useEffect(() => {
    const scriptId = 'ujjain-puja-breadcrumb-jsonld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    if (!emitSchema || items.length === 0) return;
    if (typeof window !== 'undefined' && /^\/(admin|user)(\/|$)/.test(window.location.pathname)) {
      return;
    }

    const origin =
      settings?.siteUrl ||
      (typeof window !== 'undefined' ? window.location.origin : DEFAULT_PUBLIC_SITE_URL);
    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.textContent = safeJsonLdStringify(buildBreadcrumbSchema(items, origin));
    document.head.appendChild(script);

    return () => {
      const node = document.getElementById(scriptId);
      if (node) node.remove();
    };
  }, [items, emitSchema, settings?.siteUrl]);

  return (
    <nav aria-label="Breadcrumb" className={`flex flex-wrap items-center gap-1.5 text-xs ${baseText}`}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
            {idx > 0 && <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" aria-hidden="true" />}
            {isLast || !item.to ? (
              <span className={`font-medium ${activeText}`} aria-current={isLast ? 'page' : undefined}>
                {item.label}
              </span>
            ) : (
              <Link to={item.to} className={`transition-colors ${hoverText}`}>
                {item.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
