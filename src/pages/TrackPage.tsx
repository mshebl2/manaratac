import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSite } from '../context/SiteContext';
import { SubpageHero } from '../components/SubpageHero';
import { WhatsAppSvg } from '../components/SocialIcons';

const TIMELINE_STEPS = [
  { key: 'طلب جديد', ar: 'طلب جديد', arDesc: 'تم استلام الطلب في النظام وإصدار الرقم المرجعي.', en: 'New Request', enDesc: 'Request logged and reference code issued.' },
  { key: 'قيد المراجعة', ar: 'قيد المراجعة', arDesc: 'يقوم الفريق الفني بمراجعة البيانات والمخططات المرفقة.', en: 'Under Review', enDesc: 'Engineering team reviewing submitted specs & drawings.' },
  { key: 'بانتظار المعاينة', ar: 'بانتظار المعاينة', arDesc: 'تم التنسيق لزيارة الموقع وأخذ المقاسات الهندسية.', en: 'Awaiting Inspection', enDesc: 'Site inspection coordinated for measurements.' },
  { key: 'تم إرسال عرض السعر', ar: 'تم إرسال عرض السعر', arDesc: 'تم إعداد وإرسال العرض الفني والمالي للعميل.', en: 'Quote Sent', enDesc: 'Detailed technical & commercial proposal delivered.' },
  { key: 'بانتظار الاعتماد', ar: 'بانتظار الاعتماد', arDesc: 'بانتظار موافقة العميل لبدء التوريد والتنفيذ.', en: 'Awaiting Approval', enDesc: 'Pending client confirmation to start mobilization.' },
  { key: 'قيد التنفيذ', ar: 'قيد التنفيذ', arDesc: 'يعمل الفريق الميداني حالياً على تنفيذ الأعمال وفق المواصفات.', en: 'In Progress', enDesc: 'Field team actively executing works to specification.' },
  { key: 'مكتمل', ar: 'مكتمل', arDesc: 'تم الفحص والتشغيل والتسليم النهائي مع تفعيل الضمان.', en: 'Completed', enDesc: 'Tested, commissioned, handed over & warranty activated.' },
  { key: 'ملغي', ar: 'ملغي', arDesc: 'تم إغلاق أو إلغاء الطلب بناءً على رغبة العميل.', en: 'Cancelled', enDesc: 'Order closed or cancelled upon client request.' },
  { key: 'متابعة الضمان', ar: 'متابعة الضمان', arDesc: 'الطلب مشمول بزيارات الصيانة المجانية خلال السنة الأولى.', en: 'Warranty Follow-up', enDesc: 'Covered under complimentary year-one maintenance visits.' },
];

const EN_FIELD_MAP: Record<string, string> = {
  'طلب معاينة': 'Inspection Request',
  'طلب خدمة': 'Service Request',
  'طلب عرض سعر': 'Quotation Request',
  'عرض سعر': 'Price Quotation',
  'صيانة طارئة': 'Emergency Maintenance',
  'التكييف المركزي': 'Central Air Conditioning',
  'غرف التبريد والتجميد': 'Cold & Freezer Rooms',
  'التهوية والدكت': 'Ventilation & Ductwork',
  'أعمال الدكت والتهوية': 'Ductwork & Ventilation',
  'الصيانة والتشغيل': 'Maintenance & Operations',
  'الأعمال الكهربائية': 'Electrical Engineering Works',
  'تأسيس كهربائي': 'Electrical Rough-In',
  'سكنية': 'Residential',
  'فيلا خاصة': 'Private Villa',
  'مبنى تجاري - الرياض': 'Commercial Building - Riyadh',
  'مشروع تجاري': 'Commercial Project',
  'مستودع ومصنع': 'Warehouse & Factory',
  'الرياض': 'Riyadh',
  'جدة': 'Jeddah',
  'الدمام': 'Dammam',
  'مشروع عام': 'General Project',
  'تم اعتماد المخطط وجاري تمديد مجاري الهواء والدكت في الطابق الأول.': 'Drawings approved; ductwork and ventilation installation underway on the first floor.',
  'تم تحديد موعد المعاينة الهندسية مع العميل يوم غد الساعة 10 صباحاً.': 'Engineering site inspection scheduled with the client for tomorrow at 10:00 AM.',
  'تم إرسال عرض السعر الفني والمالي المفصل وبانتظار تعميد العميل.': 'Detailed technical and financial proposal sent; awaiting client approval.',
  'تم التشغيل والاختبار وتسليم شهادة الضمان لمدة سنتين.': 'Commissioning and testing completed; 2-year warranty certificate issued.',
  'خالد العتيبي': 'Khalid Al-Otaibi',
  'شركة المدار التجارية': 'Al-Madar Trading Co.',
  'عبدالرحمن الدوسري': 'Abdulrahman Al-Dosari',
  'فهد القحطاني': 'Fahad Al-Qahtani',
};

