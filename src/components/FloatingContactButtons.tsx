import { motion } from 'framer-motion';
import { PhoneCall } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { WhatsAppSvg } from './SocialIcons';

export function FloatingContactButtons() {
  const { data, lang, waLink, brandText } = useSite();
  const phone = data?.settings.phone || '+966569960005';

  const greeting =
    lang === 'en'
      ? brandText('Hello, I would like to inquire about {{siteNameEn}} services')
      : brandText('السلام عليكم، أرغب في الاستفسار عن خدمات {{siteName}}');

  return (
    <div
      aria-label={lang === 'en' ? 'Quick floating contact buttons' : 'أزرار التواصل السريع العائمة'}
      className={`hidden md:flex fixed bottom-6 z-50 flex-col gap-3 items-start ${
        lang === 'en' ? 'right-6' : 'left-6'
      }`}
    >
      {/* Floating WhatsApp Button */}
      <motion.a
        href={waLink(greeting)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={lang === 'en' ? 'Chat on WhatsApp' : 'تواصل عبر واتساب'}
        initial={{ opacity: 0, scale: 0.8, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.2 }}
        whileHover={{ scale: 1.06, y: -2 }}
        whileTap={{ scale: 0.95 }}
        className="group relative flex items-center justify-center sm:justify-start gap-2.5 w-11 h-11 sm:w-auto sm:h-12 sm:px-5 rounded-full bg-[#25D366] text-white shadow-[0_8px_22px_rgba(37,211,102,0.4)] hover:bg-[#1EBE5D] transition-colors"
      >
        <span className="relative flex items-center justify-center">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white/45 opacity-60" />
          <WhatsAppSvg className="w-5 h-5 sm:w-6 sm:h-6 relative z-10" />
        </span>
        <span className="hidden sm:inline font-label text-label-md font-semibold">
          {lang === 'en' ? 'WhatsApp' : 'واتساب'}
        </span>
      </motion.a>

      {/* Floating Call Button */}
      <motion.a
        href={`tel:${phone}`}
        aria-label={lang === 'en' ? `Call ${phone}` : `اتصال مباشر على ${phone}`}
        initial={{ opacity: 0, scale: 0.8, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.3 }}
        whileHover={{ scale: 1.06, y: -2 }}
        whileTap={{ scale: 0.95 }}
        className="group relative flex items-center justify-center sm:justify-start gap-2.5 w-11 h-11 sm:w-auto sm:h-12 sm:px-5 rounded-full bg-primary text-white shadow-[0_8px_22px_rgba(20,103,184,0.4)] hover:bg-primary-hover transition-colors border border-white/15"
      >
        <PhoneCall className="w-5 h-5 stroke-[2] shrink-0" />
        <span className="hidden sm:inline font-mono text-label-md font-bold tabular-nums" dir="ltr">
          {phone}
        </span>
      </motion.a>
    </div>
  );
}
