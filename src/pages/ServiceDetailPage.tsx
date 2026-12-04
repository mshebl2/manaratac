import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { SubpageHero } from '../components/SubpageHero';
import { WhatsAppSvg } from '../components/SocialIcons';
import { InteractiveCard, RevealOnScroll, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';

export function ServiceDetailPage() {
  const { data, lang, brandText, getPage, waLink } = useSite();
  const [params] = useSearchParams();
  const slug = params.get('slug');
  const page = getPage('service-detail');
  const isEn = lang === 'en';

  const selectedService = data?.services.find((s) => s.slug === slug);
  const ductSpecs = (data?.specs || []).filter((s) => s.group_name === 'duct');

  useEffect(() => {
    const title = selectedService
      ? `${brandText(selectedService.title, selectedService.title_en)} | ${brandText('{{siteName}}', '{{siteNameEn}}')}`
      : brandText(page?.title || 'تفاصيل الخدمة والمواصفات الفنية | {{siteName}}', page?.title_en || 'Service Details | {{siteNameEn}}');
    document.title = title;
  }, [selectedService, page?.title, page?.title_en, brandText]);

  const feats = selectedService
    ? isEn && selectedService.features_en?.length
      ? selectedService.features_en
      : selectedService.features
    : [];

  return (
    <div>
      <SubpageHero
        pageId="service-detail"
        icon="air"
        fallbackBadge="تفاصيل الخدمة والمواصفات الفنية"
        fallbackBadgeEn="Service Details & Technical Specs"
        fallbackH1={selectedService ? selectedService.title : 'أعمال التهوية ومجاري الهواء (الدكت)'}
        fallbackH1En={selectedService ? selectedService.title_en || selectedService.title : 'Ventilation & Air Ductwork Systems'}
        fallbackSubtitle={
          selectedService
            ? selectedService.description
            : 'تصنيع وتركيب مجاري الهواء وتنفيذ أنظمة التهوية والشفط وتجديد الهواء بعناية في توزيع المخارج وإحكام الوصلات وجودة العزل.'
        }
        fallbackSubtitleEn={
          selectedService
            ? selectedService.description_en || selectedService.description
            : 'Fabrication and installation of air ducts, exhaust hoods, and fresh air systems with precision air balancing and full thermal insulation.'
        }
        fallbackImage={selectedService?.image_url || '/uploads/seed/service_ductwork.jpg'}
        actions={
          <>
            <Link
              to="/request"
              className="px-6 py-3 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover transition-colors"
            >
              {isEn ? 'Request Quote for This Service' : 'اطلب عرض سعر لهذه الخدمة'}
            </Link>
            <a
              href={waLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-navy font-label text-label-md hover:bg-surface transition-colors"
            >
              <WhatsAppSvg className="w-4 h-4 text-[#25D366]" />
              <span>{isEn ? 'WhatsApp Chat' : 'تواصل عبر واتساب'}</span>
            </a>
          </>
        }
        rightCard={
          <div className="bg-navy/75 border border-white/20 rounded-lg p-6 space-y-3">
            <div className="font-title text-title-md text-white border-b border-white/15 pb-3">
              {isEn ? 'Technical Specifications Summary' : 'ملخص المواصفات الهندسية'}
            </div>
            {feats && feats.length > 0 ? (
              feats.map((f, i) => (
                <div key={i} className="flex items-center gap-3 text-body-md text-white/90">
                  <span className="material-symbols-outlined text-accent text-title-md shrink-0">check_circle</span>
                  <span>{brandText(f, f)}</span>
                </div>
              ))
            ) : (
              <>
                <div className="flex items-center gap-3 text-body-md text-white/90">
                  <span className="material-symbols-outlined text-accent text-title-md">check_circle</span>
                  <span>{isEn ? `${ductSpecs.length} certified QA checkpoints` : `${ductSpecs.length} بنود فحص وتنفيذ معتمدة`}</span>
                </div>
                <div className="flex items-center gap-3 text-body-md text-white/90">
                  <span className="material-symbols-outlined text-accent text-title-md">check_circle</span>
                  <span>{isEn ? 'Full internal & external thermal insulation' : 'عزل حراري داخلي وخارجي كامل'}</span>
                </div>
                <div className="flex items-center gap-3 text-body-md text-white/90">
                  <span className="material-symbols-outlined text-accent text-title-md">check_circle</span>
                  <span>{isEn ? 'Pre-commissioning system testing' : 'اختبار الأنظمة قبل التشغيل النهائي'}</span>
                </div>
              </>
            )}
          </div>
        }
      />

      <section className="py-12 sm:py-16 bg-surface">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <RevealOnScroll className="max-w-2xl mb-10">
            <span className="font-label text-label-md text-primary block mb-2">
              {isEn ? 'Technical Specifications' : 'المواصفات الفنية'}
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-heading">
              {isEn ? 'Engineering Standards for Ductwork & Ventilation' : 'المواصفات الهندسية لأعمال الدكت والتهوية'}
            </h2>
          </RevealOnScroll>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ductSpecs.map((sp, idx) => (
              <StaggerItem key={sp.id}>
                <InteractiveCard className="bg-white p-5 rounded-lg border border-border flex items-start gap-3.5">
                  <span className="w-8 h-8 rounded-full bg-primary text-white font-mono text-label-sm flex items-center justify-center shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-title text-title-md text-heading">{brandText(sp.text, sp.text_en)}</span>
                </InteractiveCard>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>
    </div>
  );
}
