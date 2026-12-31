interface SectionHeadingProps {
  kicker?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  light?: boolean;
}

export function SectionHeading({
  kicker,
  title,
  subtitle,
  align = 'center',
  light = false,
}: SectionHeadingProps) {
  const alignClass = align === 'center' ? 'text-center mx-auto' : 'text-left';
  return (
    <div className={`max-w-2xl ${alignClass}`}>
      {kicker && (
        <p
          className={`text-xs font-medium tracking-[0.14em] mb-2.5 ${
            light ? 'text-[#F3E4BE]' : 'text-[#701F27]'
          }`}
        >
          {kicker}
        </p>
      )}
      <h2
        className={`font-display text-3xl sm:text-4xl font-semibold leading-[1.2] tracking-tight ${
          light ? 'text-white' : 'text-[#35251D]'
        }`}
      >
        {title}
      </h2>
      {align === 'center' && (
        <div className="mx-auto mt-4 mb-4 w-20 gold-rule" aria-hidden="true" />
      )}
      {align === 'left' && (
        <div className="mt-4 mb-4 w-16 h-[1.5px] bg-[#D4A64A]" aria-hidden="true" />
      )}
      {subtitle && (
        <p
          className={`text-[15px] leading-relaxed ${
            light ? 'text-[#FFF9F0]/85' : 'text-[#665045]'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