function localizeOrderVal(val: string | undefined, isEn: boolean, fallbackEn: string): string {
  const raw = (val || '').trim();
  if (!raw) return isEn ? fallbackEn : '';
  if (!isEn) return raw;
  return EN_FIELD_MAP[raw] || (/[\u0600-\u06FF]/.test(raw) ? fallbackEn : raw);
}

interface TrackedOrder {
  ref_code: string;
  type: string;
  name: string;
  service: string;
  facility: string;
  city: string;
  status: string;
  notes: string;
  created_at: string;
}

export function TrackPage() {
  const { lang, brandText, getPage, waLink } = useSite();
  const [params] = useSearchParams();
  const page = getPage('track');
  const isEn = lang === 'en';

  useEffect(() => {
    document.title = brandText(page?.title || 'تتبع حالة الطلب | {{siteName}}', page?.title_en || 'Track Order | {{siteNameEn}}');
  }, [page?.title, page?.title_en, brandText]);

  const [refInput, setRefInput] = useState(params.get('ref') || 'MD-2026-1042');
  const [phoneInput, setPhoneInput] = useState('0560469122');
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function lookupOrder(refCode: string, phone: string) {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(
        `/api/requests/track?ref=${encodeURIComponent(refCode)}&phone=${encodeURIComponent(phone)}`
      );
      const json = (await res.json()) as TrackedOrder & { error?: string };
      if (!res.ok) {
        setError(json.error || (isEn ? 'Order not found' : 'تعذر العثور على الطلب'));
        setOrder(null);
      } else {
        setOrder(json);
      }
    } catch {
      setError(isEn ? 'Server connection failed' : 'تعذر الاتصال بالخادم');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void lookupOrder(refInput, phoneInput);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void lookupOrder(refInput, phoneInput);
  }

  const activeStatus = order?.status || 'قيد التنفيذ';
  const activeStepIdx = Math.max(
    0,
    TIMELINE_STEPS.findIndex((s) => s.key === activeStatus)
  );
  const currentStepObj = TIMELINE_STEPS[activeStepIdx] || TIMELINE_STEPS[0];

  return (
    <div>
      <SubpageHero
        pageId="track"
        icon="manage_search"
        fallbackBadge="متابعة حالة الطلب"
        fallbackBadgeEn="Live Order Tracking"
        fallbackH1="تتبّع طلبك خطوة بخطوة"
        fallbackH1En="Track Your Request Step by Step"
        fallbackSubtitle="أدخل الرقم المرجعي ورقم الجوال المسجل للاطلاع على المرحلة الحالية لطلبك ومواعيد المعاينة أو التنفيذ."
        fallbackSubtitleEn="Enter your reference number and registered phone number to view the current stage, site inspection, and execution updates."
        fallbackImage="/uploads/seed/tech_vertical_outdoor.jpg"
        rightCard={
          <div className="bg-navy/75 border border-white/20 rounded-lg p-6 space-y-3">
            <div className="font-title text-title-md text-white border-b border-white/15 pb-3">
              {isEn ? 'Full Tracking Transparency' : 'شفافية كاملة في المتابعة'}
            </div>
            <div className="flex items-center gap-3 text-body-md text-white/90">
              <span className="material-symbols-outlined text-accent text-title-md">timeline</span>
              <span>{isEn ? '9 certified stages from intake to warranty' : '9 مراحل معتمدة من الاستلام حتى الضمان'}</span>
            </div>
            <div className="flex items-center gap-3 text-body-md text-white/90">
              <span className="material-symbols-outlined text-accent text-title-md">update</span>
              <span>{isEn ? 'Live updates for site visits & quotes' : 'تحديث مباشر لحالة المعاينة والعرض'}</span>
            </div>
          </div>
        }
      />

      <section className="py-10 sm:py-12 bg-surface">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="bg-white rounded-lg border border-border p-5 sm:p-6 lg:p-8">
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-5">
                <label className="block font-label text-label-md text-heading mb-2">
                  {isEn ? 'Order Reference Number' : 'الرقم المرجعي للطلب'}
                </label>
                <input
                  type="text"
                  required
                  dir="ltr"
                  value={refInput}
                  onChange={(e) => setRefInput(e.target.value)}
                  placeholder="MD-2026-XXXX"
                  className={`w-full h-12 px-4 rounded-lg border border-border bg-white text-heading font-mono text-mono-md focus:border-primary focus:outline-none ${
                    isEn ? 'text-left' : 'text-right'
                  }`}
                />
              </div>
              <div className="md:col-span-4">
                <label className="block font-label text-label-md text-heading mb-2">
                  {isEn ? 'Registered Phone Number' : 'رقم الجوال المسجل'}
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="05XXXXXXXX"
                  className={`w-full h-12 px-4 rounded-lg border border-border bg-white text-heading font-mono text-mono-md focus:border-primary focus:outline-none ${
                    isEn ? 'text-left' : 'text-right'
                  }`}
                />
              </div>
              <div className="md:col-span-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 px-6 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md">search</span>
                  <span>{loading ? (isEn ? 'Searching...' : 'جاري البحث...') : isEn ? 'Check Status' : 'استعلام عن الحالة'}</span>
                </button>
              </div>
            </form>

            {error && <p className="mt-4 text-label-md text-red-600 font-label">{error}</p>}

            <div className="mt-5 pt-4 border-t border-border flex flex-wrap items-center gap-2">
              <span className="font-label text-label-sm text-text me-2">
                {isEn ? 'Sample lookups:' : 'أمثلة سريعة للمعاينة:'}
              </span>
              {[
                { ref: 'MD-2026-1041', phone: '0508831245', ar: 'بانتظار المعاينة', en: 'Awaiting Inspection' },
                { ref: 'MD-2026-1039', phone: '0567741120', ar: 'تم إرسال عرض السعر', en: 'Quote Sent' },
                { ref: 'MD-2026-1042', phone: '0560469122', ar: 'قيد التنفيذ', en: 'In Progress' },
                { ref: 'MD-2026-1038', phone: '0532201944', ar: 'مكتمل', en: 'Completed' },
              ].map((ex) => (
                <button
                  key={ex.ref}
                  type="button"
                  onClick={() => {
                    setRefInput(ex.ref);
                    setPhoneInput(ex.phone);
                    void lookupOrder(ex.ref, ex.phone);
                  }}
                  className={`px-3 py-1.5 rounded-full border font-label text-label-sm transition-colors cursor-pointer ${
                    order?.ref_code === ex.ref ? 'bg-primary/10 border-primary text-primary' : 'bg-surface border-border text-navy hover:border-primary'
                  }`}
                >
                  {isEn ? ex.en : ex.ar}
                </button>
              ))}
            </div>
          </div>

          {order && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start"
            >
              <div className="lg:col-span-4 bg-white rounded-lg border border-border p-6 sm:p-7 space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-border gap-2">
                  <div>
                    <div className="font-label text-label-sm text-text">{isEn ? 'Reference No' : 'الرقم المرجعي'}</div>
                    <div className="font-mono text-title-lg text-navy font-bold" dir="ltr">
                      {order.ref_code}
                    </div>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-full bg-primary text-white font-label text-label-sm">
                    {isEn ? currentStepObj.en : order.status}
                  </span>
                </div>
                <dl className="space-y-3 font-body text-body-md">
                  <div className="flex justify-between gap-2"><dt className="text-text">{isEn ? 'Client:' : 'العميل:'}</dt><dd className="font-semibold text-heading text-end">{localizeOrderVal(order.name, isEn, 'Verified Client')}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-text">{isEn ? 'Type:' : 'نوع الطلب:'}</dt><dd className="font-semibold text-heading text-end">{localizeOrderVal(order.type, isEn, 'Service Request')}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-text">{isEn ? 'Service:' : 'الخدمة:'}</dt><dd className="font-semibold text-heading text-end">{localizeOrderVal(order.service, isEn, 'HVAC & Electrical')}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-text">{isEn ? 'Facility:' : 'نوع المنشأة:'}</dt><dd className="font-semibold text-heading text-end">{localizeOrderVal(order.facility, isEn, 'General Project')}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-text">{isEn ? 'City:' : 'المدينة:'}</dt><dd className="font-semibold text-heading text-end">{localizeOrderVal(order.city, isEn, 'Riyadh')}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-text">{isEn ? 'Submitted:' : 'تاريخ التقديم:'}</dt><dd className="font-mono text-heading" dir="ltr">{order.created_at}</dd></div>
                </dl>
                {order.notes && (
                  <div className="p-3.5 rounded-lg bg-surface border border-border text-label-sm text-heading">
                    <span className="font-semibold text-primary block mb-1">{isEn ? 'Team Note:' : 'ملاحظة الفريق:'}</span>
                    {localizeOrderVal(order.notes, isEn, 'Request registered and scheduled by engineering team.')}
                  </div>
                )}
                <div className="pt-4 border-t border-border">
                  <a
                    href={waLink(isEn ? `Inquiry regarding order ${order.ref_code}` : `استفسار عن الطلب رقم ${order.ref_code}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-11 rounded-full bg-[#25D366] text-white font-label text-label-md hover:bg-[#1EBE5D] inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <WhatsAppSvg className="w-4 h-4" />
                    <span>{isEn ? 'Ask via WhatsApp' : 'استفسار مباشر عبر واتساب'}</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-8 bg-white rounded-lg border border-border p-6 sm:p-7 lg:p-8">
                <h2 className="font-title text-title-md sm:text-title-lg text-heading mb-6">
                  {isEn ? 'Order Progress Timeline (9 Stages)' : 'مسار مراحل الطلب (9 حالات معتمدة)'}
                </h2>
                <ol className="space-y-4">
                  {TIMELINE_STEPS.map((st, idx) => {
                    const isCurrent = idx === activeStepIdx;
                    const isDone = activeStatus !== 'ملغي' && idx < activeStepIdx;
                    return (
                      <motion.li
                        key={st.key}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.04 }}
                        className={`flex items-start gap-4 p-4 rounded-lg border transition-colors ${
                          isCurrent ? 'bg-primary/5 border-primary' : isDone ? 'bg-surface border-border' : 'bg-white border-border/60 opacity-65'
                        }`}
                      >
                        <span
                          className={`w-9 h-9 rounded-full font-mono text-label-sm font-bold flex items-center justify-center shrink-0 ${
                            isCurrent
                              ? 'bg-primary text-white ring-4 ring-primary/20'
                              : isDone
                              ? 'bg-navy text-white'
                              : 'bg-surface text-text border border-border'
                          }`}
                        >
                          {isDone ? '✓' : String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-title text-title-md text-heading">{isEn ? st.en : st.ar}</h3>
                            {isCurrent && (
                              <span className="px-2.5 py-0.5 rounded-full bg-primary text-white font-label text-label-sm">
                                {isEn ? 'Current Stage' : 'المرحلة الحالية'}
                              </span>
                            )}
                          </div>
                          <p className="font-body text-body-md text-text mt-1">{isEn ? st.enDesc : st.arDesc}</p>
                        </div>
                      </motion.li>
                    );
                  })}
                </ol>
              </div>
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
}
