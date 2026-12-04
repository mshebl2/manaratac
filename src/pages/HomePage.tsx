import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Building2, Factory, HardHat, Home, Hotel, PhoneCall, Send, Star, Store, UtensilsCrossed, Warehouse } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { getUi } from '../i18n/translations';
import { WhatsAppSvg } from '../components/SocialIcons';
import { InteractiveCard, RevealOnScroll, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';

const SECTOR_ICONS = [Home, Building2, Hotel, UtensilsCrossed, Store, Factory, Warehouse, HardHat];
const SECTOR_IMAGES = [
  '/uploads/seed/tech_vertical_outdoor.jpg',
  '/uploads/seed/sectors_collage.jpg',
  '/uploads/seed/saudi_home_interior.jpg',
  '/uploads/seed/service_ductwork.jpg',
  '/uploads/seed/service_central_ac.jpg',
  '/uploads/seed/service_cold_room.jpg',
  '/uploads/seed/service_maintenance.jpg',
  '/uploads/seed/hero_hvac_tech.jpg',
];

export function HomePage() {
  const { data, lang, brandText, getPage, waLink } = useSite();
  const ui = getUi(lang);
  const settings = data?.settings;
  const homePage = getPage('home');

  useEffect(() => {
    document.title = brandText(
      homePage?.title || '{{siteFullName}} | {{slogan}}',
      homePage?.title_en || '{{siteFullNameEn}} | {{sloganEn}}'
    );
  }, [homePage?.title, homePage?.title_en, brandText]);

  const heroImages =
    data?.heroBackgrounds && data.heroBackgrounds.length > 0
      ? data.heroBackgrounds
      : [
          {
            id: 1,
            title: 'HVAC',
            subtitle: '',
            image_url: homePage?.image_url || '/uploads/seed/team_hvac_crew.jpg',
            active: 1,
            sort_order: 1,
          },
        ];

  const [bgIndex, setBgIndex] = useState(0);
  const intervalMs = settings?.hero_interval_ms || 5500;

  useEffect(() => {
    if (heroImages.length <= 1) return;
    const timer = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % heroImages.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [heroImages.length, intervalMs]);

  useEffect(() => {
    if (bgIndex >= heroImages.length) setBgIndex(0);
  }, [heroImages.length, bgIndex]);

  const [qName, setQName] = useState('');
  const [qPhone, setQPhone] = useState('');
  const [qDetails, setQDetails] = useState('');
  const [qService, setQService] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [quoteError, setQuoteError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<{ ref: string; summary: string } | null>(null);

  const [activeWhyIdx, setActiveWhyIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);
  const [activeSectorIdx, setActiveSectorIdx] = useState<number>(0);

  const phone = settings?.phone || '+966569960005';
  const hvacServices = (data?.services || []).filter((s) => s.category === 'hvac');
  const whyUs = data?.whyUs || [];
  const faqs = data?.faqs || [];
  const approvedReviews = data?.reviews || [];
  const avgRating =
    approvedReviews.length > 0
      ? (approvedReviews.reduce((acc, r) => acc + Number(r.rating || 5), 0) / approvedReviews.length).toFixed(1)
      : '5.0';
  const activeSector = ui.sectors[activeSectorIdx] || ui.sectors[0];
  const activeSectorImage = SECTOR_IMAGES[activeSectorIdx] || SECTOR_IMAGES[0];
  const arrowDir = lang === 'en' ? 'arrow_forward' : 'arrow_back';

  const [revName, setRevName] = useState('');
  const [revCity, setRevCity] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revHover, setRevHover] = useState(0);
  const [revComment, setRevComment] = useState('');
  const [revSubmitting, setRevSubmitting] = useState(false);
  const [revSuccess, setRevSuccess] = useState(false);
  const [revError, setRevError] = useState('');

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    setRevError('');
    setRevSuccess(false);
    setRevSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: revName,
          role_or_city: revCity,
          rating: revRating,
          comment: revComment,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setRevError(json.error || (lang === 'en' ? 'Could not submit review' : 'تعذر إرسال التقييم'));
      } else {
        setRevSuccess(true);
        setRevName('');
        setRevCity('');
        setRevComment('');
        setRevRating(5);
      }
    } catch {
      setRevError(lang === 'en' ? 'Server connection error' : 'حدث خطأ في الاتصال بالخادم');
    } finally {
      setRevSubmitting(false);
    }
  }

  async function handleQuickQuote(e: React.FormEvent) {
    e.preventDefault();
    setQuoteError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: lang === 'en' ? 'Quote Request' : 'طلب عرض سعر',
          name: qName,
          phone: qPhone,
          service: qService,
          city: qDetails || (lang === 'en' ? 'Riyadh' : 'الرياض'),
          details: qDetails,
        }),
      });
      const json = (await res.json()) as { ref_code?: string; error?: string };
      if (!res.ok || !json.ref_code) {
        setQuoteError(json.error || (lang === 'en' ? 'Unable to submit request' : 'تعذر إرسال الطلب'));
      } else {
        const msg =
          lang === 'en'
            ? `Hello, Quote Request (${json.ref_code})\nName: ${qName}\nPhone: ${qPhone}\nService: ${qService}${
                qDetails ? `\nDetails: ${qDetails}` : ''
              }`
            : `السلام عليكم، طلب عرض سعر (${json.ref_code})\nالاسم: ${qName}\nالجوال: ${qPhone}\nالخدمة: ${qService}${
                qDetails ? `\nالتفاصيل: ${qDetails}` : ''
              }`;
        setSubmittedRef({ ref: json.ref_code, summary: msg });
        setQName('');
        setQPhone('');
        setQDetails('');
        setQService('');
      }
    } catch {
      setQuoteError(lang === 'en' ? 'Server connection error' : 'حدث خطأ في الاتصال بالخادم');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full">
      {/* 3. ROUNDED FULL-BLEED LUXURY HERO + MULTI-IMAGE CAROUSEL + QUOTE BAR */}
      <section id="hero" className="pt-3 sm:pt-4 pb-6 sm:pb-8 px-3 sm:px-6">
        <div className="max-w-[1220px] mx-auto relative">
          <div className="relative rounded-lg overflow-hidden bg-navy bg-pattern-blueprint-dark text-white lg:min-h-[600px] flex flex-col lg:flex-row lg:items-center">
            {/* Multi-Image Animated Background Slider */}
            <div className="relative h-52 sm:h-72 lg:absolute lg:inset-0 lg:h-auto w-full overflow-hidden shrink-0">
              <AnimatePresence mode="sync">
                <motion.img
                  key={heroImages[bgIndex]?.image_url || bgIndex}
                  src={heroImages[bgIndex]?.image_url}
                  alt={brandText('{{siteName}}', '{{siteNameEn}}')}
                  initial={{ opacity: 0, scale: 1.07 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
              </AnimatePresence>
              <div
                className={`hidden lg:block absolute inset-0 z-[1] ${
                  lang === 'en'
                    ? 'bg-gradient-to-r from-navy via-navy/85 to-navy/25'
                    : 'bg-gradient-to-l from-navy via-navy/85 to-navy/25'
                }`}
              />
              <div className="lg:hidden absolute inset-0 bg-gradient-to-t from-navy via-navy/25 to-transparent z-[1]" />
            </div>

            {/* Editorial Content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full lg:w-[56%] p-5 sm:p-8 lg:p-14"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-white/10 border border-white/20 mb-3.5 sm:mb-5 max-w-full">
                <span className="material-symbols-outlined text-accent text-body-md shrink-0">hvac</span>
                <span className="font-label text-label-sm text-white truncate">
                  {brandText(homePage?.badge || '{{siteFullName}}', homePage?.badge_en || '{{siteFullNameEn}}')}
                </span>
              </div>

              <h1 className="font-display text-[25px] leading-[1.35] sm:text-display-lg-mobile lg:text-display-lg text-white mb-3.5 sm:mb-5 text-balance">
                {brandText(
                  homePage?.h1 || 'حلول هندسية متكاملة لراحة تدوم وجودة تستحقها',
                  homePage?.h1_en || 'Integrated Engineering Solutions for Lasting Comfort & Quality'
                )}
              </h1>

              <p className="font-body text-body-md sm:text-body-lg text-white/85 mb-5 sm:mb-6 max-w-lg text-pretty">
                {brandText(
                  homePage?.subtitle ||
                    'نقدم في {{siteName}} حلولًا متكاملة في التكييف المركزي والتبريد والتهوية، بداية من التأسيس والتوريد والتركيب وحتى التشغيل والصيانة.',
                  homePage?.subtitle_en ||
                    'At {{siteNameEn}}, we deliver complete central air conditioning, refrigeration, ventilation, and electrical solutions from design to maintenance.'
                )}
              </p>

              {/* 2x2 Checkmarks */}
              <div className="grid grid-cols-2 gap-x-3 sm:gap-x-6 gap-y-2.5 mb-6 sm:mb-8 max-w-md">
                {ui.home.checkmarks.map((label) => (
                  <div key={label} className="flex items-start gap-1.5 sm:gap-2 min-w-0">
                    <span className="material-symbols-outlined text-accent text-body-lg sm:text-title-md shrink-0 mt-0.5">
                      check_box
                    </span>
                    <span className="font-label text-xs sm:text-label-md text-white leading-snug">{label}</span>
                  </div>
                ))}
              </div>

              {/* Pill Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pb-1 lg:pb-8">
                <a
                  href="#quote-form"
                  className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-primary text-white font-label text-label-sm sm:text-label-md hover:bg-primary-hover transition-all hover:-translate-y-0.5 shadow-sm"
                >
                  <span>{ui.home.requestQuoteBtn}</span>
                  <span className="material-symbols-outlined text-title-md">{arrowDir}</span>
                </a>
                <a
                  href={`tel:${phone}`}
                  className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-white text-navy font-label text-label-sm sm:text-label-md hover:bg-surface transition-all hover:-translate-y-0.5"
                >
                  <PhoneCall className="w-4 h-4 text-primary stroke-[2]" aria-hidden="true" />
                  <span className="font-mono tabular-nums" dir="ltr">{phone}</span>
                </a>
              </div>
            </motion.div>

            {/* Floating Speech-Bubble Quote Card */}
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={`hidden lg:block absolute bottom-20 z-20 bg-white text-heading rounded-lg p-4 max-w-xs border border-border shadow-lg ${
                lang === 'en' ? 'right-8' : 'left-8'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-body-md">format_quote</span>
                </span>
                <p className="font-body text-label-sm text-heading">
                  &ldquo;
                  {brandText(
                    settings?.hero_quote || 'نهتم بأدق تفاصيل التنفيذ من التأسيس وحتى الصيانة الدورية.',
                    settings?.hero_quote_en ||
                      'We care for every detail from rough-in installation to preventive maintenance.'
                  )}
                  &rdquo;
                </p>
              </div>
            </motion.div>

            {/* Background Carousel Controls & Dots */}
            {heroImages.length > 1 && (
              <div
                className={`flex items-center gap-1.5 sm:gap-2 absolute top-3 sm:top-6 z-20 bg-navy/70 border border-white/20 rounded-full px-2.5 py-1 sm:px-3 sm:py-1.5 ${
                  lang === 'en' ? 'right-3 sm:right-6' : 'left-3 sm:left-6'
                }`}
              >
                <button
                  type="button"
                  aria-label={ui.home.prevImg}
                  onClick={() => setBgIndex((p) => (p - 1 + heroImages.length) % heroImages.length)}
                  className="text-white/80 hover:text-accent transition-colors flex items-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md">
                    {lang === 'en' ? 'chevron_left' : 'chevron_right'}
                  </span>
                </button>
                <div className="flex items-center gap-1.5 px-1">
                  {heroImages.map((bg, idx) => (
                    <button
                      key={bg.id}
                      type="button"
                      aria-label={String(idx + 1)}
                      onClick={() => setBgIndex(idx)}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === bgIndex ? 'w-6 bg-accent' : 'w-2 bg-white/40 hover:bg-white/75'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  aria-label={ui.home.nextImg}
                  onClick={() => setBgIndex((p) => (p + 1) % heroImages.length)}
                  className="text-white/80 hover:text-accent transition-colors flex items-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md">
                    {lang === 'en' ? 'chevron_right' : 'chevron_left'}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* 4. OVERLAPPING FLOATING WHITE QUOTE BAR */}
          <motion.div
            id="quote-form"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-30 mt-4 lg:-mt-10 mx-auto max-w-[1100px] bg-white rounded-lg border border-border shadow-[0_12px_32px_rgba(11,32,57,0.10)] p-4 sm:p-6 lg:p-7"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-5">
              <h2 className="font-headline text-title-lg sm:text-headline-md text-heading">{ui.home.quoteBarTitle}</h2>
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-label-sm text-heading">
                {ui.home.quoteBadges.map((b) => (
                  <span key={b} className="inline-flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-primary text-title-md">check_circle</span>
                    {b}
                  </span>
                ))}
              </div>
            </div>

            <form onSubmit={handleQuickQuote} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3 items-stretch">
              <div className="lg:col-span-3 min-w-0">
                <label className="flex items-center gap-2 bg-surface border border-border rounded-full px-4 h-12 focus-within:border-primary focus-within:bg-white transition-colors">
                  <span className="material-symbols-outlined text-text text-title-md shrink-0">person</span>
                  <input
                    type="text"
                    required
                    value={qName}
                    onChange={(e) => setQName(e.target.value)}
                    placeholder={ui.home.namePlaceholder}
                    className="w-full min-w-0 bg-transparent border-0 p-0 text-body-md text-heading placeholder:text-text focus:outline-none focus:ring-0"
                  />
                </label>
              </div>
              <div className="lg:col-span-3 min-w-0">
                <label className="flex items-center gap-2 bg-surface border border-border rounded-full px-4 h-12 focus-within:border-primary focus-within:bg-white transition-colors">
                  <span className="material-symbols-outlined text-text text-title-md shrink-0">call</span>
                  <input
                    type="tel"
                    required
                    inputMode="numeric"
                    value={qPhone}
                    onChange={(e) => setQPhone(e.target.value)}
                    placeholder={ui.home.phonePlaceholder}
                    className="w-full min-w-0 bg-transparent border-0 p-0 text-body-md text-heading placeholder:text-text focus:outline-none focus:ring-0"
                  />
                </label>
              </div>
              <div className="lg:col-span-2 min-w-0">
                <label className="flex items-center gap-2 bg-surface border border-border rounded-full px-4 h-12 focus-within:border-primary focus-within:bg-white transition-colors">
                  <span className="material-symbols-outlined text-text text-title-md shrink-0">edit_note</span>
                  <input
                    type="text"
                    value={qDetails}
                    onChange={(e) => setQDetails(e.target.value)}
                    placeholder={ui.home.detailsPlaceholder}
                    className="w-full min-w-0 bg-transparent border-0 p-0 text-body-md text-heading placeholder:text-text focus:outline-none focus:ring-0"
                  />
                </label>
              </div>
              <div className="lg:col-span-2 min-w-0">
                <label className="flex items-center bg-surface border border-border rounded-full px-4 h-12 focus-within:border-primary focus-within:bg-white transition-colors">
                  <select
                    required
                    value={qService}
                    onChange={(e) => setQService(e.target.value)}
                    className="w-full min-w-0 bg-transparent border-0 p-0 text-body-md text-heading focus:outline-none focus:ring-0"
                  >
                    <option value="" disabled>{ui.home.servicePlaceholder}</option>
                    {(data?.services || []).map((srv) => {
                      const label = brandText(srv.title, srv.title_en);
                      return (
                        <option key={srv.id} value={label}>
                          {label}
                        </option>
                      );
                    })}
                    <option value={ui.home.inspectionOpt}>{ui.home.inspectionOpt}</option>
                    <option value={ui.home.warrantyOpt}>{ui.home.warrantyOpt}</option>
                  </select>
                </label>
              </div>
              <div className="lg:col-span-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover transition-colors flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
                >
                  <span>{submitting ? ui.home.sending : ui.home.send}</span>
                  <span className="material-symbols-outlined text-title-md">{arrowDir}</span>
                </button>
              </div>
            </form>

            {quoteError && <p className="mt-3 text-label-sm text-red-600 font-label">{quoteError}</p>}

            <AnimatePresence>
              {submittedRef && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 p-4 rounded-lg bg-surface border border-primary/30 flex flex-col sm:flex-row items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2 text-heading">
                    <span className="material-symbols-outlined text-primary">check_circle</span>
                    <p className="text-body-md">
                      {ui.home.quoteSuccess}{' '}
                      <strong className="font-mono text-primary" dir="ltr">{submittedRef.ref}</strong>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/track?ref=${encodeURIComponent(submittedRef.ref)}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-border text-navy font-label text-label-sm hover:border-primary transition-colors"
                    >
                      <span>{ui.nav.trackOrder}</span>
                    </Link>
                    <a
                      href={waLink(submittedRef.summary)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#25D366] text-white font-label text-label-sm hover:bg-[#1EBE5D] transition-colors"
                    >
                      <WhatsAppSvg className="w-4 h-4" />
                      <span>{ui.home.sendWhatsappSummary}</span>
                    </a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* 5. TRUST STRIP */}
      <section className="py-8 sm:py-10 bg-white">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 text-center">
          <RevealOnScroll>
            <p className="font-title text-title-md text-heading mb-6">{ui.home.trustTitle}</p>
          </RevealOnScroll>
          <StaggerGrid className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 items-center justify-items-center">
            {[
              { icon: 'verified_user', label: ui.home.trustItems[0] },
              { icon: 'ac_unit', label: ui.home.trustItems[1] },
              { icon: 'kitchen', label: ui.home.trustItems[2] },
              { icon: 'air', label: ui.home.trustItems[3] },
              { icon: 'bolt', label: ui.home.trustItems[4] },
              { icon: 'engineering', label: ui.home.trustItems[5] },
            ].map((item) => (
              <StaggerItem key={item.label} className="w-full flex justify-center">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="flex items-center justify-center gap-2 text-navy/85 px-3 sm:px-3.5 py-2 rounded-full bg-surface/60 border border-border/60 w-full sm:w-auto"
                >
                  <span className="material-symbols-outlined text-title-lg text-primary shrink-0">
                    {item.icon}
                  </span>
                  <span className="font-headline text-label-md whitespace-nowrap">{item.label}</span>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 6. ABOUT US */}
      <section id="about" className="py-12 sm:py-16 lg:py-24 bg-white">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <RevealOnScroll className="lg:col-span-6 grid grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-3 sm:space-y-4">
                <div className="rounded-lg overflow-hidden aspect-[4/3] border border-border group">
                  <img
                    src="/uploads/seed/service_central_ac.jpg"
                    alt={ui.home.aboutBadge}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="rounded-lg overflow-hidden aspect-[4/3] border border-border group">
                  <img
                    src="/uploads/seed/service_maintenance.jpg"
                    alt={ui.home.aboutBadge}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
              <div className="space-y-3 sm:space-y-4 pt-4 sm:pt-6">
                <div className="rounded-lg overflow-hidden aspect-[4/5] border border-border group">
                  <img
                    src="/uploads/seed/tech_vertical_outdoor.jpg"
                    alt={ui.home.aboutBadge}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="rounded-lg overflow-hidden aspect-[16/9] border border-border group">
                  <img
                    src="/uploads/seed/service_ductwork.jpg"
                    alt={ui.home.aboutBadge}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={0.1} className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-border mb-4">
                <span className="material-symbols-outlined text-primary text-body-md">apartment</span>
                <span className="font-label text-label-sm text-heading">{ui.home.aboutBadge}</span>
              </div>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-heading mb-4 sm:mb-5 text-balance">
                {ui.home.aboutHeading}
              </h2>
              <p className="font-body text-body-md text-text mb-4 text-pretty">{brandText(ui.home.aboutP1, ui.home.aboutP1)}</p>
              <p className="font-body text-body-md text-text mb-4 text-pretty">{ui.home.aboutP2}</p>
              <p className="font-body text-body-md text-text mb-6 sm:mb-7 text-pretty">{ui.home.aboutP3}</p>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/request"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover transition-all hover:-translate-y-0.5"
                >
                  <span>{ui.home.aboutBtn1}</span>
                  <span className="material-symbols-outlined text-title-md">{arrowDir}</span>
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-surface border border-border text-navy font-label text-label-md hover:border-primary transition-colors"
                >
                  <span>{ui.home.aboutBtn2}</span>
                </Link>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* 7. OUR SERVICES */}
      <section id="services" className="py-12 sm:py-16 lg:py-24 bg-pattern-engineering">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <RevealOnScroll className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-border mb-3">
              <span className="material-symbols-outlined text-primary text-body-md">hvac</span>
              <span className="font-label text-label-sm text-heading">{ui.home.servicesBadge}</span>
            </div>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-heading">
              {ui.home.servicesHeading}
            </h2>
          </RevealOnScroll>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 mb-10">
            {hvacServices.map((srv) => {
              const title = brandText(srv.title, srv.title_en);
              const desc = brandText(srv.description, srv.description_en);
              return (
                <StaggerItem key={srv.id}>
                  <InteractiveCard className="bg-white rounded-lg p-4 border border-border flex flex-col group h-full">
                    <div className="rounded overflow-hidden aspect-[4/3] mb-4 bg-surface">
                      <img
                        src={srv.image_url}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-500"
                      />
                    </div>
                    <h3 className="font-title text-title-lg text-heading mb-2">{title}</h3>
                    <p className="font-body text-body-md text-text mb-4 flex-1">{desc}</p>
                    <Link
                      to={`/service-detail?slug=${encodeURIComponent(srv.slug)}`}
                      className="inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:text-navy transition-colors"
                    >
                      <span>{ui.home.learnMore}</span>
                      <span
                        className={`material-symbols-outlined text-title-md transition-transform ${
                          lang === 'en' ? 'group-hover:translate-x-1' : 'group-hover:-translate-x-1'
                        }`}
                      >
                        {arrowDir}
                      </span>
                    </Link>
                  </InteractiveCard>
                </StaggerItem>
              );
            })}
          </StaggerGrid>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover transition-all hover:-translate-y-0.5"
            >
              <span>{ui.home.allServicesBtn}</span>
              <span className="material-symbols-outlined text-title-md">{arrowDir}</span>
            </Link>
            <Link
              to="/electrical"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white border border-border text-navy font-label text-label-md hover:border-primary transition-colors"
            >
              <span className="material-symbols-outlined text-title-md text-primary">bolt</span>
              <span>{ui.home.electricalBtn}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 8. WHY CHOOSE US */}
      <section id="why-us" className="py-12 sm:py-16 lg:py-24 bg-white bg-pattern-engineering-soft">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <RevealOnScroll className="lg:col-span-6 space-y-3">
              {whyUs.map((item, idx) => {
                const isActive = idx === activeWhyIdx;
                return (
                  <motion.div
                    key={item.id}
                    onClick={() => setActiveWhyIdx(idx)}
                    whileHover={{ x: lang === 'en' ? 3 : -3 }}
                    className={`relative p-5 rounded-lg border cursor-pointer transition-colors overflow-hidden ${
                      isActive
                        ? 'bg-primary text-white border-primary shadow-md'
                        : 'bg-surface text-heading border-border hover:border-primary/40'
                    }`}
                  >
                    <h3 className="font-title text-title-md mb-1 relative z-10">
                      {brandText(item.title, item.title_en)}
                    </h3>
                    <p className={`font-body text-body-md relative z-10 ${isActive ? 'text-white/90' : 'text-text'}`}>
                      {brandText(item.description, item.description_en)}
                    </p>
                  </motion.div>
                );
              })}
            </RevealOnScroll>

            <RevealOnScroll delay={0.1} className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-border mb-3">
                <span className="material-symbols-outlined text-primary text-body-md">workspace_premium</span>
                <span className="font-label text-label-sm text-heading">
                  {brandText(ui.home.whyBadge, ui.home.whyBadge)}
                </span>
              </div>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-heading mb-4 text-balance">
                {ui.home.whyHeading}
              </h2>
              <p className="font-body text-body-md text-text mb-6">{ui.home.whyDesc}</p>
              <div className="rounded-lg overflow-hidden border border-border aspect-[4/3] group">
                <img
                  src="/uploads/seed/tech_vertical_outdoor.jpg"
                  alt={ui.home.whyHeading}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* 9. TESTIMONIALS / CUSTOMER REVIEWS & RATINGS */}
      <section id="reviews" className="py-12 sm:py-16 lg:py-24 bg-white border-t border-border">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <RevealOnScroll className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-border mb-3">
              <span className="material-symbols-outlined text-primary text-body-md">reviews</span>
              <span className="font-label text-label-sm text-heading">{ui.home.feedbackBadge}</span>
            </div>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-heading mb-3">
              {ui.home.feedbackHeading}
            </h2>
            <p className="font-body text-body-md text-text mb-5">{ui.home.feedbackDesc}</p>

            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-surface border border-border">
              <div className="flex items-center gap-0.5" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <span className="font-mono font-bold text-label-md text-navy" dir="ltr">
                {avgRating} / 5
              </span>
              <span className="text-border">|</span>
              <span className="font-label text-label-sm text-text">
                {lang === 'en' ? `${approvedReviews.length} Verified Reviews` : `${approvedReviews.length} تقييم معتمد`}
              </span>
            </div>
          </RevealOnScroll>

          {approvedReviews.length > 0 && (
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 mb-10 sm:mb-12">
              {approvedReviews.map((rev, i) => {
                const displayName = lang === 'en' && rev.customer_name_en ? rev.customer_name_en : rev.customer_name;
                const displayRole = lang === 'en' && rev.role_or_city_en ? rev.role_or_city_en : rev.role_or_city;
                const displayComment = lang === 'en' && rev.comment_en ? rev.comment_en : rev.comment;
                const initial = displayName.trim().charAt(0) || '★';
                return (
                  <StaggerItem key={rev.id}>
                    <InteractiveCard className="bg-surface rounded-lg p-6 border border-border flex flex-col justify-between gap-4 h-full">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-0.5" aria-label={`${rev.rating} / 5`}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-4 h-4 ${
                                  star <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-border fill-transparent'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="font-mono text-label-sm text-text" dir="ltr">
                            {rev.created_at}
                          </span>
                        </div>
                        <p className="font-body text-body-md text-heading leading-relaxed">
                          &ldquo;{displayComment}&rdquo;
                        </p>
                      </div>

                      <div className="flex items-center gap-3 pt-3 border-t border-border/70">
                        <span
                          className={`w-10 h-10 rounded-full ${
                            i % 2 === 1 ? 'bg-navy' : 'bg-primary'
                          } text-white font-title text-title-md font-bold flex items-center justify-center shrink-0`}
                        >
                          {initial}
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-title text-label-lg text-heading truncate">{displayName}</h3>
                          {displayRole && <span className="font-label text-label-sm text-text block truncate">{displayRole}</span>}
                        </div>
                      </div>
                    </InteractiveCard>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          )}

          {/* Customer Review Submission Form */}
          <RevealOnScroll className="bg-surface border border-border rounded-lg p-5 sm:p-8 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-border text-primary font-label text-label-sm">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{lang === 'en' ? 'Rate Our Service' : 'شاركنا تجربتك'}</span>
                </div>
                <h3 className="font-headline text-headline-md text-heading">
                  {lang === 'en' ? 'Add Your Review & Rating' : 'أضف تقييمك ورأيك بالموقع والخدمة'}
                </h3>
                <p className="font-body text-body-md text-text">
                  {lang === 'en'
                    ? 'Your feedback helps us maintain our engineering quality. Reviews are published after quick admin verification.'
                    : 'رأيك يهمنا ويساعدنا على تطوير خدماتنا باستمرار. يُنشر التقييم مباشرة بعد موافقة الإدارة.'}
                </p>
              </div>

              <form onSubmit={handleReviewSubmit} className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-border rounded-lg px-4 py-3">
                  <span className="font-label text-label-md text-heading">
                    {lang === 'en' ? 'Your Star Rating:' : 'اختر عدد النجوم:'}
                  </span>
                  <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Star rating">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = (revHover || revRating) >= star;
                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRevRating(star)}
                          onMouseEnter={() => setRevHover(star)}
                          onMouseLeave={() => setRevHover(0)}
                          aria-label={`${star}`}
                          className="p-1 transition-transform hover:scale-115 active:scale-95 cursor-pointer"
                        >
                          <Star
                            className={`w-6 h-6 transition-colors ${
                              active ? 'fill-amber-400 text-amber-400' : 'text-border hover:text-amber-300'
                            }`}
                          />
                        </button>
                      );
                    })}
                    <span className="font-mono font-bold text-label-md text-navy ms-2" dir="ltr">
                      {revRating} / 5
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    placeholder={lang === 'en' ? 'Your Name *' : 'الاسم الكريم *'}
                    className="h-11 px-4 rounded-lg border border-border bg-white text-body-md text-heading placeholder:text-text focus:border-primary focus:outline-none"
                  />
                  <input
                    type="text"
                    value={revCity}
                    onChange={(e) => setRevCity(e.target.value)}
                    placeholder={lang === 'en' ? 'City or Project Type (Optional)' : 'المدينة أو نوع المشروع (اختياري)'}
                    className="h-11 px-4 rounded-lg border border-border bg-white text-body-md text-heading placeholder:text-text focus:border-primary focus:outline-none"
                  />
                </div>

                <textarea
                  rows={3}
                  required
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder={lang === 'en' ? 'Write your honest feedback about our service... *' : 'اكتب رأيك وتجربتك معنا... *'}
                  className="w-full p-4 rounded-lg border border-border bg-white text-body-md text-heading placeholder:text-text focus:border-primary focus:outline-none"
                />

                {revError && <p className="text-label-sm text-red-600 font-label">{revError}</p>}

                <AnimatePresence>
                  {revSuccess && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-label text-label-md flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-emerald-600">check_circle</span>
                      <span>
                        {lang === 'en'
                          ? 'Thank you! Your review has been submitted and awaits admin approval.'
                          : 'شكراً لك! تم إرسال تقييمك بنجاح وسيظهر في الموقع فور موافقة الإدارة.'}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={revSubmitting}
                    className="inline-flex items-center justify-center gap-2 h-11 px-7 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover transition-all hover:-translate-y-0.5 cursor-pointer disabled:opacity-60"
                  >
                    <Send className="w-4 h-4 stroke-[1.75]" />
                    <span>
                      {revSubmitting
                        ? lang === 'en'
                          ? 'Submitting...'
                          : 'جاري الإرسال...'
                        : lang === 'en'
                        ? 'Submit Review'
                        : 'إرسال التقييم'}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* 10. SECTORS SERVED (Interactive Bento Showcase) */}
      <section id="sectors" className="py-12 sm:py-16 lg:py-24 bg-pattern-engineering">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <RevealOnScroll className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 lg:gap-6 mb-8 sm:mb-10">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-border mb-3">
                <span className="material-symbols-outlined text-primary text-body-md">domain</span>
                <span className="font-label text-label-sm text-heading">{ui.home.sectorsBadge}</span>
              </div>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-heading">
                {ui.home.sectorsHeading}
              </h2>
            </div>
            <p className="font-body text-body-md text-text max-w-md">{ui.home.sectorsSub}</p>
          </RevealOnScroll>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
            <div className="lg:col-span-5 grid grid-cols-2 gap-2.5 sm:gap-3">
              {ui.sectors.map((sec, idx) => {
                const Icon = SECTOR_ICONS[idx % SECTOR_ICONS.length];
                const isActive = idx === activeSectorIdx;
                return (
                  <motion.button
                    key={sec.name}
                    type="button"
                    onClick={() => setActiveSectorIdx(idx)}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className={`p-3 sm:p-4 rounded-lg border transition-all cursor-pointer flex flex-col justify-between gap-2 sm:gap-3 ${
                      lang === 'en' ? 'text-left' : 'text-right'
                    } ${
                      isActive
                        ? 'bg-primary text-white border-primary shadow-[0_10px_24px_rgba(20,103,184,0.22)]'
                        : 'bg-white text-heading border-border hover:border-primary/45'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          isActive ? 'bg-white/20 text-white' : 'bg-surface text-primary'
                        }`}
                      >
                        <Icon className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.75]" />
                      </span>
                      <span className={`font-mono text-label-sm font-bold ${isActive ? 'text-accent' : 'text-text/70'}`}>
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-title text-label-md sm:text-title-md leading-snug mb-0.5">{sec.name}</h3>
                      <p className={`font-body text-label-sm hidden sm:block ${isActive ? 'text-white/85' : 'text-text'}`}>
                        {sec.short}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            <div className="lg:col-span-7 relative rounded-lg overflow-hidden bg-navy text-white border border-border min-h-[360px] sm:min-h-[420px] flex flex-col justify-between shadow-md">
              <AnimatePresence mode="sync">
                <motion.img
                  key={activeSectorImage}
                  src={activeSectorImage}
                  alt={activeSector.name}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/80 to-navy/25 z-[1]" />

              <div className="relative z-10 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-navy/75 border border-white/20 font-label text-label-sm text-white">
                  <span className="w-2 h-2 rounded-full bg-accent" />
                  <span>
                    {ui.home.sectorSelected} {activeSector.name}
                  </span>
                </span>
                <div className="hidden sm:flex items-center gap-2 text-label-sm font-label">
                  <span className="px-3 py-1 rounded-full bg-white/15 text-white border border-white/15">
                    {ui.home.sectorTag1}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/15 text-white border border-white/15">
                    {ui.home.sectorTag2}
                  </span>
                </div>
              </div>

              <motion.div
                key={activeSector.name}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="relative z-10 p-5 sm:p-6 lg:p-8 space-y-4"
              >
                <h3 className="font-headline text-headline-md lg:text-headline-lg-mobile text-white">
                  {activeSector.name}
                </h3>
                <p className="font-body text-body-md text-white/90 max-w-xl leading-relaxed">{activeSector.desc}</p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-2.5 pt-1">
                  {activeSector.points.map((pt) => (
                    <div
                      key={pt}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 border border-white/15 text-label-sm text-white"
                    >
                      <span className="material-symbols-outlined text-accent text-body-md shrink-0">check_circle</span>
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Link
                    to="/request"
                    className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover transition-colors"
                  >
                    <span>{ui.home.sectorCta}</span>
                    <span className="material-symbols-outlined text-title-md">{arrowDir}</span>
                  </Link>
                  <Link
                    to="/projects"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/15 border border-white/25 text-white font-label text-label-md hover:bg-white/25 transition-colors"
                  >
                    <span>{ui.home.sectorWork}</span>
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 11. FAQ */}
      <section id="faq" className="py-12 sm:py-16 lg:py-24 bg-white">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <RevealOnScroll className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-border mb-3">
                <span className="material-symbols-outlined text-primary text-body-md">help</span>
                <span className="font-label text-label-sm text-heading">{ui.home.faqBadge}</span>
              </div>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-heading mb-5">
                {ui.home.faqHeading}
              </h2>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover transition-colors"
              >
                <span>{ui.home.faqBtn}</span>
                <span className="material-symbols-outlined text-title-md">{arrowDir}</span>
              </Link>
            </RevealOnScroll>

            <RevealOnScroll delay={0.1} className="lg:col-span-7 space-y-3">
              {faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={faq.id}
                    className={`rounded-lg border transition-colors ${
                      isOpen ? 'bg-surface border-primary/40' : 'bg-surface border-border'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      className={`w-full p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer ${
                        lang === 'en' ? 'text-left' : 'text-right'
                      }`}
                    >
                      <span className="font-title text-title-md text-heading">
                        {brandText(faq.question, faq.question_en)}
                      </span>
                      <motion.span
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.25 }}
                        className="material-symbols-outlined text-title-lg text-primary shrink-0"
                      >
                        expand_more
                      </motion.span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 sm:px-5 pb-4 sm:pb-5 text-body-md text-text border-t border-border/50 pt-3">
                            {brandText(faq.answer, faq.answer_en)}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* 12. PROCESS */}
      <section className="py-12 sm:py-16 lg:py-24 bg-surface">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <RevealOnScroll className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-border mb-3">
              <span className="material-symbols-outlined text-primary text-body-md">timeline</span>
              <span className="font-label text-label-sm text-heading">{ui.home.processBadge}</span>
            </div>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-heading">
              {ui.home.processHeading}
            </h2>
          </RevealOnScroll>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {ui.home.processSteps.map((step, i) => {
              const imgs = [
                '/uploads/seed/saudi_home_interior.jpg',
                '/uploads/seed/service_ductwork.jpg',
                '/uploads/seed/final_cta_hvac.jpg',
              ];
              return (
                <StaggerItem key={step.step}>
                  <InteractiveCard className="bg-white rounded-lg p-4 border border-border flex flex-col h-full group">
                    <div className="rounded overflow-hidden aspect-[16/10] mb-4">
                      <img
                        src={imgs[i]}
                        alt={step.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <span className="font-label font-semibold text-label-sm text-primary mb-1">{step.step}</span>
                    <h3 className="font-title text-title-md text-heading mb-2">{step.title}</h3>
                    <p className="font-body text-body-md text-text flex-1">{step.desc}</p>
                  </InteractiveCard>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* 13. ROUNDED DARK NAVY CTA BANNER */}
      <section className="py-10 sm:py-12 px-4 sm:px-6 bg-white bg-pattern-engineering-soft">
        <RevealOnScroll className="max-w-[1220px] mx-auto bg-navy bg-pattern-blueprint-dark text-white rounded-lg overflow-hidden shadow-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-14">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-white mb-4">
                {ui.home.ctaHeading}
              </h2>
              <p className="font-body text-body-md text-white/80 mb-7 max-w-lg">{ui.home.ctaSub}</p>
              <div className="flex flex-wrap items-center gap-3 mb-7">
                <Link
                  to="/request"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover transition-all hover:-translate-y-0.5"
                >
                  <span>{ui.home.ctaBtn}</span>
                  <span className="material-symbols-outlined text-title-md">{arrowDir}</span>
                </Link>
                <a
                  href={`tel:${phone}`}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-navy font-label text-label-md hover:bg-surface transition-all hover:-translate-y-0.5"
                >
                  <PhoneCall className="w-4 h-4 text-primary stroke-[2]" aria-hidden="true" />
                  <span className="font-mono tabular-nums" dir="ltr">{phone}</span>
                </a>
              </div>
              <div className="flex flex-wrap items-center gap-4 sm:gap-5 pt-5 border-t border-white/15 text-label-sm text-white/90">
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-accent">verified</span>
                  {ui.home.ctaBadges[0]}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-accent">build</span>
                  {ui.home.ctaBadges[1]}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-accent">support_agent</span>
                  {ui.home.ctaBadges[2]}
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 h-60 sm:h-72 lg:h-full overflow-hidden">
              <img
                src="/uploads/seed/final_cta_hvac.jpg"
                alt={brandText('فنيو {{siteName}}', '{{siteNameEn}} Engineers')}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </RevealOnScroll>
      </section>
    </div>
  );
}
