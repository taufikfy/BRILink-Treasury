interface BrandMarkProps {
  className?: string;
  theme?: 'dark' | 'light';
  framed?: boolean;
}

export function BrandMark({
  className = 'w-11 h-11',
  theme = 'dark',
  framed = true,
}: BrandMarkProps) {
  const src = theme === 'dark' ? '/logo-mark-dark.svg' : '/logo-mark.svg';

  if (!framed) {
    return (
      <div className={`flex items-center justify-center shrink-0 ${className}`}>
        <img
          src={src}
          alt="Trezva"
          className="w-full h-full object-contain drop-shadow-[0_2px_8px_rgba(212,175,55,0.22)]"
          draggable={false}
        />
      </div>
    );
  }

  const frameClass =
    theme === 'dark'
      ? 'bg-gradient-to-b from-[#10325A] to-[#081529] ring-1 ring-[#D4AF37]/35 shadow-lg shadow-black/40'
      : 'bg-[#F7F8FA] ring-1 ring-[#0D2B4D]/15 shadow-xs';

  return (
    <div
      className={`rounded-2xl p-1.5 flex items-center justify-center overflow-hidden shrink-0 ${frameClass} ${className}`}
    >
      <img
        src={src}
        alt="Trezva"
        className="w-full h-full object-contain"
        draggable={false}
      />
    </div>
  );
}

const SUBTITLE_CHARS = Array.from('TREASURY·VAULT');

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  theme?: 'dark' | 'light';
  showSubtitle?: boolean;
  className?: string;
}

const SIZE_STYLES = {
  sm: {
    gap: 'gap-2.5',
    mark: 'w-8 h-8 rounded-xl p-1.5',
    title: 'text-[20px]',
    subtitle: 'text-[5.8px] mt-1',
  },
  md: {
    gap: 'gap-2.5',
    mark: 'w-9 h-9 rounded-xl p-1.5',
    title: 'text-[22px]',
    subtitle: 'text-[6.4px] mt-1',
  },
  lg: {
    gap: 'gap-3.5',
    mark: 'w-12 h-12 rounded-2xl p-2',
    title: 'text-[28px]',
    subtitle: 'text-[8.2px] mt-1.5',
  },
} as const;

export function BrandLogo({
  size = 'md',
  theme = 'dark',
  showSubtitle = true,
  className = '',
}: BrandLogoProps) {
  const s = SIZE_STYLES[size];
  const wordmarkColor = theme === 'dark' ? 'text-white' : 'text-[#0A192F]';
  const subtitleColor = theme === 'dark' ? 'text-[#D4AF37]' : 'text-[#B0881D]';

  return (
    <div className={`inline-flex items-center ${s.gap} select-none ${className}`}>
      <BrandMark className={s.mark} theme={theme} />
      <div className="inline-flex flex-col w-fit">
        <span
          className={`${s.title} font-display font-extrabold leading-none tracking-[-0.025em] whitespace-nowrap ${wordmarkColor}`}
        >
          Trezva
        </span>
        {showSubtitle && (
          <span
            aria-label="Treasury Vault"
            className={`w-full flex items-center justify-between uppercase font-semibold leading-none ${s.subtitle} ${subtitleColor}`}
          >
            {SUBTITLE_CHARS.map((ch, idx) => (
              <span
                key={idx}
                aria-hidden="true"
                className={ch === '·' ? 'opacity-70' : undefined}
              >
                {ch}
              </span>
            ))}
          </span>
        )}
      </div>
    </div>
  );
}

interface BrandLogoVerticalProps {
  size?: 'sm' | 'md' | 'lg';
  theme?: 'dark' | 'light';
  className?: string;
}

const VERTICAL_SIZE_STYLES = {
  sm: {
    mark: 'w-14 h-14 sm:w-15 sm:h-15',
    title: 'text-2xl sm:text-[26px] mt-1.5',
    subtitle: 'text-[9.5px] sm:text-[10px] tracking-[0.09em] mt-1.5',
    caption: 'text-[8.5px] sm:text-[9px] tracking-[0.06em] mt-1',
  },
  md: {
    mark: 'w-17 h-17 sm:w-19 sm:h-19',
    title: 'text-[28px] sm:text-3xl mt-2',
    subtitle: 'text-[10px] sm:text-[11px] tracking-[0.09em] mt-1.5',
    caption: 'text-[9px] sm:text-[10px] tracking-[0.06em] mt-1',
  },
  lg: {
    mark: 'w-22 h-22 sm:w-24 sm:h-24',
    title: 'text-3xl sm:text-4xl mt-2.5',
    subtitle: 'text-[11px] sm:text-xs tracking-[0.09em] mt-2',
    caption: 'text-[10px] tracking-[0.06em] mt-1',
  },
} as const;

export function BrandLogoVertical({
  size = 'md',
  theme = 'light',
  className = '',
}: BrandLogoVerticalProps) {
  const s = VERTICAL_SIZE_STYLES[size];
  const src = theme === 'dark' ? '/logo-mark-dark.svg' : '/logo-mark.svg';
  const titleColor = theme === 'dark' ? 'text-white' : 'text-[#0A192F]';
  const subtitleColor = theme === 'dark' ? 'text-[#D4AF37]' : 'text-[#0A192F]';
  const captionColor = theme === 'dark' ? 'text-slate-300/80' : 'text-[#64748B]';

  return (
    <div className={`inline-flex flex-col items-center text-center select-none ${className}`}>
      <img
        src={src}
        alt="Trezva"
        className={`${s.mark} object-contain`}
        draggable={false}
      />
      <span
        className={`${s.title} font-display font-extrabold leading-none tracking-[-0.03em] ${titleColor}`}
      >
        Trezva
      </span>
      <span className={`${s.subtitle} font-bold uppercase leading-none ${subtitleColor}`}>
        TREASURY &amp; CASH MANAGEMENT
      </span>
      <span className={`${s.caption} font-medium uppercase leading-none ${captionColor}`}>
        KAS OPERASIONAL MULTI-CABANG
      </span>
    </div>
  );
}
