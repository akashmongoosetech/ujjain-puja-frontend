import { BUSINESS } from '../../config/business';
import type { ReactNode } from 'react';

interface BrandLogoProps {
  /** Logo height in pixels */
  height?: number;
  /** Show Hindi brand name (default: true) */
  showBrandName?: boolean;
  /** Show Sanskrit tag (default: false) */
  showSanskritTag?: boolean;
  /** Custom CSS class for the container */
  className?: string;
  /** Custom logo alt text */
  alt?: string;
  /** Render as icon only (no text) */
  iconOnly?: boolean;
  /** Additional content to render alongside */
  children?: ReactNode;
}

export function BrandLogo({
  height = 48,
  showBrandName = true,
  showSanskritTag = false,
  className = '',
  alt,
  iconOnly = false,
  children,
}: BrandLogoProps) {
  const logoHeight = `${height}px`;
  const brandNameFontSize = Math.max(16, height * 0.55);
  const sanskritTagFontSize = Math.max(11, height * 0.35);

  const containerStyles: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: iconOnly ? 0 : height * 0.18,
    ...(className ? { className } : {}),
  };

  if (iconOnly) {
    return (
      <img
        src="/assets/logo/logo.png"
        alt={alt || 'उज्जयिनी पूजा – Ujjayini Puja Logo'}
        style={{
          height: logoHeight,
          width: 'auto',
          maxWidth: 'none',
        }}
        loading="eager"
        decoding="async"
      />
    );
  }

  return (
    <div style={containerStyles} className={className}>
      <img
        src="/assets/logo/logo.png"
        alt={alt || 'उज्जयिनी पूजा – Ujjayini Puja Logo'}
        style={{
          height: logoHeight,
          width: 'auto',
          maxWidth: 'none',
          flexShrink: 0,
        }}
        loading="eager"
        decoding="async"
      />
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
        {showBrandName && (
          <span
            style={{
              fontFamily: '"Noto Sans Devanagari", "Mukta", system-ui, sans-serif',
              fontSize: `${brandNameFontSize}px`,
              fontWeight: 700,
              color: '#8B1E24',
              letterSpacing: '0.02em',
              whiteSpace: 'nowrap' as const,
            }}
          >
            {BUSINESS.sanskritTag}
          </span>
        )}
        {showSanskritTag && (
          <span
            style={{
              fontFamily: '"Noto Sans Devanagari", "Mukta", system-ui, sans-serif',
              fontSize: `${sanskritTagFontSize}px`,
              fontWeight: 500,
              color: '#D4A646',
              letterSpacing: '0.04em',
              whiteSpace: 'nowrap' as const,
              marginTop: '1px',
            }}
          >
            {BUSINESS.sanskritTag}
          </span>
        )}
        {children}
      </div>
    </div>
  );
}

export default BrandLogo;