import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { SubpageHero } from '../components/SubpageHero';
import { InteractiveCard, RevealOnScroll, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';

export function WarrantyPage() {
  const { data, lang, brandText, getPage } = useSite();
  const page = getPage('warranty');
  const s = data?.settings;
  const isEn = lang === 'en';

  useEffect(() => {
    document.title = brandText(
      page?.title || 'الضمان وخدمات ما بعد البيع | {{siteName}}',
      page?.title_en || 'Warranty & After-Sales | {{siteNameEn}}'
    );
  }, [page?.title, page?.title_en, brandText]);

  const exec = isEn ? s?.warranty_exec_en || 'One full year from handover date' : s?.warranty_exec || 'سنة كاملة من تاريخ الاستلام';
  const visits = isEn ? s?.warranty_visits_en || 'Two complimentary maintenance visits in year one' : s?.warranty_visits || 'زيارتان مجانيتان خلال السنة الأولى';
  const devices = isEn ? s?.warranty_devices_en || 'Subject to authorized dealer terms' : s?.warranty_devices || 'حسب شروط الوكيل المعتمد';
  const excl = isEn
    ? s?.warranty_excl_en ||
      'Warranty excludes faults caused by misuse, failure to follow operating guidelines, or unauthorized third-party repairs or modifications.'
    : s?.warranty_excl ||
      'لا يشمل الضمان الأعطال الناتجة عن سوء الاستخدام، أو عدم الالتزام بتشغيل الأنظمة وفق الإرشادات، أو تدخل أي جهة أخرى غير معتمدة في التعديل أو الإصلاح.';

  return (
    <div>
      <SubpageHero
        pageId="warranty"
        icon="verified_user"
        fallbackBadge="سياسة الضمان وخدمات ما بعد البيع"
        fallbackBadgeEn="Warranty & After-Sales Policy"
        fallbackH1="تنفيذٌ موثوق، ودعمٌ بعد التسليم"
        fallbackH1En="Reliable Execution & Post-Handover Support"
        fallbackSubtitle="نوضح لك نطاق الضمان والصيانة ونتابع معك عند التسليم وما بعده وفق البنود المعتمدة."
        fallbackSubtitleEn="Clear warranty terms and scheduled preventive maintenance visits following project handover."
        fallbackImage="/uploads/seed/saudi_home_interior.jpg"
        rightCard={
          <div className="bg-navy/75 border border-white/20 rounded-lg p-6 space-y-3">
            <div className="font-title text-title-md text-white border-b border-white/15 pb-3">
              {isEn ? 'Approved Coverage Summary' : 'ملخص التغطية المعتمدة'}
            </div>
            <div className="flex items-center justify-between text-body-md text-white/90 py-1 border-b border-white/10 gap-2">
              <span>{isEn ? 'Workmanship Warranty' : 'ضمان التنفيذ'}</span>
              <span className="font-label text-accent font-semibold text-end">{exec}</span>
            </div>
            <div className="flex items-center justify-between text-body-md text-white/90 py-1 border-b border-white/10 gap-2">
              <span>{isEn ? 'Free Maintenance' : 'زيارات الصيانة المجانية'}</span>
              <span className="font-label text-accent font-semibold text-end">{visits}</span>
            </div>
            <div className="flex items-center justify-between text-body-md text-white/90 pt-1 gap-2">
              <span>{isEn ? 'Equipment Warranty' : 'ضمان الأجهزة'}</span>
              <span className="font-label text-accent font-semibold text-end">{devices}</span>
            </div>
          </div>
        }
      />

      <section className="py-12 sm:py-16 bg-surface">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <StaggerItem>
              <InteractiveCard className="bg-white rounded-lg p-6 sm:p-7 border border-border h-full">
                <span className="font-mono text-headline-md text-primary block mb-2">01</span>
                <h2 className="font-title text-title-lg text-heading mb-2">
                  {isEn ? 'Workmanship Warranty' : 'ضمان تنفيذ الأعمال'}
                </h2>
                <p className="font-label text-label-md text-primary mb-2">{exec}</p>
                <p className="font-body text-body-md text-text">
                  {isEn
                    ? 'Execution warranty covering HVAC, ductwork, and ventilation workmanship from handover.'
                    : 'ضمان على أعمال التنفيذ للتكييف والدكت والتهوية من تاريخ الاستلام.'}
                </p>
              </InteractiveCard>
            </StaggerItem>
            <StaggerItem>
              <InteractiveCard className="bg-white rounded-lg p-6 sm:p-7 border border-border h-full">
                <span className="font-mono text-headline-md text-primary block mb-2">02</span>
                <h2 className="font-title text-title-lg text-heading mb-2">
                  {isEn ? 'Complimentary Maintenance' : 'الصيانة المجانية'}
                </h2>
                <p className="font-label text-label-md text-primary mb-2">{visits}</p>
                <p className="font-body text-body-md text-text">
                  {isEn
                    ? 'Scheduled inspection and preventive maintenance visits during the first year per warranty terms.'
                    : 'زيارات مجانية للصيانة والفحص الدوري خلال السنة الأولى من تاريخ الاستلام وفق شروط الضمان.'}
                </p>
              </InteractiveCard>
            </StaggerItem>
            <StaggerItem>
              <InteractiveCard className="bg-white rounded-lg p-6 sm:p-7 border border-border h-full">
                <span className="font-mono text-headline-md text-primary block mb-2">03</span>
                <h2 className="font-title text-title-lg text-heading mb-2">
                  {isEn ? 'Equipment & Parts' : 'ضمان الأجهزة'}
                </h2>
                <p className="font-label text-label-md text-primary mb-2">{devices}</p>
                <p className="font-body text-body-md text-text">
                  {isEn
                    ? 'Equipment and spare parts warranty applies according to the authorized brand dealer with ongoing support.'
                    : 'تسري مدة وشروط ضمان الأجهزة وقطع الغيار وفق الوكيل المعتمد مع المتابعة الفنية بعد التسليم.'}
                </p>
              </InteractiveCard>
            </StaggerItem>
          </StaggerGrid>

          <RevealOnScroll className="bg-white rounded-lg p-6 sm:p-7 border border-border mb-10">
            <h3 className="font-title text-title-lg text-heading mb-2">
              {isEn ? 'Warranty Exclusions' : 'الحالات المستثناة من الضمان'}
            </h3>
            <p className="font-body text-body-md text-text">{brandText(excl, excl)}</p>
          </RevealOnScroll>

          <div className="text-center">
            <Link
              to="/request?type=ضمان"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-primary text-white font-label text-label-lg hover:bg-primary-hover transition-colors"
            >
              <span>{isEn ? 'Submit Maintenance or Warranty Request' : 'تقديم طلب صيانة أو متابعة ضمان'}</span>
              <span className="material-symbols-outlined text-title-md">{isEn ? 'arrow_forward' : 'arrow_back'}</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
