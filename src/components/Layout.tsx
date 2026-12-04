import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Globe, Mail, Menu, PhoneCall, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { getUi } from '../i18n/translations';
import { BrandLogo } from './BrandLogo';
import { SocialIcons, WhatsAppSvg } from './SocialIcons';
import { FloatingContactButtons } from './FloatingContactButtons';
import { PageTransitionWrapper, ScrollProgressBar } from './MotionPrimitives';

export function Layout({ children }: { children: React.ReactNode }) {
  const { data, lang, toggleLang, brandText, waLink } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  const ui = getUi(lang);
  const settings = data?.settings;
  const phone = settings?.phone || '+966569960005';
  const email = settings?.email || 'info@manaratac.com';
  const workingHours =
    lang === 'en'
      ? settings?.working_hours_en || 'Sat - Thu: 8:00 AM - 6:00 PM'
      : settings?.working_hours || 'السبت - الخميس: 8 صباحاً - 6 مساءً';
  const workingShort =
    lang === 'en'
      ? settings?.working_hours_short_en || '8:00 AM - 6:00 PM'
      : settings?.working_hours_short || '8:00 ص – 6:00 م';
  const fridayStatus =
    lang === 'en' ? settings?.friday_status_en || 'Closed' : settings?.friday_status || 'مغلق';
  const topBadge =
    lang === 'en'
      ? settings?.top_bar_badge_en || 'Transparent Pricing & Execution Quality'
      : settings?.top_bar_badge || 'وضوح في الأسعار وجودة في التنفيذ';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  const navLinks = [
    { to: '/', label: ui.nav.home, end: true },
    { to: '/about', label: ui.nav.about },
    { to: '/services', label: ui.nav.services },
    { to: '/electrical', label: ui.nav.electrical },
    { to: '/projects', label: ui.nav.projects },
    { to: '/warranty', label: ui.nav.warranty },
    { to: '/contact', label: ui.nav.contact },
  ];

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-background text-on-background font-body pb-16 lg:pb-0">
      {/* 1. TOP INFO BAR */}
      <div className="bg-white border-b border-border w-full">
        <div className="max-w-[1220px] mx-auto px-3 sm:px-6 min-h-10 py-1.5 sm:py-0 flex items-center justify-between text-[11px] sm:text-label-sm gap-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-primary text-white min-w-0">
            <span className="material-symbols-outlined text-label-sm shrink-0" aria-hidden="true">verified</span>
            <span className="truncate">{brandText(topBadge)}</span>
          </div>

          <div className="flex items-center gap-3 text-text shrink-0">
            <SocialIcons links={settings?.social_links} variant="topbar" />
            <span className="hidden md:inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-primary stroke-[1.75]" aria-hidden="true" />
              <span>{workingHours}</span>
            </span>
            <a
              href={`mailto:${email}`}
              className="hidden sm:inline-flex items-center gap-1.5 hover:text-primary transition-colors"
            >
              <Mail className="w-4 h-4 text-primary stroke-[1.75]" aria-hidden="true" />
              <span className="font-mono">{email}</span>
            </a>
            <a
              href={`tel:${phone}`}
              className="inline-flex items-center gap-1 text-heading font-mono font-bold hover:text-primary transition-colors"
              dir="ltr"
            >
              <PhoneCall className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary stroke-[1.9]" aria-hidden="true" />
              <span>{phone}</span>
            </a>
          </div>
        </div>
      </div>

      {/* 2. STICKY LUXURY HEADER */}
      <header
        className={`bg-white border-b border-border sticky top-0 z-40 w-full transition-shadow duration-300 ${
          scrolled ? 'shadow-[0_6px_24px_rgba(11,32,57,0.08)]' : ''
        }`}
      >
        <div className="max-w-[1220px] mx-auto px-3 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-2 lg:gap-3">
          <Link to="/" className="group min-w-0 flex-1 lg:flex-initial lg:shrink-0">
            <BrandLogo variant="light" />
          </Link>

          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-3 xl:gap-4">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `font-label text-label-md transition-colors relative py-1 whitespace-nowrap ${
                    isActive ? 'text-primary font-bold' : 'text-heading hover:text-primary'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        className="absolute bottom-0 inset-x-0 h-0.5 bg-primary rounded-full"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Language Switcher Button */}
            <button
              type="button"
              onClick={toggleLang}
              aria-label={ui.nav.langSwitch}
              className="inline-flex items-center gap-1 px-2 sm:px-3.5 h-8 sm:h-10 rounded-full border border-border bg-surface text-navy font-label text-[11px] sm:text-label-sm hover:border-primary hover:text-primary transition-colors cursor-pointer shrink-0"
            >
              <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary shrink-0" />
              <span>{ui.nav.langSwitch}</span>
            </button>

            <Link
              to="/request"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-border bg-white text-heading font-label text-label-md hover:border-primary hover:text-primary transition-all whitespace-nowrap"
            >
              <span>{ui.nav.bookVisit}</span>
            </Link>

            <Link
              to="/track"
              title={ui.nav.trackOrder}
              className="hidden 2xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-surface border border-border text-navy font-label text-label-sm hover:border-primary transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-md text-primary">manage_search</span>
              <span>{ui.nav.trackOrder}</span>
            </Link>

            <a
              href={`tel:${phone}`}
              aria-label={phone}
              className="inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-auto sm:px-4 lg:px-5 sm:py-2.5 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover transition-colors shadow-sm shrink-0"
            >
              <PhoneCall className="w-4 h-4 stroke-[2]" aria-hidden="true" />
              <span className="font-mono tabular-nums hidden sm:inline" dir="ltr">{phone}</span>
            </a>

            <Link
              to="/admin"
              title={ui.nav.admin}
              className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full border border-border bg-surface text-navy hover:border-primary hover:text-primary transition-colors"
            >
              <span className="material-symbols-outlined text-title-md">admin_panel_settings</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={ui.nav.menuOpen}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-border text-heading hover:bg-surface shrink-0 cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <ScrollProgressBar />

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="lg:hidden overflow-hidden bg-white border-t border-border"
            >
              <nav className="px-4 py-4 flex flex-col gap-1.5">
                {navLinks.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `font-label text-label-lg py-2 px-3 rounded-lg border-b border-border/60 ${
                        isActive ? 'text-primary bg-primary/5 font-bold' : 'text-heading'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
                <div className="grid grid-cols-2 gap-2 pt-3">
                  <Link
                    to="/track"
                    className="py-2.5 px-4 rounded-full bg-surface border border-border text-navy text-center font-label text-label-sm"
                  >
                    {ui.nav.trackOrder}
                  </Link>
                  <Link
                    to="/admin"
                    className="py-2.5 px-4 rounded-full bg-navy text-white text-center font-label text-label-sm"
                  >
                    {ui.nav.admin}
                  </Link>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* MAIN CONTENT WITH ROUTE TRANSITION */}
      <main className="flex-1 w-full">
        <PageTransitionWrapper key={`${location.pathname}-${lang}`}>{children}</PageTransitionWrapper>
      </main>

      {/* DARK NAVY FOOTER */}
      <footer className="bg-navy bg-pattern-blueprint-dark text-white pt-14 pb-8 w-full">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-12 border-b border-white/15">
            <div className="lg:col-span-4 space-y-4">
              <BrandLogo variant="dark" />
              <p className="font-body text-body-md text-white/75 max-w-xs">
                {brandText(
                  settings?.footer_description ||
                    '{{siteFullName}} — حلول متكاملة في التكييف المركزي وغرف التبريد وأعمال الدكت والصيانة.',
                  settings?.footer_description_en ||
                    '{{siteFullNameEn}} — Integrated solutions in central AC, cold rooms, ductwork, electrical, and maintenance.'
                )}
              </p>
              <SocialIcons links={settings?.social_links} variant="footer" />
            </div>

            <div className="lg:col-span-2">
              <h3 className="font-title text-title-md text-white mb-4">{ui.nav.quickLinks}</h3>
              <ul className="space-y-2.5 font-body text-body-md text-white/75">
                <li><Link to="/" className="hover:text-accent transition-colors">{ui.nav.home}</Link></li>
                <li><Link to="/about" className="hover:text-accent transition-colors">{ui.nav.about}</Link></li>
                <li><Link to="/services" className="hover:text-accent transition-colors">{ui.nav.services}</Link></li>
                <li><Link to="/electrical" className="hover:text-accent transition-colors">{ui.nav.electrical}</Link></li>
                <li><Link to="/projects" className="hover:text-accent transition-colors">{ui.nav.projects}</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h3 className="font-title text-title-md text-white mb-4">{ui.nav.customerCare}</h3>
              <ul className="space-y-2.5 font-body text-body-md text-white/75">
                <li><Link to="/request" className="hover:text-accent transition-colors">{ui.nav.requestService}</Link></li>
                <li><Link to="/track" className="hover:text-accent transition-colors">{ui.nav.trackOrder}</Link></li>
                <li><Link to="/warranty" className="hover:text-accent transition-colors">{ui.nav.warranty}</Link></li>
                <li><Link to="/contact" className="hover:text-accent transition-colors">{ui.nav.contactUs}</Link></li>
                <li><Link to="/admin" className="hover:text-accent transition-colors">{ui.nav.admin}</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h3 className="font-title text-title-md text-white mb-4">{ui.nav.contactUs}</h3>
              <ul className="space-y-3 font-body text-body-md text-white/75 mb-5">
                <li>
                  <a href={`tel:${phone}`} className="inline-flex items-center gap-2 hover:text-accent transition-colors font-mono tabular-nums" dir="ltr">
                    <PhoneCall className="w-4 h-4 text-accent stroke-[1.75]" aria-hidden="true" />
                    <span>{phone}</span>
                  </a>
                </li>
                {settings?.secondary_phone && (
                  <li>
                    <a
                      href={`tel:${settings.secondary_phone}`}
                      className="inline-flex items-center gap-2 hover:text-accent transition-colors font-mono tabular-nums"
                      dir="ltr"
                    >
                      <PhoneCall className="w-4 h-4 text-accent stroke-[1.75]" aria-hidden="true" />
                      <span>{settings.secondary_phone}</span>
                    </a>
                  </li>
                )}
                <li>
                  <a href={`mailto:${email}`} className="inline-flex items-center gap-2 hover:text-accent transition-colors font-mono text-label-sm break-all">
                    <Mail className="w-4 h-4 text-accent stroke-[1.75] shrink-0" aria-hidden="true" />
                    <span>{email}</span>
                  </a>
                </li>
                <li>
                  <a href={waLink()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-[#25D366] transition-colors">
                    <WhatsAppSvg className="w-4 h-4 text-[#25D366] shrink-0" />
                    <span>{ui.nav.directWhatsapp}</span>
                  </a>
                </li>
              </ul>
              <div className="bg-navy-soft border border-white/15 rounded-lg p-4">
                <div className="font-title text-label-md text-white mb-2">{ui.nav.workingHours}</div>
                <div className="flex items-center justify-between text-label-sm text-white/75 py-1 border-b border-white/10">
                  <span>{ui.nav.satThu}</span>
                  <span className="font-mono" dir="ltr">{workingShort}</span>
                </div>
                <div className="flex items-center justify-between text-label-sm text-white/75 pt-1">
                  <span>{ui.nav.friday}</span>
                  <span>{fridayStatus}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-label-sm text-white/70 text-center">
            <p>
              {brandText(
                settings?.copyright_text || 'جميع الحقوق محفوظة لـ {{siteName}}.',
                settings?.copyright_text_en || 'All rights reserved to {{siteNameEn}}.'
              )}
            </p>
            <div className="flex items-center gap-3">
              <Link to="/warranty" className="hover:text-accent transition-colors">{ui.nav.warrantyPolicy}</Link>
              <span>|</span>
              <Link to="/contact" className="hover:text-accent transition-colors">{ui.nav.techSupport}</Link>
            </div>
            <p>
              {brandText(
                settings?.developer_credit || 'بوابة {{siteName}} الهندسية.',
                settings?.developer_credit_en || '{{siteNameEn}} Integrated Engineering Portal.'
              )}
            </p>
          </div>
        </div>
      </footer>

      {/* FLOATING CALL & WHATSAPP BUTTONS */}
      <FloatingContactButtons />

      {/* MOBILE BOTTOM BAR */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-border px-2.5 py-2 grid grid-cols-3 gap-2 shadow-[0_-4px_16px_rgba(11,32,57,0.08)]">
        <a
          href={`tel:${phone}`}
          className="flex items-center justify-center gap-1.5 py-2 rounded-full bg-surface text-navy font-label text-label-sm"
        >
          <PhoneCall className="w-4 h-4 text-primary stroke-[2]" aria-hidden="true" />
          <span>{ui.nav.callShort}</span>
        </a>
        <a
          href={waLink()}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 py-2 rounded-full bg-[#25D366]/10 text-[#128C7E] font-label text-label-sm"
        >
          <WhatsAppSvg className="w-4 h-4 text-[#25D366]" />
          <span>{ui.nav.whatsappShort}</span>
        </a>
        <Link
          to="/request"
          className="flex items-center justify-center gap-1.5 py-2 rounded-full bg-primary text-white font-label text-label-sm"
        >
          <span className="material-symbols-outlined text-body-md">request_quote</span>
          <span>{ui.nav.requestShort}</span>
        </Link>
      </div>
    </div>
  );
}
