import { useSite } from '../context/SiteContext';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  subtitleOverride?: string;
}

export function BrandLogo({ variant = 'light', subtitleOverride }: BrandLogoProps) {
  const { data, lang } = useSite();
  const shortName =
    lang === 'en'
      ? data?.settings.site_short_name_en || 'Manarat Al Dira'
      : data?.settings.site_short_name || 'منارات الديرة';
  const slogan =
    subtitleOverride ??
    (lang === 'en'
      ? data?.settings.slogan_en || 'Comfort You Deserve'
      : data?.settings.slogan || 'راحة تستحقها');
  const logoUrl = data?.settings.logo_url;

  const isDark = variant === 'dark';

  return (
    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
      {logoUrl ? (
        <div
          className={`w-10 h-10 sm:w-12 sm:h-12 rounded-lg overflow-hidden border flex items-center justify-center shrink-0 bg-white ${
            isDark ? 'border-white/25 shadow-sm' : 'border-border'
          }`}
        >
          <img src={logoUrl} alt={shortName} className="w-full h-full object-contain p-0.5 sm:p-1" />
        </div>
      ) : (
        <div
          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${
            isDark ? 'bg-primary' : 'bg-navy'
          }`}
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 18V7L12 3L20 7V18" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="square" />
            <path d="M8 12H16M8 15.5H13.5" stroke="#47BBE5" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      )}
      <div className="min-w-0">
        <div
          className={`font-headline text-body-lg sm:text-title-lg leading-tight truncate ${
            isDark ? 'text-white' : 'text-navy'
          }`}
        >
          {shortName}
        </div>
        <div
          className={`font-label text-[11px] sm:text-label-sm mt-0.5 truncate ${
            isDark ? 'text-accent' : 'text-primary'
          }`}
        >
          {slogan}
        </div>
      </div>
    </div>
  );
}
