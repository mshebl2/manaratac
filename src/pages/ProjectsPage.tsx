import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useSite } from '../context/SiteContext';
import { SubpageHero } from '../components/SubpageHero';
import { InteractiveCard } from '../components/MotionPrimitives';

export function ProjectsPage() {
  const { data, lang, brandText, getPage } = useSite();
  const page = getPage('projects');
  const isEn = lang === 'en';
  const [cat, setCat] = useState('all');

  useEffect(() => {
    document.title = brandText(
      page?.title || 'مشاريعنا ونماذج الأعمال | {{siteName}}',
      page?.title_en || 'Projects & Portfolio | {{siteNameEn}}'
    );
  }, [page?.title, page?.title_en, brandText]);

  const categories = isEn
    ? [
        { key: 'all', label: 'All' },
        { key: 'central', label: 'Central HVAC' },
        { key: 'cold', label: 'Cold Rooms & Freezers' },
        { key: 'duct', label: 'Ventilation & Ducts' },
        { key: 'electrical', label: 'Electrical Works' },
        { key: 'maint', label: 'Maintenance' },
      ]
    : [
        { key: 'all', label: 'الكل' },
        { key: 'central', label: 'التكييف المركزي' },
        { key: 'cold', label: 'غرف التبريد والتجميد' },
        { key: 'duct', label: 'التهوية والدكت' },
        { key: 'electrical', label: 'أعمال الكهرباء' },
        { key: 'maint', label: 'الصيانة والتشغيل' },
      ];

  const projects = (data?.projects || []).filter((p) => cat === 'all' || p.category === cat);

  return (
    <div>
      <SubpageHero
        pageId="projects"
        icon="apartment"
        fallbackBadge="معرض الأعمال والنماذج"
        fallbackBadgeEn="Portfolio & Reference Models"
        fallbackH1="مشاريعنا ونماذج من الأعمال"
        fallbackH1En="Our Projects & Reference Models"
        fallbackSubtitle="نماذج توضيحية ومرجعية لأعمال التكييف المركزي وغرف التبريد ومجاري الهواء والكهرباء، مع تمييز الصور التوضيحية عن المشاريع الميدانية."
        fallbackSubtitleEn="Reference models and field installations for central AC, cold rooms, ductwork, and electrical distribution systems."
        fallbackImage="/uploads/seed/sectors_collage.jpg"
        rightCard={
          <div className="bg-navy/75 border border-white/20 rounded-lg p-6 space-y-3">
            <div className="font-title text-title-md text-white border-b border-white/15 pb-3">
              {isEn ? 'Sectors Served' : 'القطاعات المخدومة'}
            </div>
            <div className="grid grid-cols-2 gap-3 text-body-md text-white/90">
              {(isEn
                ? ['Villas & Residential', 'Commercial Buildings', 'Restaurants & Cafes', 'Warehouses & Plants']
                : ['الفلل والسكني', 'المباني التجارية', 'المطاعم والكافيهات', 'المستودعات والمصانع']
              ).map((s) => (
                <div key={s} className="p-3 rounded-lg bg-white/10 border border-white/15">
                  {s}
                </div>
              ))}
            </div>
          </div>
        }
      />

      <section className="py-10 sm:py-12 bg-surface">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 mb-8">
            {categories.map((c) => {
              const active = cat === c.key;
              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setCat(c.key)}
                  className={`relative px-4 sm:px-5 py-2 sm:py-2.5 rounded-full font-label text-label-sm sm:text-label-md transition-colors cursor-pointer ${
                    active ? 'bg-primary text-white shadow-sm' : 'bg-white border border-border text-heading hover:border-primary'
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>

          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {projects.map((pr) => {
                const title = brandText(pr.title, pr.title_en);
                const label = brandText(pr.label, pr.label_en);
                const desc = brandText(pr.description, pr.description_en);
                return (
                  <motion.div
                    key={pr.id}
                    layout
                    initial={{ opacity: 0, scale: 0.94, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <InteractiveCard className="bg-white rounded-lg overflow-hidden border border-border flex flex-col h-full group">
                      <div className="aspect-[16/10] overflow-hidden bg-surface">
                        <img
                          src={pr.image_url}
                          alt={title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="p-5 sm:p-6 flex-1 flex flex-col">
                        <span className="font-label text-label-sm text-primary mb-1">{label}</span>
                        <h2 className="font-title text-title-lg text-heading mb-2">{title}</h2>
                        <p className="font-body text-body-md text-text mb-4 flex-1">{desc}</p>
                        <Link
                          to="/request"
                          className="inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:text-navy transition-colors"
                        >
                          <span>{isEn ? 'Request Similar Project' : 'اطلب تنفيذ مشروع مماثل'}</span>
                          <span
                            className={`material-symbols-outlined text-title-md transition-transform ${
                              isEn ? 'group-hover:translate-x-1' : 'group-hover:-translate-x-1'
                            }`}
                          >
                            {isEn ? 'arrow_forward' : 'arrow_back'}
                          </span>
                        </Link>
                      </div>
                    </InteractiveCard>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
