import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { SubpageHero } from '../components/SubpageHero';
import { InteractiveCard, RevealOnScroll } from '../components/MotionPrimitives';

export function AboutPage() {
  const { lang, brandText, getPage } = useSite();
  const page = getPage('about');
  const isEn = lang === 'en';

  useEffect(() => {
    document.title = brandText(page?.title || 'من نحن | {{siteFullName}}', page?.title_en || 'About Us | {{siteFullNameEn}}');
  }, [page?.title, page?.title_en, brandText]);

  return (
    <div>
      <SubpageHero
        pageId="about"
        icon="apartment"
        fallbackBadge="{{siteFullName}}"
        fallbackBadgeEn="{{siteFullNameEn}}"
        fallbackH1="عن {{siteName}}"
        fallbackH1En="About {{siteNameEn}}"
        fallbackSubtitle="نجمع بين الهندسة المتقنة والالتزام بجودة التنفيذ لنقدم حلول تكييف وتبريد وتهوية تدوم وتمنحك {{slogan}}."
        fallbackSubtitleEn="We combine precision engineering with reliable execution to deliver HVAC, refrigeration, and electrical systems built to last."
        fallbackImage="/uploads/seed/team_hvac_crew.jpg"
        rightCard={
          <div className="bg-navy/75 border border-white/20 rounded-lg p-6 space-y-4">
            <div className="font-title text-title-md text-white border-b border-white/15 pb-3">
              {isEn ? 'Our Engineering Pillars' : 'مرتكزات عملنا الهندسي'}
            </div>
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-lg bg-primary text-white flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-md">architecture</span>
              </span>
              <span className="font-body text-body-md text-white/90">
                {isEn ? 'Execution per approved CAD drawings' : 'تأسيس وتنفيذ وفق المخططات المعتمدة'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-lg bg-primary text-white flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-md">verified_user</span>
              </span>
              <span className="font-body text-body-md text-white/90">
                {isEn ? '1-year warranty & 2 complimentary visits' : 'ضمان سنة على التنفيذ وزيارتان مجانيتان'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-lg bg-primary text-white flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-md">support_agent</span>
              </span>
              <span className="font-body text-body-md text-white/90">
                {isEn ? 'Continuous post-handover technical follow-up' : 'متابعة فنية مستمرة بعد التسليم'}
              </span>
            </div>
          </div>
        }
      />

      <section className="py-12 sm:py-16 lg:py-20 bg-white">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <RevealOnScroll className="lg:col-span-6 grid grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-3 sm:space-y-4">
                <div className="rounded-lg overflow-hidden aspect-[4/3] border border-border group">
                  <img src="/uploads/seed/service_central_ac.jpg" alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="rounded-lg overflow-hidden aspect-[4/3] border border-border group">
                  <img src="/uploads/seed/service_maintenance.jpg" alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
              </div>
              <div className="space-y-3 sm:space-y-4 pt-4 sm:pt-6">
                <div className="rounded-lg overflow-hidden aspect-[4/5] border border-border group">
                  <img src="/uploads/seed/tech_vertical_outdoor.jpg" alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="rounded-lg overflow-hidden aspect-[16/9] border border-border group">
                  <img src="/uploads/seed/service_ductwork.jpg" alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={0.1} className="lg:col-span-6">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-heading mb-5">
                {isEn
                  ? 'Turnkey Engineering from Concept & Rough-In to Operation'
                  : 'حلول هندسية من الفكرة والتأسيس وحتى التشغيل والصيانة'}
              </h2>
              <p className="font-body text-body-md text-text mb-4">
                {brandText(
                  'في {{siteFullName}}، نؤمن أن راحة المكان تبدأ من دقة التأسيس وجودة التركيب. لذلك نحرص على دراسة احتياجات كل مشروع بعناية، واختيار الأنظمة المناسبة للمساحة وطبيعة التشغيل.',
                  'At {{siteFullNameEn}}, we believe indoor comfort begins with disciplined engineering and installation quality. We carefully evaluate every project to match equipment capacity and air distribution to space requirements.'
                )}
              </p>
              <p className="font-body text-body-md text-text mb-6">
                {isEn
                  ? 'Our scope spans central and concealed ducted air conditioning, galvanized ductwork, walk-in cold storage rooms, electrical distribution systems, exhaust ventilation, and preventive maintenance backed by warranty.'
                  : 'يمتد نطاق عملنا من تأسيس وتمديد مجاري الهواء (الدكت) والتكييف المركزي والمخفي، إلى تصميم وتنفيذ غرف التبريد والتجميد، وأعمال الكهرباء، وتوريد وتركيب أنظمة التهوية والشفط، مع تقديم خدمات الصيانة الوقائية والضمان بعد التسليم.'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <InteractiveCard className="p-4 rounded-lg bg-surface border border-border">
                  <div className="font-title text-title-md text-navy mb-1">
                    {isEn ? 'Specialized Field Team' : 'فريق فني متخصص'}
                  </div>
                  <p className="font-body text-body-md text-text">
                    {isEn ? 'Trained technicians in installation, testing & balancing.' : 'كفاءات ميدانية مدربة على التركيب والفحص والتشغيل.'}
                  </p>
                </InteractiveCard>
                <InteractiveCard className="p-4 rounded-lg bg-surface border border-border">
                  <div className="font-title text-title-md text-navy mb-1">
                    {isEn ? 'Full Transparency' : 'شفافية ووضوح'}
                  </div>
                  <p className="font-body text-body-md text-text">
                    {isEn ? 'Clear specs, scope, and warranty terms before execution.' : 'توضيح المواصفات ونطاق العمل والضمان قبل التنفيذ.'}
                  </p>
                </InteractiveCard>
              </div>
              <Link
                to="/request"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover transition-colors"
              >
                <span>{isEn ? 'Request a Quote for Your Project' : 'اطلب عرض سعر لمشروعك'}</span>
                <span className="material-symbols-outlined text-title-md">{isEn ? 'arrow_forward' : 'arrow_back'}</span>
              </Link>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-surface">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <RevealOnScroll className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-heading mb-3">
              {isEn ? 'Our Values in Every Project' : 'قيمنا في كل مشروع'}
            </h2>
            <p className="font-body text-body-md text-text text-balance">
              {isEn
                ? 'Committed to top craftsmanship, schedule discipline, and dependable after-sales support.'
                : 'نلتزم بأعلى معايير الجودة والانضباط في المواعيد وخدمة ما بعد البيع.'}
            </p>
          </RevealOnScroll>
          <RevealOnScroll className="rounded-lg overflow-hidden border border-border aspect-[16/9] sm:aspect-[21/9]">
            <img
              src="/uploads/seed/team_hvac_crew.jpg"
              alt={brandText('فريق عمل {{siteName}} الهندسي', '{{siteNameEn}} Engineering')}
              className="w-full h-full object-cover object-center"
            />
          </RevealOnScroll>
        </div>
      </section>
    </div>
  );
}
