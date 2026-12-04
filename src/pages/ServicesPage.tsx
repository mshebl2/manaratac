import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { SubpageHero } from '../components/SubpageHero';
import { InteractiveCard, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';

export function ServicesPage() {
  const { data, lang, brandText, getPage } = useSite();
  const page = getPage('services');
  const isEn = lang === 'en';
  const hvacServices = (data?.services || []).filter((s) => s.category === 'hvac');

  useEffect(() => {
    document.title = brandText(page?.title || 'خدماتنا | {{siteFullName}}', page?.title_en || 'Services | {{siteFullNameEn}}');
  }, [page?.title, page?.title_en, brandText]);

  return (
    <div>
      <SubpageHero
        pageId="services"
        icon="hvac"
        fallbackBadge="الخدمات الهندسية المتكاملة"
        fallbackBadgeEn="Integrated Engineering Services"
        fallbackH1="خدماتنا المتخصصة"
        fallbackH1En="Our Specialized Services"
        fallbackSubtitle="ننفذ مشاريع التكييف المركزي وغرف التبريد والتهوية والدكت، ونقدم خدمات الصيانة والتشغيل للمشاريع السكنية والتجارية والصناعية."
        fallbackSubtitleEn="We execute central AC, cold storage rooms, ductwork, ventilation, and preventive maintenance for residential, commercial, and industrial projects."
        fallbackImage="/uploads/seed/service_central_ac.jpg"
        rightCard={
          <div className="bg-navy/75 border border-white/20 rounded-lg p-6 space-y-3.5">
            <div className="font-title text-title-md text-white border-b border-white/15 pb-3">
              {isEn ? 'Approved Scope of Work' : 'نطاق التنفيذ المعتمد'}
            </div>
            {hvacServices.slice(0, 4).map((s, idx) => (
              <div
                key={s.id}
                className="flex items-center justify-between text-body-md text-white/90 py-1 border-b border-white/10 last:border-b-0"
              >
                <span>{brandText(s.title, s.title_en)}</span>
                <span className="font-mono text-accent">0{idx + 1}</span>
              </div>
            ))}
          </div>
        }
      />

      <section className="py-12 sm:py-16 bg-surface">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {hvacServices.map((srv, idx) => {
              const title = brandText(srv.title, srv.title_en);
              const desc = brandText(srv.description, srv.description_en);
              const sl = brandText(srv.short_label, srv.short_label_en);
              const feats = isEn && srv.features_en?.length ? srv.features_en : srv.features;
              return (
                <StaggerItem key={srv.id}>
                  <InteractiveCard className="bg-white rounded-lg overflow-hidden border border-border flex flex-col h-full group">
                    <div className="aspect-[16/9] overflow-hidden bg-surface">
                      <img
                        src={srv.image_url}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5 sm:p-7 flex-1 flex flex-col">
                      <span className="font-mono text-label-sm text-primary mb-1">{sl}</span>
                      <h2 className="font-headline text-headline-md text-heading mb-3">{title}</h2>
                      <p className="font-body text-body-md text-text mb-4">{desc}</p>
                      {feats && feats.length > 0 && (
                        <ul className="space-y-2 mb-6 text-body-md text-heading flex-1">
                          {feats.map((feat, fIdx) => (
                            <li key={fIdx} className="flex items-center gap-2">
                              <span className="material-symbols-outlined text-primary text-title-md shrink-0">check_circle</span>
                              <span>{brandText(feat, feat)}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      <Link
                        to={`/service-detail?slug=${encodeURIComponent(srv.slug)}`}
                        className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-label text-label-md transition-colors ${
                          idx % 2 === 0 ? 'bg-primary text-white hover:bg-primary-hover' : 'bg-navy text-white hover:bg-primary'
                        }`}
                      >
                        <span>{isEn ? 'Specifications & Details' : 'التفاصيل والمواصفات'}</span>
                        <span className="material-symbols-outlined text-title-md">{isEn ? 'arrow_forward' : 'arrow_back'}</span>
                      </Link>
                    </div>
                  </InteractiveCard>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>
    </div>
  );
}
