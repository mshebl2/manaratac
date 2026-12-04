import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { BootstrapData, Lang, SitePage } from '../types';
import { FALLBACK_BOOTSTRAP } from '../data/fallbackBootstrap';

interface SiteContextValue {
  data: BootstrapData | null;
  loading: boolean;
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  refresh: () => Promise<void>;
  brandText: (arText: string, enText?: string) => string;
  getPage: (id: string) => SitePage | undefined;
  waLink: (customMessage?: string) => string;
}

const SiteContext = createContext<SiteContextValue | null>(null);

const BOOTSTRAP_CACHE_KEY = 'portal_bootstrap_v1';

function readCachedBootstrap(): BootstrapData {
  try {
    const raw = localStorage.getItem(BOOTSTRAP_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BootstrapData;
      if (parsed && parsed.settings) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return FALLBACK_BOOTSTRAP;
}

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<BootstrapData | null>(readCachedBootstrap);
  const [loading, setLoading] = useState(true);
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem('portal_lang');
    return saved === 'en' ? 'en' : 'ar';
  });

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    localStorage.setItem('portal_lang', next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next: Lang = prev === 'ar' ? 'en' : 'ar';
      localStorage.setItem('portal_lang', next);
      return next;
    });
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap', { credentials: 'include' });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const json = (await res.json()) as BootstrapData;
        setData(json);
        try {
          localStorage.setItem(BOOTSTRAP_CACHE_KEY, JSON.stringify(json));
        } catch {
          // ignore quota errors
        }
      }
    } catch (e) {
      console.error('Failed to load bootstrap data', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const brandText = useCallback(
    (arText: string, enText?: string): string => {
      const raw = lang === 'en' ? (enText && enText.trim() ? enText : arText) : arText;
      if (!raw) return '';
      const s = data?.settings || FALLBACK_BOOTSTRAP.settings;
      const arShort = s.site_short_name || 'منارات الديرة';
      const arFull = s.site_full_name || 'منارات الديرة لأعمال التكييف والتهوية';
      const arSlogan = s.slogan || 'راحة تستحقها';
      const enShort = s.site_short_name_en || 'Manarat Al Dira';
      const enFull = s.site_full_name_en || 'Manarat Al Dira HVAC & Electrical';
      const enSlogan = s.slogan_en || 'Comfort You Deserve';

      if (lang === 'en') {
        return raw
          .replaceAll('{{siteFullNameEn}}', enFull)
          .replaceAll('{{siteNameEn}}', enShort)
          .replaceAll('{{sloganEn}}', enSlogan)
          .replaceAll('{{siteFullName}}', enFull)
          .replaceAll('{{siteName}}', enShort)
          .replaceAll('{{slogan}}', enSlogan)
          .replaceAll('منارات الديرة لأعمال التكييف والتهوية', enFull)
          .replaceAll('منارات الديرة', enShort);
      }

      return raw
        .replaceAll('{{siteFullName}}', arFull)
        .replaceAll('{{siteName}}', arShort)
        .replaceAll('{{slogan}}', arSlogan)
        .replaceAll('منارات الديرة لأعمال التكييف والتهوية', arFull)
        .replaceAll('منارات الديرة', arShort);
    },
    [data, lang]
  );

  const getPage = useCallback(
    (id: string): SitePage | undefined => {
      return data?.pages.find((p) => p.id === id);
    },
    [data]
  );

  const waLink = useCallback(
    (customMessage?: string): string => {
      const num = (data?.settings.whatsapp || data?.settings.phone || '966560469122').replace(/\D/g, '');
      const intl = num.startsWith('0') ? `966${num.slice(1)}` : num;
      const base = `https://wa.me/${intl}`;
      if (customMessage) {
        return `${base}?text=${encodeURIComponent(customMessage)}`;
      }
      return base;
    },
    [data]
  );

  return (
    <SiteContext.Provider
      value={{ data, loading, lang, setLang, toggleLang, refresh, brandText, getPage, waLink }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}
