import { motion } from 'framer-motion';
import type { SocialLinks } from '../types';
import { useSite } from '../context/SiteContext';

export function WhatsAppSvg({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.78 14.12c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.15-.2-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.27-.29.58-.36.78-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.59.83 2.02.9 2.17.07.15.12.32.02.52-.1.2-.15.32-.29.49-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.15.46.12.63-.07.17-.2.72-.84.91-1.13.19-.29.39-.24.65-.15.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z" />
    </svg>
  );
}

interface SocialIconsProps {
  links?: SocialLinks;
  variant?: 'topbar' | 'footer' | 'cards';
}

const SOCIAL_META: Array<{
  key: keyof SocialLinks;
  labelAr: string;
  labelEn: string;
  hoverBg: string;
  icon: string;
}> = [
  {
    key: 'whatsapp',
    labelAr: 'واتساب',
    labelEn: 'WhatsApp',
    hoverBg: 'hover:bg-[#25D366] hover:border-[#25D366] hover:text-white',
    icon: 'M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.78 14.12c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.15-.2-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.27-.29.58-.36.78-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.59.83 2.02.9 2.17.07.15.12.32.02.52-.1.2-.15.32-.29.49-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.15.46.12.63-.07.17-.2.72-.84.91-1.13.19-.29.39-.24.65-.15.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z',
  },
  {
    key: 'instagram',
    labelAr: 'إنستغرام',
    labelEn: 'Instagram',
    hoverBg: 'hover:bg-gradient-to-tr hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] hover:border-transparent hover:text-white',
    icon: 'M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  },
  {
    key: 'twitter',
    labelAr: 'إكس',
    labelEn: 'X',
    hoverBg: 'hover:bg-[#0F1419] hover:border-[#0F1419] hover:text-white',
    icon: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  },
  {
    key: 'snapchat',
    labelAr: 'سناب شات',
    labelEn: 'Snapchat',
    hoverBg: 'hover:bg-[#FFFC00] hover:border-[#E5E200] hover:text-navy',
    icon: 'M12 2.5c-2.9 0-5 2-5 5.1 0 .9.2 1.9.2 2.3-.4.2-.8 0-1.1-.1-.4-.1-.8 0-.9.4-.2.4.1.9.7 1.1.6.2 1 .5 1 1.1 0 .7-.8 1.8-2.6 2.6-.5.2-.7.6-.5 1.1.2.5.7.7 1.3.7.7 0 1.1.2 1.4.6.3.4.5 1 1.2 1.1.5.1 1.1-.2 1.6-.2.5 0 1.1.4 2.7.4s2.2-.4 2.7-.4c.5 0 1.1.3 1.6.2.7-.1.9-.7 1.2-1.1.3-.4.7-.6 1.4-.6.6 0 1.1-.2 1.3-.7.2-.5 0-.9-.5-1.1-1.8-.8-2.6-1.9-2.6-2.6 0-.6.4-.9 1-1.1.6-.2.9-.7.7-1.1-.1-.4-.5-.5-.9-.4-.3.1-.7.3-1.1.1 0-.4.2-1.4.2-2.3 0-3.1-2.1-5.1-5-5.1z',
  },
  {
    key: 'tiktok',
    labelAr: 'تيك توك',
    labelEn: 'TikTok',
    hoverBg: 'hover:bg-[#111111] hover:border-[#111111] hover:text-white',
    icon: 'M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z',
  },
  {
    key: 'facebook',
    labelAr: 'فيسبوك',
    labelEn: 'Facebook',
    hoverBg: 'hover:bg-[#1877F2] hover:border-[#1877F2] hover:text-white',
    icon: 'M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z',
  },
  {
    key: 'youtube',
    labelAr: 'يوتيوب',
    labelEn: 'YouTube',
    hoverBg: 'hover:bg-[#FF0000] hover:border-[#FF0000] hover:text-white',
    icon: 'M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.8 12 4.8 12 4.8s-5.93 0-7.64.45A2.75 2.75 0 0 0 2.42 7.19 28.8 28.8 0 0 0 2 12a28.8 28.8 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.94c1.71.45 7.64.45 7.64.45s5.93 0 7.64-.45a2.75 2.75 0 0 0 1.94-1.94A28.8 28.8 0 0 0 22 12a28.8 28.8 0 0 0-.42-4.81zM10 15.05V8.95L15.2 12 10 15.05z',
  },
  {
    key: 'linkedin',
    labelAr: 'لينكدإن',
    labelEn: 'LinkedIn',
    hoverBg: 'hover:bg-[#0A66C2] hover:border-[#0A66C2] hover:text-white',
    icon: 'M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z',
  },
];

export function SocialIcons({ links, variant = 'footer' }: SocialIconsProps) {
  const { lang } = useSite();
  if (!links) return null;
  const active = SOCIAL_META.filter((m) => {
    const url = links[m.key];
    return typeof url === 'string' && url.trim().length > 0;
  });

  if (active.length === 0) return null;

  if (variant === 'topbar') {
    return (
      <div className="hidden lg:flex items-center gap-1.5">
        {active.map((item) => {
          const label = lang === 'en' ? item.labelEn : item.labelAr;
          return (
            <motion.a
              key={item.key}
              href={links[item.key]}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              whileHover={{ y: -2, scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              className={`w-7 h-7 rounded-full bg-surface border border-border text-navy flex items-center justify-center transition-all duration-200 shadow-2xs ${item.hoverBg}`}
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d={item.icon} />
              </svg>
            </motion.a>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {active.map((item) => {
        const label = lang === 'en' ? item.labelEn : item.labelAr;
        return (
          <motion.a
            key={item.key}
            href={links[item.key]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
            whileHover={{ y: -3, scale: 1.07 }}
            whileTap={{ scale: 0.95 }}
            className={
              variant === 'cards'
                ? `inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface border border-border text-navy font-label text-label-sm transition-all duration-200 shadow-2xs ${item.hoverBg}`
                : `w-10 h-10 rounded-full bg-navy-soft border border-white/15 text-white/90 flex items-center justify-center transition-all duration-200 ${item.hoverBg}`
            }
          >
            <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path d={item.icon} />
            </svg>
            {variant === 'cards' && <span>{label}</span>}
          </motion.a>
        );
      })}
    </div>
  );
}
