import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSite } from '../context/SiteContext';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SeoManager() {
  const { pathname } = useLocation();
  const { data, lang, brandText } = useSite();

  useEffect(() => {
    const s = data?.settings;
    const isEn = lang === 'en';
    const currentPage = (data?.pages || []).find((p) => p.route === pathname);

    const title = currentPage
      ? brandText(currentPage.title, currentPage.title_en)
      : brandText(
          '{{siteFullName}} | تكييف مركزي وغرف تبريد وأعمال كهرباء',
          '{{siteFullNameEn}} | Central HVAC, Cold Rooms & Electrical Works'
        );

    const description = currentPage
      ? brandText(currentPage.subtitle, currentPage.subtitle_en)
      : brandText(
          'شركة {{siteName}} المتخصصة في التكييف المركزي والمخفي وغرف التبريد والتجميد وأعمال الدكت والتهوية والأعمال الكهربائية والصيانة بالرياض وجميع مدن المملكة.',
          '{{siteNameEn}} delivers central & concealed HVAC, cold storage rooms, ductwork, ventilation, electrical engineering, and preventive maintenance across Saudi Arabia.'
        );

    const ogImage = currentPage?.image_url || data?.heroBackgrounds?.[0]?.image_url || '/uploads/seed/team_hvac_crew.jpg';
    const siteOrigin =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? window.location.origin
        : 'https://www.manaratac.com';
    const canonicalUrl = `${siteOrigin}${pathname}`;

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', `${siteOrigin}${ogImage}`);
    upsertMeta('property', 'og:locale', isEn ? 'en_US' : 'ar_SA');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', `${siteOrigin}${ogImage}`);

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    // Live Schema.org LocalBusiness / HVACBusiness JSON-LD with verified customer star rating
    const approvedReviews = data?.reviews || [];
    const ratingVal =
      approvedReviews.length > 0
        ? (approvedReviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / approvedReviews.length).toFixed(1)
        : '5.0';

    const schemaData: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'HVACBusiness',
      name: s ? (isEn ? s.site_full_name_en || s.site_short_name_en : s.site_full_name || s.site_short_name) : 'منارات الديرة',
      description,
      url: siteOrigin,
      telephone: s?.phone || '+966569960005',
      email: s?.email || 'info@manaratac.com',
      logo: `${siteOrigin}${s?.logo_url || '/uploads/custom/company-logo.png'}`,
      image: `${siteOrigin}${ogImage}`,
      address: {
        '@type': 'PostalAddress',
        addressLocality: isEn ? 'Riyadh' : 'الرياض',
        addressCountry: 'SA',
      },
      areaServed: 'SA',
    };

    if (approvedReviews.length > 0) {
      schemaData.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: ratingVal,
        reviewCount: approvedReviews.length,
        bestRating: '5',
        worstRating: '1',
      };
    }

    let ld = document.getElementById('ld-json-org') as HTMLScriptElement | null;
    if (!ld) {
      ld = document.createElement('script');
      ld.id = 'ld-json-org';
      ld.type = 'application/ld+json';
      document.head.appendChild(ld);
    }
    ld.textContent = JSON.stringify(schemaData);
  }, [pathname, data, lang, brandText]);

  return null;
}
