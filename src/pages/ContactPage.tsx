import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, Mail, PhoneCall } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SubpageHero } from '../components/SubpageHero';
import { SocialIcons, WhatsAppSvg } from '../components/SocialIcons';
import { InteractiveCard } from '../components/MotionPrimitives';

export function ContactPage() {
  const { data, lang, brandText, getPage, waLink } = useSite();
  const page = getPage('contact');
  const s = data?.settings;
  const isEn = lang === 'en';

  useEffect(() => {
    document.title = brandText(
      page?.title || 'تواصل معنا | {{siteFullName}}',
      page?.title_en || 'Contact Us | {{siteFullNameEn}}'
    );
  }, [page?.title, page?.title_en, brandText]);

  const phone = s?.phone || '+966569960005';
  const email = s?.email || 'info@manaratac.com';
  const workingHours = isEn
    ? s?.working_hours_en || 'Sat - Thu: 8:00 AM - 6:00 PM'
    : s?.working_hours || 'السبت - الخميس: 8:00 ص – 6:00 م';

  const [name, setName] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone: cPhone, subject, message }),
      });
      if (!res.ok) {
        const j = (await res.json()) as { error?: string };
        setError(j.error || (isEn ? 'Failed to send message' : 'تعذر إرسال الرسالة'));
      } else {
        setSent(true);
        setName('');
        setCPhone('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setError(isEn ? 'Server connection error' : 'حدث خطأ في الاتصال بالخادم');
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <SubpageHero
        pageId="contact"
        icon="support_agent"
        fallbackBadge="قنوات التواصل المعتمدة"
        fallbackBadgeEn="Official Contact Channels"
        fallbackH1="تواصل مع فريق {{siteName}}"
        fallbackH1En="Contact the {{siteNameEn}} Team"
        fallbackSubtitle="نستقبل استفساراتكم ومشاريعكم السكنية والتجارية والصناعية خلال ساعات العمل المعتمدة، مع سرعة استجابة عبر الهاتف والواتساب."
        fallbackSubtitleEn="We welcome your residential, commercial, and industrial inquiries during official business hours with prompt phone and WhatsApp response."
        fallbackImage="/uploads/seed/final_cta_hvac.jpg"
        rightCard={
          <div className="bg-navy/75 border border-white/20 rounded-lg p-6 space-y-3">
            <div className="font-title text-title-md text-white border-b border-white/15 pb-3">
              {isEn ? 'Quick Contact' : 'التواصل السريع'}
            </div>
            <div className="flex items-center justify-between text-body-md text-white/90 py-1 border-b border-white/10">
              <span>{isEn ? 'Phone & WhatsApp' : 'الهاتف والواتساب'}</span>
              <span className="font-mono text-accent font-bold" dir="ltr">{phone}</span>
            </div>
            <div className="flex items-center justify-between text-body-md text-white/90 pt-1">
              <span>{isEn ? 'Business Hours' : 'ساعات العمل'}</span>
              <span className="font-label text-white/90">
                {isEn ? s?.working_hours_short_en || '8 AM - 6 PM' : s?.working_hours_short || '8 ص - 6 م'}
              </span>
            </div>
          </div>
        }
      />

      <section className="py-10 sm:py-12 bg-surface">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-10">
            <InteractiveCard className="bg-white rounded-lg border border-border p-6">
              <a href={`tel:${phone}`} className="block">
                <div className="w-11 h-11 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4">
                  <PhoneCall className="w-5 h-5 stroke-[1.85]" />
                </div>
                <h2 className="font-title text-title-md text-heading mb-1">
                  {isEn ? 'Direct Call' : 'الاتصال المباشر'}
                </h2>
                <p className="font-mono text-title-lg text-primary font-bold" dir="ltr">{phone}</p>
              </a>
            </InteractiveCard>

            <InteractiveCard className="bg-white rounded-lg border border-border p-6">
              <a href={waLink()} target="_blank" rel="noopener noreferrer" className="block">
                <div className="w-11 h-11 rounded-lg bg-[#25D366]/15 text-[#25D366] flex items-center justify-center mb-4">
                  <WhatsAppSvg className="w-5 h-5" />
                </div>
                <h2 className="font-title text-title-md text-heading mb-1">
                  {isEn ? 'Business WhatsApp' : 'واتساب الأعمال'}
                </h2>
                <p className="font-body text-body-md text-[#128C7E] font-semibold">
                  {isEn ? 'Instant chat with our team' : 'محادثة فورية مع الفريق'}
                </p>
              </a>
            </InteractiveCard>

            <InteractiveCard className="bg-white rounded-lg border border-border p-6">
              <a href={`mailto:${email}`} className="block">
                <div className="w-11 h-11 rounded-lg bg-surface text-primary flex items-center justify-center mb-4">
                  <Mail className="w-5 h-5 stroke-[1.75]" />
                </div>
                <h2 className="font-title text-title-md text-heading mb-1">
                  {isEn ? 'Email' : 'البريد الإلكتروني'}
                </h2>
                <p className="font-mono text-label-md text-navy break-all" dir="ltr">{email}</p>
              </a>
            </InteractiveCard>

            <InteractiveCard className="bg-white rounded-lg border border-border p-6">
              <div className="w-11 h-11 rounded-lg bg-surface text-primary flex items-center justify-center mb-4">
                <Clock className="w-5 h-5 stroke-[1.75]" />
              </div>
              <h2 className="font-title text-title-md text-heading mb-1">
                {isEn ? 'Business Hours' : 'ساعات العمل'}
              </h2>
              <p className="font-body text-body-md text-text">{workingHours}</p>
            </InteractiveCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
            <div className="lg:col-span-7 bg-white rounded-lg border border-border p-5 sm:p-6 lg:p-10">
              <h2 className="font-headline text-headline-md text-heading mb-2">
                {isEn ? 'Send a Message or Inquiry' : 'أرسل رسالة أو استفساراً عاماً'}
              </h2>
              <p className="font-body text-body-md text-text mb-6">
                {isEn ? 'For detailed technical proposals and drawings, you can also use our ' : 'للطلبات الفنية التفصيلية ورفع المخططات، يمكنك أيضاً استخدام بوابة '}
                <Link to="/request" className="text-primary font-semibold hover:underline">
                  {isEn ? 'Service Request Portal' : 'تقديم طلب خدمة'}
                </Link>
                .
              </p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block font-label text-label-md text-heading mb-2">
                      {isEn ? 'Name' : 'الاسم'} <span className="text-primary">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={isEn ? 'Full Name' : 'الاسم الكامل'}
                      className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading font-body text-body-md focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-md text-heading mb-2">
                      {isEn ? 'Phone' : 'رقم الجوال'} <span className="text-primary">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={cPhone}
                      onChange={(e) => setCPhone(e.target.value)}
                      placeholder="05XXXXXXXX"
                      className={`w-full h-11 px-4 rounded-lg border border-border bg-white text-heading font-mono text-mono-md focus:border-primary focus:outline-none ${
                        isEn ? 'text-left' : 'text-right'
                      }`}
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-label text-label-md text-heading mb-2">
                    {isEn ? 'Subject' : 'موضوع الرسالة'} <span className="text-primary">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={isEn ? 'HVAC inquiry, partnership, follow-up...' : 'استفسار عن خدمات التكييف، شراكة، متابعة...'}
                    className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading font-body text-body-md focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-heading mb-2">
                    {isEn ? 'Message' : 'نص الرسالة'} <span className="text-primary">*</span>
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={isEn ? 'Write your message here...' : 'اكتب رسالتك هنا...'}
                    className="w-full p-4 rounded-lg border border-border bg-white text-heading font-body text-body-md focus:border-primary focus:outline-none"
                  />
                </div>
                {error && <p className="text-label-sm text-red-600">{error}</p>}
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-full bg-primary text-white font-label text-label-lg hover:bg-primary-hover transition-colors cursor-pointer"
                >
                  <span>{sending ? (isEn ? 'Sending...' : 'جاري الإرسال...') : isEn ? 'Send Message' : 'إرسال الرسالة'}</span>
                  <span className="material-symbols-outlined text-title-md">send</span>
                </button>
              </form>

              {sent && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 p-5 rounded-lg bg-surface border border-primary text-navy font-body text-body-md"
                >
                  {brandText(
                    'تم استلام رسالتك بنجاح، وسيتواصل معك فريق {{siteName}} في أقرب وقت خلال ساعات العمل.',
                    'Your message has been received. The {{siteNameEn}} team will reach out shortly during business hours.'
                  )}
                </motion.div>
              )}
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="bg-navy text-white rounded-lg p-6 sm:p-7">
                <h3 className="font-title text-title-lg text-white mb-3">
                  {isEn ? 'Our Core Services' : 'خدماتنا الأساسية'}
                </h3>
                <p className="font-body text-body-md text-white/80 mb-5">
                  {isEn
                    ? 'Delivering turnkey HVAC, ventilation, and electrical systems for every sector:'
                    : 'ننفذ أنظمة التكييف والتهوية والكهرباء للمشاريع السكنية والتجارية والصناعية:'}
                </p>
                <ul className="space-y-2.5 font-body text-body-md text-white/90">
                  {(isEn
                    ? [
                        'Central Air Conditioning (Packaged / Concealed / Chiller)',
                        'Air Ductwork, Ventilation & Kitchen Hoods',
                        'Walk-In Cold Storage & Freezer Rooms',
                        'Electrical Distribution Panels & Cabling',
                        'Preventive Maintenance & Warranty Support',
                      ]
                    : [
                        'التكييف المركزي (باكج / مخفي / شيلر)',
                        'أعمال مجاري الهواء والدكت والتهوية',
                        'غرف التبريد والتجميد',
                        'أعمال الكهرباء وتأسيس اللوحات',
                        'عقود الصيانة الدورية وخدمات الضمان',
                      ]
                  ).map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-accent text-title-md shrink-0">check_circle</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white rounded-lg border border-border p-6 sm:p-7 space-y-4">
                <h3 className="font-title text-title-lg text-heading">
                  {isEn ? 'Social Media Accounts' : 'حسابات التواصل الاجتماعي'}
                </h3>
                <SocialIcons links={s?.social_links} variant="cards" />
              </div>

              <div className="bg-white rounded-lg border border-border p-6 sm:p-7">
                <h3 className="font-title text-title-lg text-heading mb-2">
                  {isEn ? 'Have an Existing Request?' : 'هل لديك طلب قائم؟'}
                </h3>
                <p className="font-body text-body-md text-text mb-4">
                  {isEn
                    ? 'Use your reference number to check inspection, quote, or execution updates.'
                    : 'استخدم الرقم المرجعي لمتابعة حالة المعاينة أو عرض السعر أو التنفيذ.'}
                </p>
                <Link
                  to="/track"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-surface border border-border text-navy font-label text-label-md hover:border-primary"
                >
                  <span>{isEn ? 'Track Order Status' : 'تتبع حالة الطلب'}</span>
                  <span className="material-symbols-outlined text-title-md">{isEn ? 'arrow_forward' : 'arrow_back'}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
