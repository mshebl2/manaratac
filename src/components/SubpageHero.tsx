import React from 'react';
import { motion } from 'framer-motion';
import { useSite } from '../context/SiteContext';

interface SubpageHeroProps {
  pageId: string;
  icon?: string;
  fallbackBadge: string;
  fallbackBadgeEn?: string;
  fallbackH1: string;
  fallbackH1En?: string;
  fallbackSubtitle: string;
  fallbackSubtitleEn?: string;
  fallbackImage: string;
  actions?: React.ReactNode;
  rightCard?: React.ReactNode;
}

export function SubpageHero({
  pageId,
  icon = 'hvac',
  fallbackBadge,
  fallbackBadgeEn,
  fallbackH1,
  fallbackH1En,
  fallbackSubtitle,
  fallbackSubtitleEn,
  fallbackImage,
  actions,
  rightCard,
}: SubpageHeroProps) {
  const { getPage, brandText, lang } = useSite();
  const page = getPage(pageId);

  const badge = brandText(page?.badge || fallbackBadge, page?.badge_en || fallbackBadgeEn);
  const h1 = brandText(page?.h1 || fallbackH1, page?.h1_en || fallbackH1En);
  const subtitle = brandText(page?.subtitle || fallbackSubtitle, page?.subtitle_en || fallbackSubtitleEn);
  const img = page?.image_url || fallbackImage;

  return (
    <section className="pt-3 sm:pt-4 pb-6 sm:pb-8 px-4 sm:px-6">
      <div className="max-w-[1220px] mx-auto relative rounded-lg overflow-hidden bg-navy bg-pattern-blueprint-dark text-white min-h-[280px] sm:min-h-[340px] lg:min-h-[400px] flex items-center">
        <motion.img
          initial={{ scale: 1.06, opacity: 0.7 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          src={img}
          alt={h1}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className={`absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/85 to-navy/70 ${
            lang === 'en'
              ? 'lg:bg-gradient-to-r lg:from-navy/95 lg:via-navy/85 lg:to-navy/50'
              : 'lg:bg-gradient-to-l lg:from-navy/95 lg:via-navy/85 lg:to-navy/50'
          }`}
        />

        <div className="relative z-10 w-full p-5 sm:p-8 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className={rightCard ? 'lg:col-span-7' : 'lg:col-span-9'}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-white/10 border border-white/20 mb-3 sm:mb-4 max-w-full">
              <span className="material-symbols-outlined text-accent text-body-md shrink-0">{icon}</span>
              <span className="font-label text-label-sm text-white truncate">{badge}</span>
            </div>
            <h1 className="font-display text-[25px] leading-[1.35] sm:text-display-lg-mobile lg:text-display-lg text-white mb-3 sm:mb-4 text-balance">
              {h1}
            </h1>
            <p className="font-body text-body-md sm:text-body-lg text-white/90 max-w-xl mb-5 sm:mb-6 text-pretty">
              {subtitle}
            </p>
            {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
          </motion.div>

          {rightCard && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5"
            >
              {rightCard}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
