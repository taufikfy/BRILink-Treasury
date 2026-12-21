interface BrandMarkProps {
  className?: string;
  theme?: 'dark' | 'light';
}

export function BrandMark({ className = 'w-11 h-11', theme = 'dark' }: BrandMarkProps) {
  const frameClass =
    theme === 'dark'
      ? 'bg-white ring-1 ring-white/30 shadow-lg shadow-slate-950/35'
      : 'bg-white ring-1 ring-slate-200/90 shadow-sm';

  return (
    <div
      className={`rounded-2xl p-1 flex items-center justify-center overflow-hidden shrink-0 ${frameClass} ${className}`}
    >
      <img
        src="/logo-mark.png"
        alt="BRILink-Treasury"
        className="w-full h-full object-contain"
        draggable={false}
      />
    </div>
  );
}

const SUBTITLE_CHARS = Array.from('CASH & MULTI-BRANCH CONTROL');

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  theme?: 'dark' | 'light';
  className?: string;
}

const SIZE_STYLES = {
  sm: {
    gap: 'gap-2.5',
    mark: 'w-9 h-9 rounded-xl p-0.5',
    title: 'text-[16px]',
    subtitle: 'text-[6.2px] mt-1',
    spaceW: 'w-[0.3em]',
  },
  md: {
    gap: 'gap-3',
    mark: 'w-10 h-10 rounded-xl p-1',
    title: 'text-[18.5px]',
    subtitle: 'text-[7px] mt-1',
    spaceW: 'w-[0.35em]',
  },
  lg: {
    gap: 'gap-3.5',
    mark: 'w-13 h-13 rounded-2xl p-1.5',
    title: 'text-[24px]',
    subtitle: 'text-[9.2px] mt-1.5',
    spaceW: 'w-[0.38em]',
  },
} as const;

export function BrandLogo({ size = 'md', theme = 'dark', className = '' }: BrandLogoProps) {
  const s = SIZE_STYLES[size];
  const briColor = theme === 'dark' ? 'text-white' : 'text-[#163F73]';
  const linkColor = theme === 'dark' ? 'text-[#5AA0E8]' : 'text-[#205898]';
  const treasuryColor = theme === 'dark' ? 'text-[#E87B38]' : 'text-[#E07838]';
  const subtitleColor = theme === 'dark' ? 'text-[#C5D7EC]/85' : 'text-[#3B5B82]';

  return (
    <div className={`inline-flex items-center ${s.gap} select-none ${className}`}>
      <BrandMark className={s.mark} theme={theme} />
      <div className="inline-flex flex-col w-fit">
        <span
          className={`${s.title} font-extrabold leading-none tracking-tight whitespace-nowrap`}
        >
          <span className={briColor}>BRI</span>
          <span className={linkColor}>Link</span>
          <span className={treasuryColor}>-Treasury</span>
        </span>
        <span
          aria-label="Cash & Multi-Branch Control"
          className={`w-full flex items-center justify-between uppercase font-semibold leading-none ${s.subtitle} ${subtitleColor}`}
        >
          {SUBTITLE_CHARS.map((ch, idx) =>
            ch === ' ' ? (
              <span key={idx} className={s.spaceW} aria-hidden="true" />
            ) : (
              <span key={idx} aria-hidden="true">
                {ch}
              </span>
            )
          )}
        </span>
      </div>
    </div>
  );
}
