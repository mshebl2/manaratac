import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useSite } from '../context/SiteContext';
import { BrandLogo } from '../components/BrandLogo';
import { ImageUploadField } from '../components/ImageUploadField';
import { Star } from 'lucide-react';
import type {
  ContactMessageItem,
  FaqItem,
  HeroBackground,
  MediaItem,
  ProjectItem,
  ReviewItem,
  ServiceItem,
  ServiceRequestItem,
  SitePage,
  SiteSettings,
  TechnicalSpec,
  WhyUsItem,
} from '../types';

type AdminTab =
  | 'requests'
  | 'reviews'
  | 'backgrounds'
  | 'pages'
  | 'services'
  | 'projects'
  | 'faq-warranty'
  | 'media'
  | 'settings'
  | 'account';

interface AdminOverview {
  settings: SiteSettings;
  heroBackgrounds: HeroBackground[];
  pages: SitePage[];
  services: ServiceItem[];
  specs: TechnicalSpec[];
  projects: ProjectItem[];
  whyUs: WhyUsItem[];
  faqs: FaqItem[];
  media: MediaItem[];
  requests: ServiceRequestItem[];
  messages: ContactMessageItem[];
  reviews: ReviewItem[];
}

const ALL_STATUSES = [
  'طلب جديد',
  'قيد المراجعة',
  'بانتظار المعاينة',
  'تم إرسال عرض السعر',
  'بانتظار الاعتماد',
  'قيد التنفيذ',
  'مكتمل',
  'ملغي',
  'متابعة الضمان',
];

const TAB_HEADINGS: Record<AdminTab, [string, string]> = {
  requests: ['إدارة طلبات العملاء والرسائل', 'متابعة طلبات عروض الأسعار، المعاينة، الصيانة، الضمان، ورسائل التواصل'],
  reviews: ['آراء العملاء والتقييمات', 'مراجعة تقييمات العملاء والنجوم والموافقة على نشرها أو حذفها'],
  backgrounds: ['خلفيات الموقع الرئيسية (سلايدر)', 'رفع وإدارة أكثر من صورة خلفية للواجهة الرئيسية مباشرة من جهازك'],
  pages: ['إدارة الصفحات والمحتوى', 'تعديل العناوين والنصوص وصور الخلفية لجميع صفحات الموقع العشر'],
  services: ['الخدمات والمواصفات الفنية', 'إضافة وتعديل الخدمات مع رفع الصور وتحديث المواصفات الهندسية'],
  projects: ['المشاريع ونماذج الأعمال', 'إضافة وتعديل المشاريع والصور التوضيحية والمرجعية'],
  'faq-warranty': ['الضمان والأسئلة الشائعة', 'تحديث بنود الضمان ومميزاتنا والأسئلة المتكررة'],
  media: ['مكتبة الوسائط', 'رفع وإدارة جميع الصور من جهازك لاستخدامها في الموقع'],
  settings: ['الهوية والشعار والتواصل والسوشيال', 'تحديث اسم الموقع (يتغير تلقائياً في كامل المحتوى) والشعار وأرقام التواصل وحسابات السوشيال'],
  account: ['إعدادات الحساب والأمان', 'تغيير اسم المستخدم وكلمة المرور الخاصة بلوحة التحكم'],
};

