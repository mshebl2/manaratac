import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { SubpageHero } from '../components/SubpageHero';
import { WhatsAppSvg } from '../components/SocialIcons';
import { InteractiveCard, RevealOnScroll, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';

export function ElectricalPage() {
  const { data, lang, brandText, getPage, waLink } = useSite();
  const page = getPage('electrical');
  const isEn = lang === 'en';
  const electricalServices = (data?.services || []).filter((s) => s.category === 'electrical');
  const electricalSpecs = (data?.specs || []).filter((s) => s.group_name === 'electrical');

  useEffect(() => {
    document.title = brandText(page?.title || 'أعمال الكهرباء | {{siteName}}', page?.title_en || 'Electrical Works | {{siteNameEn}}');
  }, [page?.title, page?.title_en, brandText]);

  const fallbackImages = [
    '/uploads/seed/elec_cabling.jpg',
    '/uploads/seed/elec_hvac_power.jpg',
    '/uploads/seed/service_electrical.jpg',
    '/uploads/seed/elec_testing.jpg',
  ];

  return (
    <div>
      <SubpageHero
        pageId="electrical"
        icon="bolt"
        fallbackBadge="قسم الأعمال الكهربائية"
        fallbackBadgeEn="Electrical Engineering Division"
        fallbackH1="أعمال الكهرباء والتأسيس والتمديدات"
        fallbackH1En="Electrical Systems, Cabling & Panels"
        fallbackSubtitle="تأسيس وتنفيذ الشبكات الكهربائية للمباني السكنية والتجارية والصناعية، وتجهيز لوحات التوزيع وأنظمة الحماية وتغذية التكييف وفق أعلى معايير السلامة."
        fallbackSubtitleEn="Complete electrical network installation for residential, commercial, and industrial buildings, including distribution panels, protection systems, and HVAC power feeds."
        fallbackImage="/uploads/seed/service_electrical.jpg"
        actions={
          <>
            <Link
              to="/request"
              className="px-6 py-3 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover transition-colors"
            >
              {isEn ? 'Request Inspection or Quote' : 'اطلب معاينة أو عرض سعر'}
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
          <div className="bg-navy/75 border border-white/20 rounded-lg p-6 space-y-3.5">
            <div className="font-title text-title-md text-white border-b border-white/15 pb-3">
              {isEn ? 'Electrical Scope' : 'نطاق الأعمال الكهربائية'}
            </div>
            {(isEn
              ? ['Rough-in & Cabling', 'Distribution Panels & Breakers', 'HVAC & Chiller Power Feeds', 'Testing & Maintenance']
              : ['التأسيس والتمديدات الكهربائية', 'لوحات التوزيع والقواطع', 'تغذية وحدات التكييف والتبريد', 'الفحص والاختبار والصيانة']
            ).map((item, i) => (
              <div key={item} className="flex items-center justify-between text-body-md text-white/90 py-1 border-b border-white/10 last:border-b-0">
                <span>{item}</span>
                <span className="font-mono text-accent">0{i + 1}</span>
              </div>
            ))}
          </div>
        }
      />

      <section className="py-12 sm:py-16 bg-pattern-engineering">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <RevealOnScroll className="max-w-2xl mb-10">
            <span className="font-label text-label-md text-primary block mb-2">
              {isEn ? 'Electrical Division Services' : 'خدمات القسم الكهربائي'}
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-heading">
              {isEn ? 'Turnkey Electrical Infrastructure & Power Loads' : 'تنفيذ متكامل للبنية الكهربائية والأحمال'}
            </h2>
          </RevealOnScroll>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {electricalServices.map((srv, idx) => {
              const feats = isEn && srv.features_en?.length ? srv.features_en : srv.features;
              const imgSrc = srv.image_url || fallbackImages[idx % fallbackImages.length];
              return (
                <StaggerItem key={srv.id}>
                  <InteractiveCard className="bg-white rounded-lg overflow-hidden border border-border flex flex-col h-full group">
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface border-b border-border">
                      <img
                        src={imgSrc}
                        alt={brandText(srv.title, srv.title_en)}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                      <span
                        className={`absolute top-3 z-10 px-3 py-1 rounded-full bg-navy/85 backdrop-blur-sm text-white font-label font-semibold text-label-sm ${
                          isEn ? 'left-3' : 'right-3'
                        }`}
                      >
                        {brandText(srv.short_label, srv.short_label_en)}
                      </span>
                    </div>
                    <div className="p-5 sm:p-7 flex flex-col flex-1">
                      <h3 className="font-headline text-headline-md text-heading mb-3">
                        {brandText(srv.title, srv.title_en)}
                      </h3>
                      <p className="font-body text-body-md text-text mb-4 flex-1">
                        {brandText(srv.description, srv.description_en)}
                      </p>
                      {feats && feats.length > 0 && (
                        <ul className="space-y-2 text-body-md text-heading pt-3 border-t border-border/70">
                          {feats.map((f, fIdx) => (
                            <li key={fIdx} className="flex items-start gap-2">
                              <span className="material-symbols-outlined text-primary text-title-md shrink-0 mt-0.5">check_circle</span>
                              <span>{brandText(f, f)}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </InteractiveCard>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <RevealOnScroll className="max-w-2xl mb-10">
            <span className="font-label text-label-md text-primary block mb-2">
              {isEn ? 'Quality & Safety Standards' : 'معايير الجودة والسلامة'}
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-heading">
              {isEn ? 'Approved Electrical Engineering Specifications' : 'المواصفات الفنية المعتمدة في أعمال الكهرباء'}
            </h2>
          </RevealOnScroll>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {electricalSpecs.map((sp, i) => (
              <StaggerItem key={sp.id}>
                <InteractiveCard className="bg-surface p-5 rounded-lg border border-border flex items-start gap-3.5">
                  <span className="w-8 h-8 rounded-full bg-primary text-white font-mono text-label-sm flex items-center justify-center shrink-0">
                    {String(i + 1).padStart(2, '0')}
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
