import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useSite } from '../context/SiteContext';
import { SubpageHero } from '../components/SubpageHero';
import { WhatsAppSvg } from '../components/SocialIcons';

export function RequestPage() {
  const { data, lang, brandText, getPage, waLink } = useSite();
  const [params] = useSearchParams();
  const page = getPage('request');
  const isEn = lang === 'en';

  useEffect(() => {
    document.title = brandText(
      page?.title || 'طلب خدمة أو عرض سعر | {{siteName}}',
      page?.title_en || 'Request Service or Quote | {{siteNameEn}}'
    );
  }, [page?.title, page?.title_en, brandText]);

  const requestTypes = isEn
    ? [
        { key: 'عرض سعر', label: 'Quote Request', icon: 'request_quote' },
        { key: 'معاينة', label: 'Site Inspection', icon: 'engineering' },
        { key: 'صيانة', label: 'Maintenance', icon: 'build' },
        { key: 'ضمان', label: 'Warranty Claim', icon: 'verified_user' },
      ]
    : [
        { key: 'عرض سعر', label: 'طلب عرض سعر', icon: 'request_quote' },
        { key: 'معاينة', label: 'طلب معاينة', icon: 'engineering' },
        { key: 'صيانة', label: 'طلب صيانة', icon: 'build' },
        { key: 'ضمان', label: 'طلب ضمان', icon: 'verified_user' },
      ];

  const [reqTypeKey, setReqTypeKey] = useState(params.get('type') || 'عرض سعر');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [facilityType, setFacilityType] = useState('');
  const [projectArea, setProjectArea] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [projectDetails, setProjectDetails] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [consent, setConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<{ ref: string; summary: string } | null>(null);

  const facilityOptions = isEn
    ? ['Villa / Residential', 'Commercial / Office Building', 'Restaurant / Cafe', 'Warehouse / Factory', 'Healthcare / Education']
    : ['فيلا / مبنى سكني', 'مبنى تجاري / مكاتب', 'مطعم / كافيه', 'مستودع / مصنع', 'منشأة صحية أو تعليمية'];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!consent) return;
    setError('');
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('type', reqTypeKey);
      fd.append('name', fullName);
      fd.append('phone', phone);
      fd.append('company_name', companyName);
      fd.append('email', email);
      fd.append('city', city);
      fd.append('district', district);
      fd.append('service', serviceType);
      fd.append('facility', facilityType);
      fd.append('project_area', projectArea);
      fd.append('preferred_date', preferredDate);
      fd.append('details', projectDetails);
      files.forEach((f) => fd.append('attachments', f));

      const res = await fetch('/api/requests', { method: 'POST', body: fd });
      const json = (await res.json()) as { ref_code?: string; error?: string };
      if (!res.ok || !json.ref_code) {
        setError(json.error || (isEn ? 'Failed to submit request' : 'تعذر إرسال الطلب'));
      } else {
        const msg = isEn
          ? `Hello, Service Request (${json.ref_code})\nName: ${fullName}\nPhone: ${phone}\nCity: ${city}\nService: ${serviceType}\nFacility: ${facilityType}\nDetails: ${projectDetails}`
          : `السلام عليكم، طلب ${reqTypeKey} (${json.ref_code})\nالاسم: ${fullName}\nالجوال: ${phone}\nالمدينة: ${city}\nالخدمة: ${serviceType}\nالمنشأة: ${facilityType}\nالتفاصيل: ${projectDetails}`;
        setConfirmed({ ref: json.ref_code, summary: msg });
        setFullName('');
        setPhone('');
        setCompanyName('');
        setEmail('');
        setCity('');
        setDistrict('');
        setServiceType('');
        setFacilityType('');
        setProjectArea('');
        setPreferredDate('');
        setProjectDetails('');
        setFiles([]);
      }
    } catch {
      setError(isEn ? 'Server connection error' : 'حدث خطأ في الاتصال بالخادم');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <SubpageHero
        pageId="request"
        icon="request_quote"
        fallbackBadge="بوابة الطلبات السريعة"
        fallbackBadgeEn="Quick Service Portal"
        fallbackH1="قدّم طلبك الهندسي أو الفني"
        fallbackH1En="Submit Your Engineering or Service Request"
        fallbackSubtitle="اختر نوع الطلب المناسب لمشروعك، وسيصلك رقم مرجعي فوري لمتابعة حالة التنفيذ والتواصل المباشر مع الفريق الفني."
        fallbackSubtitleEn="Choose the request type tailored to your project and receive an instant reference code to track execution live."
        fallbackImage="/uploads/seed/hero_hvac_tech.jpg"
        rightCard={
          <div className="bg-navy/75 border border-white/20 rounded-lg p-6 space-y-3">
            <div className="font-title text-title-md text-white border-b border-white/15 pb-3">
              {isEn ? 'Available Request Types' : 'أنواع الطلبات المتاحة'}
            </div>
            <div className="grid grid-cols-2 gap-3 text-body-md text-white/90">
              {requestTypes.map((rt) => (
                <button
                  key={rt.key}
                  type="button"
                  onClick={() => setReqTypeKey(rt.key)}
                  className={`p-3 rounded-lg border transition-colors cursor-pointer ${
                    isEn ? 'text-left' : 'text-right'
                  } ${reqTypeKey === rt.key ? 'bg-primary border-primary text-white' : 'bg-white/10 border-white/15 hover:bg-white/20'}`}
                >
                  {rt.label}
                </button>
              ))}
            </div>
          </div>
        }
      />

      <section className="py-10 sm:py-12 bg-surface">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
            <div className="lg:col-span-8 bg-white rounded-lg border border-border p-5 sm:p-6 lg:p-10">
              <div className="mb-8">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h2 className="font-title text-title-lg text-heading">
                    {isEn ? '1. Request Type' : '1. نوع الطلب'}
                  </h2>
                  <span className="font-label text-label-sm text-text">
                    {isEn ? 'Fields marked with * are required' : 'الحقول المميزة بـ * مطلوبة'}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {requestTypes.map((rt) => {
                    const active = reqTypeKey === rt.key;
                    return (
                      <motion.button
                        key={rt.key}
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setReqTypeKey(rt.key)}
                        className={`flex flex-col items-center justify-center gap-2 p-3.5 sm:p-4 rounded-lg border font-label text-label-sm sm:text-label-md transition-all cursor-pointer ${
                          active ? 'border-2 border-primary bg-primary/5 text-navy shadow-sm' : 'border-border bg-white text-heading hover:border-primary/50'
                        }`}
                      >
                        <span className="material-symbols-outlined text-headline-md text-primary">{rt.icon}</span>
                        <span>{rt.label}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                <div>
                  <h2 className="font-title text-title-lg text-heading mb-4 pb-2 border-b border-border">
                    {isEn ? '2. Contact Information' : '2. بيانات التواصل'}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                    <div>
                      <label className="block font-label text-label-md text-heading mb-2">
                        {isEn ? 'Full Name' : 'الاسم الكامل'} <span className="text-primary">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={isEn ? 'John Smith' : 'مثال: عبدالله محمد السبيعي'}
                        className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading font-body text-body-md focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-label-md text-heading mb-2">
                        {isEn ? 'Mobile Number' : 'رقم الجوال'} <span className="text-primary">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="05XXXXXXXX"
                        className={`w-full h-11 px-4 rounded-lg border border-border bg-white text-heading font-mono text-mono-md focus:border-primary focus:outline-none ${
                          isEn ? 'text-left' : 'text-right'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block font-label text-label-md text-heading mb-2">
                        {isEn ? 'Company / Organization' : 'اسم الشركة / الجهة'}{' '}
                        <span className="text-text font-normal">{isEn ? '(Optional)' : '(اختياري)'}</span>
                      </label>
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder={isEn ? 'Company or facility name' : 'اسم المنشأة أو المؤسسة'}
                        className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading font-body text-body-md focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-label-md text-heading mb-2">
                        {isEn ? 'Email Address' : 'البريد الإلكتروني'}{' '}
                        <span className="text-text font-normal">{isEn ? '(Optional)' : '(اختياري)'}</span>
                      </label>
                      <input
                        type="email"
                        dir="ltr"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className={`w-full h-11 px-4 rounded-lg border border-border bg-white text-heading font-mono text-mono-md focus:border-primary focus:outline-none ${
                          isEn ? 'text-left' : 'text-right'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block font-label text-label-md text-heading mb-2">
                        {isEn ? 'City' : 'المدينة'} <span className="text-primary">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder={isEn ? 'Riyadh, Jeddah, Dammam...' : 'الرياض، جدة، الدمام...'}
                        className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading font-body text-body-md focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-label-md text-heading mb-2">
                        {isEn ? 'District' : 'الحي'}{' '}
                        <span className="text-text font-normal">{isEn ? '(Optional)' : '(اختياري)'}</span>
                      </label>
                      <input
                        type="text"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        placeholder={isEn ? 'District or area name' : 'اسم الحي أو المنطقة'}
                        className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading font-body text-body-md focus:border-primary focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="font-title text-title-lg text-heading mb-4 pb-2 border-b border-border">
                    {isEn ? '3. Service & Project Details' : '3. تفاصيل الخدمة والمشروع'}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 mb-5">
                    <div>
                      <label className="block font-label text-label-md text-heading mb-2">
                        {isEn ? 'Required Service' : 'نوع الخدمة المطلوبة'} <span className="text-primary">*</span>
                      </label>
                      <select
                        required
                        value={serviceType}
                        onChange={(e) => setServiceType(e.target.value)}
                        className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading font-body text-body-md focus:border-primary focus:outline-none"
                      >
                        <option value="">{isEn ? 'Select a service' : 'اختر الخدمة'}</option>
                        {(data?.services || []).map((srv) => {
                          const label = brandText(srv.title, srv.title_en);
                          return (
                            <option key={srv.id} value={label}>
                              {label}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                    <div>
                      <label className="block font-label text-label-md text-heading mb-2">
                        {isEn ? 'Facility Type' : 'نوع المنشأة'} <span className="text-primary">*</span>
                      </label>
                      <select
                        required
                        value={facilityType}
                        onChange={(e) => setFacilityType(e.target.value)}
                        className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading font-body text-body-md focus:border-primary focus:outline-none"
                      >
                        <option value="">{isEn ? 'Select facility type' : 'اختر نوع المنشأة'}</option>
                        {facilityOptions.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-label text-label-md text-heading mb-2">
                        {isEn ? 'Approximate Area' : 'مساحة المشروع التقريبية'}{' '}
                        <span className="text-text font-normal">{isEn ? '(Optional)' : '(اختياري)'}</span>
                      </label>
                      <input
                        type="text"
                        value={projectArea}
                        onChange={(e) => setProjectArea(e.target.value)}
                        placeholder={isEn ? 'e.g. 450 sqm' : 'مثال: 450 متر مربع'}
                        className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading font-body text-body-md focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-label-md text-heading mb-2">
                        {isEn ? 'Preferred Date' : 'التاريخ المفضل للمعاينة'}{' '}
                        <span className="text-text font-normal">{isEn ? '(Optional)' : '(اختياري)'}</span>
                      </label>
                      <input
                        type="date"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading font-mono text-mono-md focus:border-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mb-5">
                    <label className="block font-label text-label-md text-heading mb-2">
                      {isEn ? 'Project Details / Issue Description' : 'تفاصيل المشروع أو المشكلة'}{' '}
                      <span className="text-primary">*</span>
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={projectDetails}
                      onChange={(e) => setProjectDetails(e.target.value)}
                      placeholder={
                        isEn
                          ? 'Describe project floors, current construction stage, or maintenance details...'
                          : 'اكتب وصفاً مختصراً للمطلوب: عدد الأدوار، مرحلة البناء الحالية، أو تفاصيل العطل...'
                      }
                      className="w-full p-4 rounded-lg border border-border bg-white text-heading font-body text-body-md focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-label text-label-md text-heading mb-2">
                      {isEn ? 'Upload Photos or Drawings' : 'رفع الصور أو المخططات'}{' '}
                      <span className="text-text font-normal">{isEn ? '(Optional)' : '(اختياري)'}</span>
                    </label>
                    <label className="flex flex-col items-center justify-center gap-2 p-6 rounded-lg border-2 border-dashed border-border bg-surface hover:border-primary cursor-pointer transition-colors text-center">
                      <span className="material-symbols-outlined text-headline-md text-primary">cloud_upload</span>
                      <span className="font-label text-label-md text-heading">
                        {isEn ? 'Click to upload files from your device' : 'اضغط لاختيار الملفات من جهازك'}
                      </span>
                      <span className="font-body text-label-sm text-text">
                        {files.length > 0
                          ? isEn
                            ? `${files.length} file(s) selected: ${files.map((f) => f.name).join(', ')}`
                            : `تم اختيار ${files.length} ملف: ${files.map((f) => f.name).join('، ')}`
                          : isEn
                          ? 'Supports engineering drawings and site photos (PDF, PNG, JPG)'
                          : 'يدعم المخططات الهندسية وصور الموقع'}
                      </span>
                      <input
                        type="file"
                        multiple
                        accept=".pdf,.png,.jpg,.jpeg,.webp"
                        onChange={(e) => setFiles(Array.from(e.target.files || []))}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                <div className="pt-4 border-t border-border space-y-5">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="rounded border-border text-primary focus:ring-primary shrink-0"
                    />
                    <span className="font-body text-body-md text-text">
                      {brandText(
                        'أوافق على مشاركة هذه البيانات مع فريق {{siteName}} لغرض دراسة الطلب والتواصل الفني، وفق سياسة الخصوصية المعتمدة.',
                        'I agree to share these details with the {{siteNameEn}} team for technical evaluation and contact.'
                      )}
                    </span>
                  </label>

                  {error && <p className="text-label-sm text-red-600">{error}</p>}

                  <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 h-12 px-6 sm:px-8 rounded-full bg-primary text-white font-label text-label-md sm:text-label-lg hover:bg-primary-hover transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      <span>
                        {submitting
                          ? isEn
                            ? 'Submitting...'
                            : 'جاري إرسال الطلب...'
                          : isEn
                          ? 'Submit & Get Reference Code'
                          : 'إرسال الطلب والحصول على رقم مرجعي'}
                      </span>
                      <span className="material-symbols-outlined text-title-md">send</span>
                    </button>
                    <a
                      href={waLink()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full border border-border bg-white text-navy font-label text-label-md hover:bg-surface transition-colors"
                    >
                      <WhatsAppSvg className="w-4 h-4 text-[#25D366]" />
                      <span>{isEn ? 'Direct WhatsApp' : 'تواصل مباشر عبر واتساب'}</span>
                    </a>
                  </div>
                </div>
              </form>

              <AnimatePresence>
                {confirmed && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-8 p-6 lg:p-8 rounded-lg bg-surface border-2 border-primary"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-headline-md">check_circle</span>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-title text-title-lg text-navy mb-2">
                          {isEn ? 'Request Received Successfully' : 'تم استلام طلبك بنجاح'}
                        </h3>
                        <p className="font-body text-body-md text-text mb-4">
                          {isEn
                            ? 'Keep your reference number below to track status anytime:'
                            : 'احتفظ بالرقم المرجعي التالي لمتابعة حالة طلبك في أي وقت عبر صفحة التتبع:'}
                        </p>
                        <div className="inline-flex items-center gap-3 px-5 py-3 rounded-lg bg-white border border-border mb-5">
                          <span className="font-label text-label-sm text-text">
                            {isEn ? 'Reference No:' : 'الرقم المرجعي:'}
                          </span>
                          <span className="font-mono text-title-lg text-primary font-bold" dir="ltr">
                            {confirmed.ref}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-3">
                          <a
                            href={waLink(confirmed.summary)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#25D366] text-white font-label text-label-md hover:bg-[#1EBE5D]"
                          >
                            <WhatsAppSvg className="w-4 h-4" />
                            <span>{isEn ? 'Send Summary on WhatsApp' : 'إرسال ملخص الطلب عبر واتساب'}</span>
                          </a>
                          <Link
                            to={`/track?ref=${encodeURIComponent(confirmed.ref)}`}
                            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white border border-border text-navy font-label text-label-md hover:bg-surface"
                          >
                            <span>{isEn ? 'Track Request' : 'الانتقال إلى تتبع الطلب'}</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <div className="bg-navy text-white rounded-lg p-6 sm:p-7">
                <h3 className="font-title text-title-lg text-white mb-4">
                  {isEn ? 'What Happens Next?' : 'ماذا يحدث بعد إرسال الطلب؟'}
                </h3>
                <ol className="space-y-4 font-body text-body-md text-white/85">
                  {(isEn
                    ? [
                        'Instant registration and reference number generation.',
                        'Technical review of drawings and inspection scheduling.',
                        'Detailed quote delivery and execution upon approval.',
                      ]
                    : [
                        'استلام الطلب وإصدار رقم مرجعي فوري للمتابعة.',
                        'مراجعة المخططات وتحديد موعد المعاينة أو التسعير.',
                        'إرسال عرض السعر التفصيلي والبدء في التنفيذ عند الاعتماد.',
                      ]
                  ).map((step, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="w-7 h-7 rounded-full bg-primary text-white font-mono text-label-sm flex items-center justify-center shrink-0">
                        0{i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="bg-white rounded-lg border border-border p-6 sm:p-7">
                <h3 className="font-title text-title-lg text-heading mb-2">
                  {isEn ? 'Already Have a Reference Number?' : 'لديك رقم مرجعي مسبقاً؟'}
                </h3>
                <p className="font-body text-body-md text-text mb-4">
                  {isEn
                    ? 'Track your request status anytime through our tracking portal.'
                    : 'تابع حالة طلبك مباشرة في أي وقت من خلال بوابة التتبع.'}
                </p>
                <Link
                  to="/track"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-surface border border-border text-navy font-label text-label-md hover:border-primary"
                >
                  <span>{isEn ? 'Track Request Status' : 'تتبع حالة الطلب'}</span>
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