export function AdminPage() {
  const { refresh: refreshPublicSite, brandText } = useSite();

  // Auth state
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginErr, setLoginErr] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('requests');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [toastMsg, setToastMsg] = useState('');
  const [toastErr, setToastErr] = useState('');

  // Requests filters & selection
  const [searchQ, setSearchQ] = useState('');
  const [filterType, setFilterType] = useState('الكل');
  const [filterStatus, setFilterStatus] = useState('الكل');
  const [selectedReqId, setSelectedReqId] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [revFilter, setRevFilter] = useState<'all' | 'pending' | 'approved'>('all');

  // Pages editor
  const [activePageId, setActivePageId] = useState('home');
  const [pageDraft, setPageDraft] = useState<SitePage | null>(null);

  // New Service form
  const [newSrvTitle, setNewSrvTitle] = useState('');
  const [newSrvLabel, setNewSrvLabel] = useState('');
  const [newSrvCategory, setNewSrvCategory] = useState<'hvac' | 'electrical'>('hvac');
  const [newSrvDesc, setNewSrvDesc] = useState('');
  const [newSrvImage, setNewSrvImage] = useState('/uploads/seed/service_central_ac.jpg');
  const [newSrvFeatures, setNewSrvFeatures] = useState('');

  // New Project form
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjLabel, setNewProjLabel] = useState('نموذج عمل · التكييف المركزي');
  const [newProjCat, setNewProjCat] = useState('central');
  const [newProjDesc, setNewProjDesc] = useState('');
  const [newProjImage, setNewProjImage] = useState('/uploads/seed/sectors_collage.jpg');

  // New FAQ form
  const [newFaqQ, setNewFaqQ] = useState('');
  const [newFaqA, setNewFaqA] = useState('');

  // Settings draft
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings | null>(null);

  // Account credentials form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const showToast = useCallback((msg: string) => {
    setToastErr('');
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2800);
  }, []);

  const showError = useCallback((msg: string) => {
    setToastMsg('');
    setToastErr(msg);
    setTimeout(() => setToastErr(''), 3600);
  }, []);

  const loadOverview = useCallback(async () => {
    const res = await fetch('/api/admin/overview', { credentials: 'include' });
    if (res.status === 401) {
      setAuthenticated(false);
      return;
    }
    if (res.ok) {
      const json = (await res.json()) as AdminOverview;
      setOverview(json);
      setSettingsDraft(json.settings);
      if (json.requests.length > 0) {
        setSelectedReqId((prev) => {
          const id = prev ?? json.requests[0].id;
          const found = json.requests.find((r) => r.id === id) || json.requests[0];
          setNoteDraft(found.notes || '');
          return found.id;
        });
      }
      const p = json.pages.find((x) => x.id === activePageId) || json.pages[0];
      if (p) setPageDraft(p);
    }
  }, [activePageId]);

  useEffect(() => {
    document.title = brandText('لوحة التحكم الإدارية الشاملة | {{siteName}}');
  }, [brandText]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        const json = (await res.json()) as { authenticated: boolean; user?: { username: string } };
        setAuthenticated(json.authenticated);
        if (json.user) {
          setAdminUsername(json.user.username);
          setNewUsername(json.user.username);
        }
        if (json.authenticated) {
          await loadOverview();
        }
      } finally {
        setAuthChecked(true);
      }
    })();
  }, [loadOverview]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginErr('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username: loginUser, password: loginPass }),
      });
      const json = (await res.json()) as { user?: { username: string }; error?: string };
      if (!res.ok) {
        setLoginErr(json.error || 'فشل تسجيل الدخول');
      } else {
        setAuthenticated(true);
        setAdminUsername(json.user?.username || loginUser);
        setNewUsername(json.user?.username || loginUser);
        await loadOverview();
      }
    } catch {
      setLoginErr('تعذر الاتصال بالخادم');
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setAuthenticated(false);
    setOverview(null);
  }

  // ==================== LOGIN SCREEN ====================
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center font-body">
        <div className="text-navy font-title text-title-lg">جاري التحقق من الجلسة...</div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white rounded-lg border border-border shadow-[0_16px_40px_rgba(11,32,57,0.10)] p-8 space-y-6"
        >
          <div className="flex items-center justify-between border-b border-border pb-5">
            <BrandLogo variant="light" subtitleOverride="لوحة التحكم الإدارية" />
            <Link to="/" className="text-label-sm font-label text-primary hover:underline">
              العودة للموقع
            </Link>
          </div>

          <div>
            <h1 className="font-headline text-headline-md text-heading mb-1">تسجيل دخول الإدارة</h1>
            <p className="font-body text-body-md text-text">
              أدخل اسم المستخدم وكلمة المرور للوصول إلى إدارة الموقع الكاملة.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block font-label text-label-md text-heading mb-1.5">اسم المستخدم</label>
              <input
                type="text"
                required
                dir="ltr"
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                placeholder="admin"
                className="w-full h-11 px-4 rounded-lg border border-border bg-surface text-heading font-mono text-mono-md text-right focus:bg-white focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-label text-label-md text-heading mb-1.5">كلمة المرور</label>
              <input
                type="password"
                required
                dir="ltr"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 px-4 rounded-lg border border-border bg-surface text-heading font-mono text-mono-md text-right focus:bg-white focus:border-primary focus:outline-none"
              />
            </div>
            {loginErr && <p className="text-label-sm text-red-600 font-label">{loginErr}</p>}
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full h-12 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover transition-colors cursor-pointer"
            >
              {loggingIn ? 'جاري الدخول...' : 'دخول إلى لوحة التحكم'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  if (!overview || !settingsDraft) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center font-body">
        <div className="text-navy font-title text-title-lg">جاري تحميل بيانات لوحة التحكم...</div>
      </div>
    );
  }

  // ==================== HANDLERS ====================
  const syncAll = async (message: string) => {
    showToast(message);
    await Promise.all([loadOverview(), refreshPublicSite()]);
  };

  const handleSaveSettings = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(settingsDraft),
    });
    if (res.ok) {
      await syncAll('تم حفظ الإعدادات وتحديث المحتوى بنجاح');
    } else {
      showError('تعذر حفظ الإعدادات');
    }
  };

  const handleUploadHeroBackgrounds = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append('images', f));
    const res = await fetch('/api/admin/hero-backgrounds/upload', {
      method: 'POST',
      credentials: 'include',
      body: fd,
    });
    e.target.value = '';
    if (res.ok) {
      await syncAll(`تم رفع ${files.length} صورة خلفية بنجاح`);
    } else {
      showError('تعذر رفع صور الخلفية');
    }
  };

  const handleUploadMediaBatch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append('images', f));
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      credentials: 'include',
      body: fd,
    });
    e.target.value = '';
    if (res.ok) {
      await syncAll(`تم رفع ${files.length} صورة إلى مكتبة الوسائط`);
    } else {
      showError('تعذر رفع الصور');
    }
  };

  const exportCsv = () => {
    const headers = ['الرقم المرجعي', 'العميل', 'الجوال', 'النوع', 'المدينة', 'الخدمة', 'المنشأة', 'الحالة', 'التاريخ', 'الملاحظات'];
    const rows = overview.requests.map((r) => [
      r.ref_code,
      r.name,
      r.phone,
      r.type,
      r.city,
      r.service,
      r.facility,
      r.status,
      r.created_at,
      r.notes,
    ]);
    const csv = '\uFEFF' + [headers, ...rows].map((row) => row.map((v) => `"${String(v || '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `requests-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تصدير ملف CSV بنجاح');
  };

  const filteredRequests = overview.requests.filter(
    (r) =>
      (!searchQ.trim() ||
        r.ref_code.toLowerCase().includes(searchQ.toLowerCase()) ||
        r.name.includes(searchQ) ||
        r.city.includes(searchQ) ||
        r.phone.includes(searchQ)) &&
      (filterType === 'الكل' || r.type.includes(filterType)) &&
      (filterStatus === 'الكل' || r.status === filterStatus)
  );

  const selectedRequest =
    overview.requests.find((r) => r.id === selectedReqId) || filteredRequests[0] || null;

  const pendingReviewsCount = (overview.reviews || []).filter((r) => r.status !== 'approved').length;

  const navTabs: Array<{ id: AdminTab; icon: string; label: string; badge?: number }> = [
    { id: 'requests', icon: 'inbox', label: 'إدارة الطلبات والرسائل' },
    { id: 'reviews', icon: 'reviews', label: 'آراء العملاء والتقييمات', badge: pendingReviewsCount },
    { id: 'backgrounds', icon: 'wallpaper', label: 'خلفيات الموقع (متعددة)' },
    { id: 'pages', icon: 'web', label: 'إدارة الصفحات والمحتوى' },
    { id: 'services', icon: 'hvac', label: 'الخدمات والمواصفات' },
    { id: 'projects', icon: 'apartment', label: 'المشاريع والقطاعات' },
    { id: 'faq-warranty', icon: 'verified_user', label: 'الضمان والأسئلة الشائعة' },
    { id: 'media', icon: 'photo_library', label: 'مكتبة الوسائط' },
    { id: 'settings', icon: 'settings', label: 'الهوية والشعار والسوشيال' },
    { id: 'account', icon: 'lock', label: 'اسم المستخدم وكلمة المرور' },
  ];

  return (
    <div className="min-h-screen bg-surface text-on-background font-body flex flex-col lg:flex-row">
      {/* SIDEBAR */}
      <aside className="w-full lg:w-72 bg-navy text-white shrink-0 flex flex-col justify-between">
        <div className="p-6">
          <Link to="/" className="block pb-6 border-b border-white/15">
            <BrandLogo variant="dark" subtitleOverride="إدارة الموقع الشاملة" />
          </Link>

          <nav aria-label="قائمة لوحة التحكم" className="mt-6 space-y-1.5">
            {navTabs.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-label text-label-md text-right transition-colors cursor-pointer ${
                    active ? 'bg-primary text-white shadow-sm' : 'text-white/80 hover:bg-white/10'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-lg">{t.icon}</span>
                  <span className="flex-1">{t.label}</span>
                  {t.badge !== undefined && t.badge > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-400 text-navy font-mono text-label-sm font-bold">
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6 border-t border-white/15 space-y-3">
          <div className="bg-navy-soft border border-white/15 rounded-lg p-3.5 text-label-sm">
            <div className="text-white font-semibold mb-1">المستخدم: {adminUsername}</div>
            <div className="text-white/75 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent inline-block" />
              <span>{overview.pages.length} صفحات عامة متصلة</span>
            </div>
          </div>
          <Link
            to="/"
            className="flex items-center justify-center gap-2 w-full h-11 rounded-full bg-white/10 hover:bg-white/20 text-white font-label text-label-md transition-colors"
          >
            <span className="material-symbols-outlined text-title-md">open_in_new</span>
            <span>معاينة الموقع العام</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full h-10 rounded-full border border-white/20 hover:bg-white/10 text-white/90 font-label text-label-sm transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md">logout</span>
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-border px-6 lg:px-8 h-20 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div>
            <h1 className="font-headline text-title-lg text-heading">{TAB_HEADINGS[activeTab][0]}</h1>
            <p className="font-body text-label-sm text-text hidden sm:block">{TAB_HEADINGS[activeTab][1]}</p>
          </div>
          <div className="flex items-center gap-3">
            <AnimatePresence>
              {toastMsg && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="px-4 py-2 rounded-full bg-primary/10 text-primary font-label text-label-sm"
                >
                  {toastMsg}
                </motion.span>
              )}
              {toastErr && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="px-4 py-2 rounded-full bg-red-50 text-red-600 font-label text-label-sm"
                >
                  {toastErr}
                </motion.span>
              )}
            </AnimatePresence>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-surface border border-border text-navy font-label text-label-md hover:border-primary transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md text-primary">download</span>
              <span>تصدير CSV</span>
            </button>
          </div>
        </header>

        <main className="p-6 lg:p-8 space-y-8 flex-1">
          {/* ==================== TAB 1: REQUESTS & MESSAGES ==================== */}
          {activeTab === 'requests' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'إجمالي الطلبات', val: overview.requests.length, color: 'text-navy' },
                  { label: 'طلبات جديدة', val: overview.requests.filter((r) => r.status === 'طلب جديد').length, color: 'text-primary' },
                  { label: 'عروض أسعار', val: overview.requests.filter((r) => r.type.includes('عرض سعر')).length, color: 'text-navy' },
                  { label: 'طلبات معاينة', val: overview.requests.filter((r) => r.type.includes('معاينة')).length, color: 'text-navy' },
                  { label: 'طلبات صيانة', val: overview.requests.filter((r) => r.type.includes('صيانة')).length, color: 'text-navy' },
                  { label: 'طلبات ضمان', val: overview.requests.filter((r) => r.type.includes('ضمان')).length, color: 'text-navy' },
                  { label: 'قيد التنفيذ', val: overview.requests.filter((r) => r.status === 'قيد التنفيذ').length, color: 'text-primary' },
                  { label: 'طلبات مكتملة', val: overview.requests.filter((r) => r.status === 'مكتمل').length, color: 'text-navy' },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-white rounded-lg border border-border p-5">
                    <div className="font-label text-label-sm text-text">{kpi.label}</div>
                    <div className={`font-mono text-headline-md ${kpi.color} mt-1`}>{kpi.val}</div>
                  </div>
                ))}
              </div>

              {/* Filter Bar */}
              <div className="bg-white rounded-lg border border-border p-5 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
                <input
                  type="search"
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder="ابحث بالرقم المرجعي، اسم العميل، الجوال، أو المدينة..."
                  className="flex-1 h-11 px-4 rounded-lg border border-border bg-surface text-heading font-body text-body-md focus:border-primary focus:outline-none"
                />
                <div className="flex flex-wrap gap-3">
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="h-11 px-4 rounded-lg border border-border bg-white text-heading font-label text-label-md"
                  >
                    <option value="الكل">كل أنواع الطلبات</option>
                    <option value="عرض سعر">عرض سعر</option>
                    <option value="معاينة">معاينة</option>
                    <option value="صيانة">صيانة</option>
                    <option value="ضمان">ضمان</option>
                  </select>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="h-11 px-4 rounded-lg border border-border bg-white text-heading font-label text-label-md"
                  >
                    <option value="الكل">كل الحالات</option>
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Requests Table + Inspector */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div className="xl:col-span-8 bg-white rounded-lg border border-border overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-right border-collapse">
                      <thead className="bg-surface border-b border-border font-label text-label-sm text-text">
                        <tr>
                          <th className="py-3.5 px-4">الرقم المرجعي</th>
                          <th className="py-3.5 px-4">العميل</th>
                          <th className="py-3.5 px-4">النوع</th>
                          <th className="py-3.5 px-4">المدينة</th>
                          <th className="py-3.5 px-4">الحالة</th>
                          <th className="py-3.5 px-4">إجراء</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border font-body text-body-md">
                        {filteredRequests.map((r) => (
                          <tr
                            key={r.id}
                            className={`hover:bg-surface/60 ${selectedRequest?.id === r.id ? 'bg-primary/5' : ''}`}
                          >
                            <td className="py-3.5 px-4 font-mono text-label-md text-primary font-semibold" dir="ltr">
                              {r.ref_code}
                            </td>
                            <td className="py-3.5 px-4 text-heading font-semibold">{r.name}</td>
                            <td className="py-3.5 px-4 text-text">{r.type}</td>
                            <td className="py-3.5 px-4 text-text">{r.city}</td>
                            <td className="py-3.5 px-4">
                              <select
                                value={r.status}
                                onChange={async (e) => {
                                  await fetch(`/api/admin/requests/${r.id}`, {
                                    method: 'PATCH',
                                    headers: { 'Content-Type': 'application/json' },
                                    credentials: 'include',
                                    body: JSON.stringify({ status: e.target.value }),
                                  });
                                  await syncAll('تم تحديث حالة الطلب');
                                }}
                                className="h-9 px-3 rounded-lg border border-border bg-white font-label text-label-sm text-navy"
                              >
                                {ALL_STATUSES.map((st) => (
                                  <option key={st} value={st}>{st}</option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3.5 px-4 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedReqId(r.id);
                                  setNoteDraft(r.notes || '');
                                }}
                                className="h-8 px-3 rounded-full bg-surface border border-border text-navy font-label text-label-sm hover:border-primary cursor-pointer"
                              >
                                عرض
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await fetch(`/api/admin/requests/${r.id}`, { method: 'DELETE', credentials: 'include' });
                                  await syncAll('تم حذف الطلب');
                                }}
                                className="h-8 px-2.5 rounded-full bg-red-50 text-red-600 font-label text-label-sm hover:bg-red-100 cursor-pointer"
                              >
                                حذف
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {selectedRequest && (
                  <div className="xl:col-span-4 bg-white rounded-lg border border-border p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-border">
                      <h2 className="font-title text-title-md text-heading">معاينة الطلب المحدد</h2>
                      <span className="font-mono text-label-md text-primary font-bold" dir="ltr">
                        {selectedRequest.ref_code}
                      </span>
                    </div>
                    <dl className="space-y-2 text-body-md">
                      <div className="flex justify-between gap-2"><dt className="text-text">العميل:</dt><dd className="font-semibold text-heading">{selectedRequest.name}</dd></div>
                      <div className="flex justify-between gap-2"><dt className="text-text">الجوال:</dt><dd className="font-mono text-heading" dir="ltr">{selectedRequest.phone}</dd></div>
                      <div className="flex justify-between gap-2"><dt className="text-text">الخدمة:</dt><dd className="text-heading">{selectedRequest.service}</dd></div>
                      <div className="flex justify-between gap-2"><dt className="text-text">المنشأة:</dt><dd className="text-heading">{selectedRequest.facility || 'عام'}</dd></div>
                      {selectedRequest.details && (
                        <div className="pt-2 border-t border-border">
                          <dt className="text-text text-label-sm mb-1">تفاصيل العميل:</dt>
                          <dd className="text-heading text-label-sm bg-surface p-2.5 rounded">{selectedRequest.details}</dd>
                        </div>
                      )}
                      {selectedRequest.attachments?.length > 0 && (
                        <div className="pt-2">
                          <dt className="text-text text-label-sm mb-1">المرفقات:</dt>
                          <dd className="space-y-1">
                            {selectedRequest.attachments.map((att, idx) => (
                              <a
                                key={idx}
                                href={att.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block text-label-sm text-primary hover:underline"
                              >
                                📎 {att.name}
                              </a>
                            ))}
                          </dd>
                        </div>
                      )}
                    </dl>
                    <div>
                      <label className="block font-label text-label-sm text-text mb-1.5">ملاحظات المتابعة الداخلية</label>
                      <textarea
                        rows={3}
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        className="w-full p-3 rounded-lg border border-border bg-surface text-heading font-body text-body-md focus:border-primary focus:outline-none"
                      />
                    </div>
                    <div className="flex gap-2.5">
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/requests/${selectedRequest.id}`, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            credentials: 'include',
                            body: JSON.stringify({ notes: noteDraft }),
                          });
                          await syncAll('تم حفظ الملاحظة');
                        }}
                        className="flex-1 h-10 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover transition-colors cursor-pointer"
                      >
                        حفظ الملاحظة
                      </button>
                      <a
                        href={`https://wa.me/966${selectedRequest.phone.replace(/^0/, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-10 px-4 rounded-full border border-border bg-surface text-navy font-label text-label-md inline-flex items-center justify-center hover:border-primary"
                      >
                        واتساب
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Contact Messages */}
              {overview.messages.length > 0 && (
                <div className="bg-white rounded-lg border border-border p-6 space-y-4">
                  <h2 className="font-title text-title-lg text-heading">رسائل صفحة تواصل معنا ({overview.messages.length})</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {overview.messages.map((m) => (
                      <div key={m.id} className="p-4 rounded-lg bg-surface border border-border space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-title text-title-md text-heading">{m.name}</span>
                          <span className="font-mono text-label-sm text-primary" dir="ltr">{m.phone}</span>
                        </div>
                        <div className="font-label text-label-sm text-navy">الموضوع: {m.subject}</div>
                        <p className="font-body text-body-md text-text">{m.message}</p>
                        <div className="flex items-center justify-between pt-2 border-t border-border/60 text-label-sm">
                          <span className="font-mono text-text">{m.created_at}</span>
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/messages/${m.id}`, { method: 'DELETE', credentials: 'include' });
                              await syncAll('تم حذف الرسالة');
                            }}
                            className="text-red-600 hover:underline cursor-pointer"
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================== TAB 2: HERO MULTI-IMAGE BACKGROUNDS ==================== */}
          {activeTab === 'backgrounds' && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg border border-border p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
                  <div>
                    <h2 className="font-title text-title-lg text-heading">صور خلفية الواجهة الرئيسية ({overview.heroBackgrounds.length} صور)</h2>
                    <p className="font-body text-label-sm text-text">
                      يمكنك رفع أكثر من صورة خلفية من جهازك لتعمل كشرائح متغيرة بسلاسة في خلفية الموقع الرئيسية
                    </p>
                  </div>
                  <label className="h-11 px-6 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover inline-flex items-center gap-2 cursor-pointer shadow-sm">
                    <span className="material-symbols-outlined text-title-md">add_photo_alternate</span>
                    <span>رفع صور خلفية جديدة (صورة أو أكثر)</span>
                    <input type="file" multiple accept="image/*" onChange={handleUploadHeroBackgrounds} className="sr-only" />
                  </label>
                </div>

                {/* Carousel Interval & Quote Setting */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 rounded-lg bg-surface border border-border items-end">
                  <div className="md:col-span-3">
                    <label className="block font-label text-label-sm text-heading mb-1">مدة التبديل بين الخلفيات (مللي ثانية)</label>
                    <input
                      type="number"
                      min={2000}
                      step={500}
                      value={settingsDraft.hero_interval_ms}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, hero_interval_ms: Number(e.target.value) })}
                      className="w-full h-10 px-3 rounded-lg border border-border bg-white font-mono text-heading"
                    />
                  </div>
                  <div className="md:col-span-7">
                    <label className="block font-label text-label-sm text-heading mb-1">نص الاقتباس العائم في الهيرو</label>
                    <input
                      type="text"
                      value={settingsDraft.hero_quote}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, hero_quote: e.target.value })}
                      className="w-full h-10 px-3 rounded-lg border border-border bg-white text-heading"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="button"
                      onClick={() => void handleSaveSettings()}
                      className="w-full h-10 rounded-full bg-navy text-white font-label text-label-sm hover:bg-primary transition-colors cursor-pointer"
                    >
                      حفظ التوقيت
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {overview.heroBackgrounds.map((bg) => (
                    <div key={bg.id} className="rounded-lg border border-border overflow-hidden bg-surface flex flex-col">
                      <div className="relative h-44 bg-navy">
                        <img src={bg.image_url} alt={bg.title} className="w-full h-full object-cover" />
                        <span
                          className={`absolute top-3 right-3 px-3 py-1 rounded-full text-label-sm font-label ${
                            bg.active ? 'bg-primary text-white' : 'bg-white/90 text-text'
                          }`}
                        >
                          {bg.active ? 'مفعلة' : 'مخفية'}
                        </span>
                      </div>
                      <div className="p-4 space-y-3 flex-1">
                        <input
                          type="text"
                          defaultValue={bg.title}
                          onBlur={async (e) => {
                            if (e.target.value !== bg.title) {
                              await fetch(`/api/admin/hero-backgrounds/${bg.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                credentials: 'include',
                                body: JSON.stringify({ title: e.target.value }),
                              });
                              await syncAll('تم تحديث عنوان الخلفية');
                            }
                          }}
                          className="w-full h-9 px-3 rounded-lg border border-border bg-white font-title text-label-md text-heading"
                        />
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/hero-backgrounds/${bg.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                credentials: 'include',
                                body: JSON.stringify({ active: !bg.active }),
                              });
                              await syncAll('تم تحديث حالة الخلفية');
                            }}
                            className="h-8 px-3.5 rounded-full bg-white border border-border text-navy font-label text-label-sm hover:border-primary cursor-pointer"
                          >
                            {bg.active ? 'إخفاء' : 'تفعيل'}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/hero-backgrounds/${bg.id}`, {
                                method: 'DELETE',
                                credentials: 'include',
                              });
                              await syncAll('تم حذف الخلفية');
                            }}
                            className="h-8 px-3.5 rounded-full bg-red-50 text-red-600 font-label text-label-sm hover:bg-red-100 cursor-pointer"
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 3: PAGES CMS ==================== */}
          {activeTab === 'pages' && pageDraft && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 bg-white rounded-lg border border-border p-5 space-y-2">
                <h2 className="font-title text-title-md text-heading pb-3 border-b border-border mb-3">
                  صفحات الموقع ({overview.pages.length} صفحات)
                </h2>
                <div className="space-y-1.5">
                  {overview.pages.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setActivePageId(p.id);
                        setPageDraft(p);
                      }}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-lg border text-right transition-colors cursor-pointer ${
                        p.id === activePageId
                          ? 'border-primary bg-primary/5 text-navy font-semibold'
                          : 'border-border bg-white text-heading hover:bg-surface'
                      }`}
                    >
                      <span>{p.name}</span>
                      <span className="px-2.5 py-0.5 rounded-full text-label-sm bg-primary/10 text-primary">
                        {p.status}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-8 bg-white rounded-lg border border-border p-6 lg:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
                  <div>
                    <h2 className="font-title text-title-lg text-heading">تعديل صفحة: {pageDraft.name}</h2>
                    <p className="font-mono text-label-sm text-text mt-0.5" dir="ltr">{pageDraft.route}</p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <select
                      value={pageDraft.status}
                      onChange={(e) => setPageDraft({ ...pageDraft, status: e.target.value })}
                      className="h-10 px-3.5 rounded-full border border-border bg-surface font-label text-label-sm text-navy"
                    >
                      <option value="منشور">منشور</option>
                      <option value="مسودة">مسودة</option>
                    </select>
                    <Link
                      to={pageDraft.route}
                      className="h-10 px-4 rounded-full border border-border bg-white text-navy font-label text-label-sm inline-flex items-center gap-1.5 hover:border-primary"
                    >
                      <span className="material-symbols-outlined text-title-md text-primary">visibility</span>
                      <span>معاينة</span>
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block font-label text-label-md text-heading mb-1.5">عنوان الصفحة (SEO Title)</label>
                    <input
                      type="text"
                      value={pageDraft.title}
                      onChange={(e) => setPageDraft({ ...pageDraft, title: e.target.value })}
                      className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-md text-heading mb-1.5">الشارة العلوية (Badge)</label>
                    <input
                      type="text"
                      value={pageDraft.badge}
                      onChange={(e) => setPageDraft({ ...pageDraft, badge: e.target.value })}
                      className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-label text-label-md text-heading mb-1.5">العنوان الرئيسي (H1)</label>
                  <input
                    type="text"
                    value={pageDraft.h1}
                    onChange={(e) => setPageDraft({ ...pageDraft, h1: e.target.value })}
                    className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading"
                  />
                </div>

                <div>
                  <label className="block font-label text-label-md text-heading mb-1.5">النص التعريفي للواجهة</label>
                  <textarea
                    rows={3}
                    value={pageDraft.subtitle}
                    onChange={(e) => setPageDraft({ ...pageDraft, subtitle: e.target.value })}
                    className="w-full p-4 rounded-lg border border-border bg-white text-heading"
                  />
                </div>

                <ImageUploadField
                  label="صورة خلفية الصفحة"
                  value={pageDraft.image_url}
                  mediaList={overview.media}
                  onChange={(url) => setPageDraft({ ...pageDraft, image_url: url })}
                  onUploaded={() => void loadOverview()}
                />

                <div className="pt-4 border-t border-border flex justify-end">
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await fetch(`/api/admin/pages/${pageDraft.id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include',
                        body: JSON.stringify(pageDraft),
                      });
                      if (res.ok) await syncAll('تم حفظ تعديلات الصفحة');
                    }}
                    className="h-11 px-8 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover transition-colors cursor-pointer"
                  >
                    حفظ تعديلات الصفحة
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 4: SERVICES & SPECS ==================== */}
          {activeTab === 'services' && (
            <div className="space-y-6">
              {/* Add New Service Card */}
              <div className="bg-white rounded-lg border border-border p-6 space-y-4">
                <h2 className="font-title text-title-lg text-heading pb-3 border-b border-border">+ إضافة خدمة جديدة</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    type="text"
                    value={newSrvTitle}
                    onChange={(e) => setNewSrvTitle(e.target.value)}
                    placeholder="اسم الخدمة (مثال: تركيب أنظمة VRF)"
                    className="h-11 px-4 rounded-lg border border-border bg-surface text-heading"
                  />
                  <input
                    type="text"
                    value={newSrvLabel}
                    onChange={(e) => setNewSrvLabel(e.target.value)}
                    placeholder="تصنيف مختصر (مثال: 05 · تكييف VRF)"
                    className="h-11 px-4 rounded-lg border border-border bg-surface text-heading"
                  />
                  <select
                    value={newSrvCategory}
                    onChange={(e) => setNewSrvCategory(e.target.value as 'hvac' | 'electrical')}
                    className="h-11 px-4 rounded-lg border border-border bg-white text-heading"
                  >
                    <option value="hvac">قسم التكييف والتهوية والتبريد</option>
                    <option value="electrical">قسم الأعمال الكهربائية</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <textarea
                    rows={2}
                    value={newSrvDesc}
                    onChange={(e) => setNewSrvDesc(e.target.value)}
                    placeholder="وصف الخدمة..."
                    className="p-3 rounded-lg border border-border bg-surface text-heading"
                  />
                  <textarea
                    rows={2}
                    value={newSrvFeatures}
                    onChange={(e) => setNewSrvFeatures(e.target.value)}
                    placeholder="مميزات الخدمة (كل ميزة في سطر منفصل)"
                    className="p-3 rounded-lg border border-border bg-surface text-heading"
                  />
                </div>
                <ImageUploadField
                  label="صورة الخدمة (رفع من الجهاز أو اختيار من المكتبة)"
                  value={newSrvImage}
                  mediaList={overview.media}
                  onChange={setNewSrvImage}
                  onUploaded={() => void loadOverview()}
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newSrvTitle.trim() || !newSrvDesc.trim()) {
                        showError('يرجى إدخال اسم ووصف الخدمة');
                        return;
                      }
                      const res = await fetch('/api/admin/services', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include',
                        body: JSON.stringify({
                          title: newSrvTitle,
                          short_label: newSrvLabel || newSrvTitle,
                          category: newSrvCategory,
                          description: newSrvDesc,
                          image_url: newSrvImage,
                          features: newSrvFeatures.split('\n').map((x) => x.trim()).filter(Boolean),
                          active: true,
                        }),
                      });
                      if (res.ok) {
                        setNewSrvTitle('');
                        setNewSrvLabel('');
                        setNewSrvDesc('');
                        setNewSrvFeatures('');
                        await syncAll('تمت إضافة الخدمة الجديدة بنجاح');
                      }
                    }}
                    className="h-11 px-7 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover cursor-pointer"
                  >
                    إضافة الخدمة للموقع
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Existing Services */}
                <div className="bg-white rounded-lg border border-border p-6 space-y-4">
                  <h2 className="font-title text-title-lg text-heading pb-3 border-b border-border">
                    الخدمات الحالية ({overview.services.length})
                  </h2>
                  <div className="space-y-4">
                    {overview.services.map((srv) => (
                      <ServiceEditorCard
                        key={srv.id}
                        service={srv}
                        mediaList={overview.media}
                        onSave={async (updated) => {
                          await fetch(`/api/admin/services/${srv.id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            credentials: 'include',
                            body: JSON.stringify(updated),
                          });
                          await syncAll('تم حفظ تعديلات الخدمة');
                        }}
                        onDelete={async () => {
                          await fetch(`/api/admin/services/${srv.id}`, { method: 'DELETE', credentials: 'include' });
                          await syncAll('تم حذف الخدمة');
                        }}
                        onMediaUploaded={() => void loadOverview()}
                      />
                    ))}
                  </div>
                </div>

                {/* Technical Specs */}
                <div className="bg-white rounded-lg border border-border p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-border">
                    <h2 className="font-title text-title-lg text-heading">المواصفات الفنية (الدكت والكهرباء)</h2>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch('/api/admin/specs', {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          credentials: 'include',
                          body: JSON.stringify({ specs: overview.specs }),
                        });
                        await syncAll('تم حفظ المواصفات الفنية');
                      }}
                      className="h-9 px-5 rounded-full bg-primary text-white font-label text-label-sm hover:bg-primary-hover cursor-pointer"
                    >
                      حفظ المواصفات
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {overview.specs.map((sp, i) => (
                      <div key={sp.id} className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded bg-surface border border-border font-label text-label-sm text-primary shrink-0">
                          {sp.group_name === 'duct' ? 'دكت' : 'كهرباء'}
                        </span>
                        <input
                          type="text"
                          value={sp.text}
                          onChange={(e) => {
                            const copy = [...overview.specs];
                            copy[i] = { ...sp, text: e.target.value };
                            setOverview({ ...overview, specs: copy });
                          }}
                          className="flex-1 h-10 px-3 rounded-lg border border-border bg-surface text-heading"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 5: PROJECTS ==================== */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg border border-border p-6 space-y-4">
                <h2 className="font-title text-title-lg text-heading pb-3 border-b border-border">+ إضافة مشروع أو نموذج عمل جديد</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    type="text"
                    value={newProjTitle}
                    onChange={(e) => setNewProjTitle(e.target.value)}
                    placeholder="عنوان المشروع (مثال: تكييف مركزي لفيلا بالملقا)"
                    className="h-11 px-4 rounded-lg border border-border bg-surface text-heading"
                  />
                  <input
                    type="text"
                    value={newProjLabel}
                    onChange={(e) => setNewProjLabel(e.target.value)}
                    placeholder="الوسم (مثال: مشروع ميداني · التكييف المركزي)"
                    className="h-11 px-4 rounded-lg border border-border bg-surface text-heading"
                  />
                  <select
                    value={newProjCat}
                    onChange={(e) => setNewProjCat(e.target.value)}
                    className="h-11 px-4 rounded-lg border border-border bg-white text-heading"
                  >
                    <option value="central">التكييف المركزي</option>
                    <option value="cold">غرف التبريد والتجميد</option>
                    <option value="duct">التهوية والدكت</option>
                    <option value="electrical">أعمال الكهرباء</option>
                    <option value="maint">الصيانة والتشغيل</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  value={newProjDesc}
                  onChange={(e) => setNewProjDesc(e.target.value)}
                  placeholder="وصف مختصر للمشروع..."
                  className="w-full p-3 rounded-lg border border-border bg-surface text-heading"
                />
                <ImageUploadField
                  label="صورة المشروع (رفع من الجهاز أو اختيار من المكتبة)"
                  value={newProjImage}
                  mediaList={overview.media}
                  onChange={setNewProjImage}
                  onUploaded={() => void loadOverview()}
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newProjTitle.trim()) {
                        showError('يرجى إدخال عنوان المشروع');
                        return;
                      }
                      const res = await fetch('/api/admin/projects', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include',
                        body: JSON.stringify({
                          title: newProjTitle,
                          label: newProjLabel,
                          description: newProjDesc,
                          category: newProjCat,
                          image_url: newProjImage,
                          active: true,
                        }),
                      });
                      if (res.ok) {
                        setNewProjTitle('');
                        setNewProjDesc('');
                        await syncAll('تمت إضافة المشروع بنجاح');
                      }
                    }}
                    className="h-11 px-7 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover cursor-pointer"
                  >
                    إضافة المشروع للمعرض
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-border p-6 space-y-5">
                <h2 className="font-title text-title-lg text-heading pb-3 border-b border-border">
                  المشاريع المنشورة ({overview.projects.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {overview.projects.map((pr) => (
                    <ProjectEditorCard
                      key={pr.id}
                      project={pr}
                      mediaList={overview.media}
                      onSave={async (updated) => {
                        await fetch(`/api/admin/projects/${pr.id}`, {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          credentials: 'include',
                          body: JSON.stringify(updated),
                        });
                        await syncAll('تم حفظ تعديلات المشروع');
                      }}
                      onDelete={async () => {
                        await fetch(`/api/admin/projects/${pr.id}`, { method: 'DELETE', credentials: 'include' });
                        await syncAll('تم حذف المشروع');
                      }}
                      onMediaUploaded={() => void loadOverview()}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 6: WARRANTY & FAQ ==================== */}
          {activeTab === 'faq-warranty' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 bg-white rounded-lg border border-border p-6 space-y-4">
                <h2 className="font-title text-title-lg text-heading pb-3 border-b border-border">بنود الضمان والصيانة</h2>
                <div>
                  <label className="block font-label text-label-sm text-text mb-1">مدة ضمان التنفيذ</label>
                  <input
                    type="text"
                    value={settingsDraft.warranty_exec}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, warranty_exec: e.target.value })}
                    className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-sm text-text mb-1">زيارات الصيانة المجانية</label>
                  <input
                    type="text"
                    value={settingsDraft.warranty_visits}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, warranty_visits: e.target.value })}
                    className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-sm text-text mb-1">ضمان الأجهزة</label>
                  <input
                    type="text"
                    value={settingsDraft.warranty_devices}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, warranty_devices: e.target.value })}
                    className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-sm text-text mb-1">الحالات المستثناة</label>
                  <textarea
                    rows={3}
                    value={settingsDraft.warranty_excl}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, warranty_excl: e.target.value })}
                    className="w-full p-3 rounded-lg border border-border bg-white text-heading"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void handleSaveSettings()}
                  className="w-full h-11 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover cursor-pointer"
                >
                  حفظ سياسة الضمان
                </button>
              </div>

              <div className="lg:col-span-7 bg-white rounded-lg border border-border p-6 space-y-5">
                <h2 className="font-title text-title-lg text-heading pb-3 border-b border-border">الأسئلة الشائعة (FAQ)</h2>
                <div className="p-4 rounded-lg bg-surface border border-border space-y-3">
                  <input
                    type="text"
                    value={newFaqQ}
                    onChange={(e) => setNewFaqQ(e.target.value)}
                    placeholder="سؤال جديد..."
                    className="w-full h-10 px-3 rounded-lg border border-border bg-white text-heading"
                  />
                  <textarea
                    rows={2}
                    value={newFaqA}
                    onChange={(e) => setNewFaqA(e.target.value)}
                    placeholder="الإجابة..."
                    className="w-full p-3 rounded-lg border border-border bg-white text-heading"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newFaqQ.trim() || !newFaqA.trim()) return;
                      await fetch('/api/admin/faqs', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include',
                        body: JSON.stringify({ question: newFaqQ, answer: newFaqA }),
                      });
                      setNewFaqQ('');
                      setNewFaqA('');
                      await syncAll('تمت إضافة السؤال الشائع');
                    }}
                    className="h-9 px-5 rounded-full bg-primary text-white font-label text-label-sm cursor-pointer"
                  >
                    + إضافة سؤال
                  </button>
                </div>

                <div className="space-y-3">
                  {overview.faqs.map((f, idx) => (
                    <div key={f.id} className="p-4 rounded-lg bg-surface border border-border space-y-2">
                      <input
                        type="text"
                        value={f.question}
                        onChange={(e) => {
                          const copy = [...overview.faqs];
                          copy[idx] = { ...f, question: e.target.value };
                          setOverview({ ...overview, faqs: copy });
                        }}
                        className="w-full h-10 px-3 rounded-lg border border-border bg-white font-title text-label-md text-heading"
                      />
                      <textarea
                        rows={2}
                        value={f.answer}
                        onChange={(e) => {
                          const copy = [...overview.faqs];
                          copy[idx] = { ...f, answer: e.target.value };
                          setOverview({ ...overview, faqs: copy });
                        }}
                        className="w-full p-3 rounded-lg border border-border bg-white font-body text-label-sm text-text"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/faqs/${f.id}`, {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json' },
                              credentials: 'include',
                              body: JSON.stringify({ question: f.question, answer: f.answer }),
                            });
                            await syncAll('تم تحديث السؤال');
                          }}
                          className="h-8 px-4 rounded-full bg-navy text-white font-label text-label-sm cursor-pointer"
                        >
                          حفظ
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/faqs/${f.id}`, { method: 'DELETE', credentials: 'include' });
                            await syncAll('تم حذف السؤال');
                          }}
                          className="h-8 px-4 rounded-full bg-red-50 text-red-600 font-label text-label-sm cursor-pointer"
                        >
                          حذف
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 7: MEDIA LIBRARY ==================== */}
          {activeTab === 'media' && (
            <div className="bg-white rounded-lg border border-border p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
                <div>
                  <h2 className="font-title text-title-lg text-heading">مكتبة الوسائط ({overview.media.length} صورة)</h2>
                  <p className="font-body text-label-sm text-text">ارفع صوراً من جهازك لاستخدامها في أي مكان بالموقع</p>
                </div>
                <label className="h-10 px-5 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover inline-flex items-center gap-2 cursor-pointer">
                  <span className="material-symbols-outlined text-title-md">upload</span>
                  <span>رفع صور من الجهاز</span>
                  <input type="file" multiple accept="image/*" onChange={handleUploadMediaBatch} className="sr-only" />
                </label>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {overview.media.map((m) => (
                  <div key={m.id} className="rounded-lg overflow-hidden border border-border bg-surface flex flex-col">
                    <img src={m.url} alt={m.label} className="w-full h-32 object-cover" />
                    <div className="p-2.5 space-y-2">
                      <div className="font-label text-label-sm text-heading truncate">{m.label}</div>
                      <div className="flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard.writeText(m.url);
                            showToast('تم نسخ رابط الصورة');
                          }}
                          className="text-label-sm text-primary hover:underline cursor-pointer"
                        >
                          نسخ الرابط
                        </button>
                        {!m.is_seed && (
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/media/${m.id}`, { method: 'DELETE', credentials: 'include' });
                              await syncAll('تم حذف الصورة');
                            }}
                            className="text-label-sm text-red-600 hover:underline cursor-pointer"
                          >
                            حذف
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== TAB 8: IDENTITY, LOGO, CONTACT & SOCIAL ==================== */}
          {activeTab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="bg-white rounded-lg border border-border p-6 lg:p-8 max-w-5xl space-y-8">
              <div>
                <h2 className="font-title text-title-lg text-heading pb-3 border-b border-border mb-5">
                  هوية الموقع والشعار (تغيير الاسم ينعكس تلقائياً في كامل المحتوى)
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block font-label text-label-sm text-heading mb-1">اسم الموقع المختصر</label>
                    <input
                      type="text"
                      required
                      value={settingsDraft.site_short_name}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, site_short_name: e.target.value })}
                      className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-sm text-heading mb-1">الاسم الكامل للشركة</label>
                    <input
                      type="text"
                      required
                      value={settingsDraft.site_full_name}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, site_full_name: e.target.value })}
                      className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-sm text-heading mb-1">الشعار اللفظي (Slogan)</label>
                    <input
                      type="text"
                      value={settingsDraft.slogan}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, slogan: e.target.value })}
                      className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-sm text-heading mb-1">شريط التنبيه العلوي</label>
                    <input
                      type="text"
                      value={settingsDraft.top_bar_badge}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, top_bar_badge: e.target.value })}
                      className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-sm text-heading mb-1">اسم الموقع بالإنجليزي (English Short Name)</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={settingsDraft.site_short_name_en}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, site_short_name_en: e.target.value })}
                      className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading text-left"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-sm text-heading mb-1">الاسم الكامل بالإنجليزي (English Full Name)</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={settingsDraft.site_full_name_en}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, site_full_name_en: e.target.value })}
                      className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading text-left"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-sm text-heading mb-1">الشعار اللفظي بالإنجليزي (English Slogan)</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={settingsDraft.slogan_en}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, slogan_en: e.target.value })}
                      className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading text-left"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-sm text-heading mb-1">شريط التنبيه العلوي بالإنجليزي</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={settingsDraft.top_bar_badge_en}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, top_bar_badge_en: e.target.value })}
                      className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading text-left"
                    />
                  </div>
                </div>

                <div className="mt-5 p-4 rounded-lg bg-surface border border-border">
                  <ImageUploadField
                    label="شعار الموقع (Logo) — ارفع صورة الشعار من جهازك أو اتركه فارغاً للشعار الهندسي الافتراضي"
                    value={settingsDraft.logo_url}
                    mediaList={overview.media}
                    allowClear
                    onChange={(url) => setSettingsDraft({ ...settingsDraft, logo_url: url })}
                    onUploaded={() => void loadOverview()}
                  />
                </div>
              </div>

              <div>
                <h2 className="font-title text-title-lg text-heading pb-3 border-b border-border mb-5">
                  أرقام التواصل وساعات العمل
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block font-label text-label-sm text-heading mb-1">رقم الهاتف الأساسي</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={settingsDraft.phone}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })}
                      className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading font-mono text-right"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-sm text-heading mb-1">رقم هاتف إضافي (اختياري)</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={settingsDraft.secondary_phone}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, secondary_phone: e.target.value })}
                      className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading font-mono text-right"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-sm text-heading mb-1">رقم الواتساب (بصيغة دولية مثل 966560469122)</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={settingsDraft.whatsapp}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsapp: e.target.value })}
                      className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading font-mono text-right"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-sm text-heading mb-1">البريد الإلكتروني</label>
                    <input
                      type="email"
                      dir="ltr"
                      value={settingsDraft.email}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })}
                      className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading font-mono text-right"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-sm text-heading mb-1">ساعات العمل (النص الكامل)</label>
                    <input
                      type="text"
                      value={settingsDraft.working_hours}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, working_hours: e.target.value })}
                      className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-sm text-heading mb-1">ساعات العمل (مختصر الفوتر)</label>
                    <input
                      type="text"
                      value={settingsDraft.working_hours_short}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, working_hours_short: e.target.value })}
                      className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-sm text-heading mb-1">حالة يوم الجمعة</label>
                    <input
                      type="text"
                      value={settingsDraft.friday_status}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, friday_status: e.target.value })}
                      className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-sm text-heading mb-1">العنوان / المدينة</label>
                    <input
                      type="text"
                      value={settingsDraft.address}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, address: e.target.value })}
                      className="w-full h-11 px-4 rounded-lg border border-border bg-white text-heading"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h2 className="font-title text-title-lg text-heading pb-3 border-b border-border mb-5">
                  روابط حسابات السوشيال ميديا
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { key: 'whatsapp', label: 'رابط واتساب (https://wa.me/...)' },
                    { key: 'instagram', label: 'رابط إنستغرام (Instagram)' },
                    { key: 'twitter', label: 'رابط منصة إكس (X / Twitter)' },
                    { key: 'snapchat', label: 'رابط سناب شات (Snapchat)' },
                    { key: 'tiktok', label: 'رابط تيك توك (TikTok)' },
                    { key: 'facebook', label: 'رابط فيسبوك (Facebook)' },
                    { key: 'youtube', label: 'رابط يوتيوب (YouTube)' },
                    { key: 'linkedin', label: 'رابط لينكدإن (LinkedIn)' },
                  ].map((item) => (
                    <div key={item.key}>
                      <label className="block font-label text-label-sm text-heading mb-1">{item.label}</label>
                      <input
                        type="url"
                        dir="ltr"
                        placeholder="https://..."
                        value={(settingsDraft.social_links as Record<string, string>)[item.key] || ''}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            social_links: {
                              ...settingsDraft.social_links,
                              [item.key]: e.target.value,
                            },
                          })
                        }
                        className="w-full h-10 px-3 rounded-lg border border-border bg-white text-heading font-mono text-label-sm text-left"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="font-title text-title-lg text-heading pb-3 border-b border-border mb-5">نصوص الفوتر والحقوق</h2>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block font-label text-label-sm text-heading mb-1">وصف الشركة في الفوتر</label>
                    <textarea
                      rows={2}
                      value={settingsDraft.footer_description}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, footer_description: e.target.value })}
                      className="w-full p-3 rounded-lg border border-border bg-white text-heading"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-label text-label-sm text-heading mb-1">نص حقوق النشر</label>
                      <input
                        type="text"
                        value={settingsDraft.copyright_text}
                        onChange={(e) => setSettingsDraft({ ...settingsDraft, copyright_text: e.target.value })}
                        className="w-full h-10 px-3 rounded-lg border border-border bg-white text-heading"
                      />
                    </div>
                    <div>
                      <label className="block font-label text-label-sm text-heading mb-1">نص التطوير</label>
                      <input
                        type="text"
                        value={settingsDraft.developer_credit}
                        onChange={(e) => setSettingsDraft({ ...settingsDraft, developer_credit: e.target.value })}
                        className="w-full h-10 px-3 rounded-lg border border-border bg-white text-heading"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-border flex justify-end">
                <button
                  type="submit"
                  className="h-12 px-10 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover transition-colors cursor-pointer"
                >
                  حفظ كافة الإعدادات والهوية
                </button>
              </div>
            </form>
          )}

          {/* ==================== TAB 9: ADMIN USERNAME & PASSWORD ==================== */}
          {activeTab === 'reviews' && (() => {
            const allRevs = overview.reviews || [];
            const approvedCount = allRevs.filter((r) => r.status === 'approved').length;
            const pendingCount = allRevs.filter((r) => r.status !== 'approved').length;
            const avg =
              allRevs.length > 0
                ? (allRevs.reduce((s, r) => s + Number(r.rating || 5), 0) / allRevs.length).toFixed(1)
                : '5.0';
            const visibleRevs = allRevs.filter((r) => {
              if (revFilter === 'pending') return r.status !== 'approved';
              if (revFilter === 'approved') return r.status === 'approved';
              return true;
            });

            return (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-white rounded-lg border border-border p-5">
                    <div className="font-label text-label-sm text-text">إجمالي التقييمات</div>
                    <div className="font-mono text-headline-md text-navy mt-1">{allRevs.length}</div>
                  </div>
                  <div className="bg-white rounded-lg border border-border p-5">
                    <div className="font-label text-label-sm text-text">بانتظار الموافقة</div>
                    <div className="font-mono text-headline-md text-amber-600 mt-1">{pendingCount}</div>
                  </div>
                  <div className="bg-white rounded-lg border border-border p-5">
                    <div className="font-label text-label-sm text-text">منشور بالموقع</div>
                    <div className="font-mono text-headline-md text-emerald-600 mt-1">{approvedCount}</div>
                  </div>
                  <div className="bg-white rounded-lg border border-border p-5">
                    <div className="font-label text-label-sm text-text">متوسط التقييم العام</div>
                    <div className="font-mono text-headline-md text-primary mt-1" dir="ltr">{avg} / 5</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: 'all' as const, label: `الكل (${allRevs.length})` },
                    { id: 'pending' as const, label: `بانتظار الموافقة (${pendingCount})` },
                    { id: 'approved' as const, label: `معتمد ومنشور (${approvedCount})` },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setRevFilter(f.id)}
                      className={`h-9 px-4 rounded-full font-label text-label-sm border transition-colors cursor-pointer ${
                        revFilter === f.id
                          ? 'bg-primary text-white border-primary'
                          : 'bg-white text-heading border-border hover:border-primary'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {visibleRevs.map((rev) => {
                    const isApproved = rev.status === 'approved';
                    return (
                      <div key={rev.id} className="bg-white rounded-lg border border-border p-5 flex flex-col justify-between gap-4">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-title text-title-md text-heading">{rev.customer_name}</div>
                              {rev.role_or_city && (
                                <div className="font-label text-label-sm text-text">{rev.role_or_city}</div>
                              )}
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full font-label text-label-sm shrink-0 ${
                                isApproved
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}
                            >
                              {isApproved ? 'منشور على الموقع' : 'بانتظار الموافقة'}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`w-4 h-4 ${
                                    star <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-border'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="font-mono text-label-sm text-text" dir="ltr">
                              {rev.created_at}
                            </span>
                          </div>

                          <p className="font-body text-body-md text-heading bg-surface rounded-lg p-3.5 border border-border">
                            &ldquo;{rev.comment}&rdquo;
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-border">
                          {isApproved ? (
                            <button
                              type="button"
                              onClick={async () => {
                                await fetch(`/api/admin/reviews/${rev.id}`, {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json' },
                                  credentials: 'include',
                                  body: JSON.stringify({ status: 'pending' }),
                                });
                                await syncAll('تم تعليق التقييم وإخفاؤه مؤقتاً');
                              }}
                              className="h-9 px-4 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-label text-label-sm hover:bg-amber-100 cursor-pointer"
                            >
                              إلغاء النشر
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={async () => {
                                await fetch(`/api/admin/reviews/${rev.id}`, {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json' },
                                  credentials: 'include',
                                  body: JSON.stringify({ status: 'approved' }),
                                });
                                await syncAll('تمت الموافقة ونشر التقييم على الموقع');
                              }}
                              className="h-9 px-5 rounded-full bg-emerald-600 text-white font-label text-label-sm hover:bg-emerald-700 cursor-pointer"
                            >
                              موافقة ونشر
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/reviews/${rev.id}`, {
                                method: 'DELETE',
                                credentials: 'include',
                              });
                              await syncAll('تم حذف التقييم نهائياً');
                            }}
                            className="h-9 px-4 rounded-full bg-red-50 text-red-600 font-label text-label-sm hover:bg-red-100 cursor-pointer"
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {visibleRevs.length === 0 && (
                    <div className="md:col-span-2 bg-white rounded-lg border border-border p-10 text-center text-text font-body">
                      لا توجد تقييمات في هذا التصنيف حالياً.
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {activeTab === 'account' && (
            <div className="bg-white rounded-lg border border-border p-6 lg:p-8 max-w-xl space-y-6">
              <h2 className="font-title text-title-lg text-heading pb-3 border-b border-border">
                تغيير اسم المستخدم وكلمة المرور
              </h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (newPassword && newPassword !== confirmPassword) {
                    showError('كلمة المرور الجديدة وتأكيدها غير متطابقين');
                    return;
                  }
                  const res = await fetch('/api/admin/account', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({
                      currentPassword,
                      newUsername,
                      newPassword,
                    }),
                  });
                  const json = (await res.json()) as { user?: { username: string }; error?: string };
                  if (!res.ok) {
                    showError(json.error || 'تعذر تحديث بيانات الدخول');
                  } else {
                    setAdminUsername(json.user?.username || newUsername);
                    setCurrentPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
                    showToast('تم تحديث اسم المستخدم وكلمة المرور بنجاح');
                  }
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block font-label text-label-md text-heading mb-1.5">
                    كلمة المرور الحالية <span className="text-primary">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    dir="ltr"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full h-11 px-4 rounded-lg border border-border bg-surface text-heading font-mono text-right focus:bg-white focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-heading mb-1.5">اسم المستخدم الجديد</label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="w-full h-11 px-4 rounded-lg border border-border bg-surface text-heading font-mono text-right focus:bg-white focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-heading mb-1.5">
                    كلمة المرور الجديدة <span className="text-text font-normal">(اتركها فارغة إذا لم ترد تغييرها)</span>
                  </label>
                  <input
                    type="password"
                    dir="ltr"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full h-11 px-4 rounded-lg border border-border bg-surface text-heading font-mono text-right focus:bg-white focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-heading mb-1.5">تأكيد كلمة المرور الجديدة</label>
                  <input
                    type="password"
                    dir="ltr"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full h-11 px-4 rounded-lg border border-border bg-surface text-heading font-mono text-right focus:bg-white focus:border-primary focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="h-11 px-8 rounded-full bg-primary text-white font-label text-label-md hover:bg-primary-hover transition-colors cursor-pointer"
                >
                  حفظ بيانات الدخول الجديدة
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function ServiceEditorCard({
  service,
  mediaList,
  onSave,
  onDelete,
  onMediaUploaded,
}: {
  service: ServiceItem;
  mediaList: MediaItem[];
  onSave: (updated: Partial<ServiceItem>) => Promise<void>;
  onDelete: () => Promise<void>;
  onMediaUploaded: () => void;
}) {
  const [title, setTitle] = useState(service.title);
  const [desc, setDesc] = useState(service.description);
  const [imageUrl, setImageUrl] = useState(service.image_url);
  const [active, setActive] = useState(Boolean(service.active));

  return (
    <div className="p-4 rounded-lg bg-surface border border-border space-y-3">
      <div className="flex items-center justify-between gap-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="flex-1 h-9 px-3 rounded-lg border border-border bg-white font-title text-label-md text-heading"
        />
        <button
          type="button"
          onClick={() => setActive((a) => !a)}
          className={`px-3 py-1 rounded-full font-label text-label-sm cursor-pointer ${
            active ? 'bg-primary/10 text-primary' : 'bg-white border border-border text-text'
          }`}
        >
          {active ? 'منشور' : 'مخفي'}
        </button>
      </div>
      <textarea
        rows={2}
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
        className="w-full p-2.5 rounded-lg border border-border bg-white font-body text-label-sm text-text"
      />
      <ImageUploadField
        label="صورة الخدمة"
        value={imageUrl}
        mediaList={mediaList}
        onChange={setImageUrl}
        onUploaded={onMediaUploaded}
      />
      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={() => void onSave({ title, description: desc, image_url: imageUrl, active: active ? 1 : 0 })}
          className="h-8 px-4 rounded-full bg-navy text-white font-label text-label-sm hover:bg-primary cursor-pointer"
        >
          حفظ
        </button>
        <button
          type="button"
          onClick={() => void onDelete()}
          className="h-8 px-4 rounded-full bg-red-50 text-red-600 font-label text-label-sm hover:bg-red-100 cursor-pointer"
        >
          حذف
        </button>
      </div>
    </div>
  );
}

function ProjectEditorCard({
  project,
  mediaList,
  onSave,
  onDelete,
  onMediaUploaded,
}: {
  project: ProjectItem;
  mediaList: MediaItem[];
  onSave: (updated: Partial<ProjectItem>) => Promise<void>;
  onDelete: () => Promise<void>;
  onMediaUploaded: () => void;
}) {
  const [title, setTitle] = useState(project.title);
  const [label, setLabel] = useState(project.label);
  const [description, setDescription] = useState(project.description);
  const [category, setCategory] = useState(project.category);
  const [imageUrl, setImageUrl] = useState(project.image_url);

  return (
    <div className="rounded-lg border border-border overflow-hidden bg-surface flex flex-col">
      <div className="p-4 space-y-2.5 flex-1">
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="w-full h-9 px-3 rounded-lg border border-border bg-white font-label text-label-sm text-primary"
        />
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full h-9 px-3 rounded-lg border border-border bg-white font-title text-label-md text-heading"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full h-9 px-3 rounded-lg border border-border bg-white font-label text-label-sm text-heading"
        >
          <option value="central">التكييف المركزي</option>
          <option value="cold">غرف التبريد والتجميد</option>
          <option value="duct">التهوية والدكت</option>
          <option value="electrical">أعمال الكهرباء</option>
          <option value="maint">الصيانة والتشغيل</option>
        </select>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full p-2.5 rounded-lg border border-border bg-white font-body text-label-sm text-text"
        />
        <ImageUploadField
          label="صورة المشروع"
          value={imageUrl}
          mediaList={mediaList}
          onChange={setImageUrl}
          onUploaded={onMediaUploaded}
        />
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => void onSave({ title, label, description, category, image_url: imageUrl })}
            className="h-8 px-4 rounded-full bg-navy text-white font-label text-label-sm hover:bg-primary cursor-pointer"
          >
            حفظ
          </button>
          <button
            type="button"
            onClick={() => void onDelete()}
            className="h-8 px-4 rounded-full bg-red-50 text-red-600 font-label text-label-sm hover:bg-red-100 cursor-pointer"
          >
            حذف
          </button>
        </div>
      </div>
    </div>
  );
}
