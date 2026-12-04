import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { hashPassword } from './auth.js';

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'manaratac-data')
  : path.resolve(process.cwd(), 'server', 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export const db = new DatabaseSync(path.join(DATA_DIR, 'portal.db'));

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS site_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    site_short_name TEXT NOT NULL,
    site_full_name TEXT NOT NULL,
    slogan TEXT NOT NULL,
    top_bar_badge TEXT NOT NULL,
    logo_url TEXT DEFAULT '',
    phone TEXT NOT NULL,
    secondary_phone TEXT DEFAULT '',
    whatsapp TEXT NOT NULL,
    email TEXT NOT NULL,
    address TEXT NOT NULL,
    working_hours TEXT NOT NULL,
    working_hours_short TEXT NOT NULL,
    friday_status TEXT NOT NULL,
    footer_description TEXT NOT NULL,
    copyright_text TEXT NOT NULL,
    developer_credit TEXT NOT NULL,
    hero_quote TEXT NOT NULL,
    hero_interval_ms INTEGER DEFAULT 5000,
    social_links_json TEXT NOT NULL,
    warranty_exec TEXT NOT NULL,
    warranty_visits TEXT NOT NULL,
    warranty_devices TEXT NOT NULL,
    warranty_excl TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS hero_backgrounds (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    subtitle TEXT DEFAULT '',
    image_url TEXT NOT NULL,
    active INTEGER DEFAULT 1,
    sort_order INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS pages (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    route TEXT NOT NULL,
    status TEXT DEFAULT 'منشور',
    title TEXT NOT NULL,
    badge TEXT NOT NULL,
    h1 TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    image_url TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL,
    category TEXT DEFAULT 'hvac',
    short_label TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    features_json TEXT DEFAULT '[]',
    image_url TEXT NOT NULL,
    active INTEGER DEFAULT 1,
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS technical_specs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    group_name TEXT NOT NULL,
    text TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    label TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    image_url TEXT NOT NULL,
    active INTEGER DEFAULT 1,
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS why_us_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS faqs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS media (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    label TEXT NOT NULL,
    filename TEXT NOT NULL,
    url TEXT NOT NULL,
    mime_type TEXT DEFAULT 'image/jpeg',
    size_bytes INTEGER DEFAULT 0,
    is_seed INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS service_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ref_code TEXT UNIQUE NOT NULL,
    type TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    company_name TEXT DEFAULT '',
    email TEXT DEFAULT '',
    city TEXT NOT NULL,
    district TEXT DEFAULT '',
    service TEXT NOT NULL,
    facility TEXT DEFAULT '',
    project_area TEXT DEFAULT '',
    preferred_date TEXT DEFAULT '',
    details TEXT DEFAULT '',
    attachments_json TEXT DEFAULT '[]',
    status TEXT DEFAULT 'طلب جديد',
    notes TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'جديد',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS customer_reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT NOT NULL,
    role_or_city TEXT DEFAULT '',
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL,
    customer_name_en TEXT DEFAULT '',
    role_or_city_en TEXT DEFAULT '',
    comment_en TEXT DEFAULT '',
    status TEXT DEFAULT 'pending',
    created_at TEXT DEFAULT (date('now'))
  );
`);

function ensureColumn(table: string, col: string, def: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
  if (!cols.some((c) => c.name === col)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`);
  }
}

// Add bilingual English columns cleanly
const settingsEnCols = [
  'site_short_name_en',
  'site_full_name_en',
  'slogan_en',
  'top_bar_badge_en',
  'address_en',
  'working_hours_en',
  'working_hours_short_en',
  'friday_status_en',
  'footer_description_en',
  'copyright_text_en',
  'developer_credit_en',
  'hero_quote_en',
  'warranty_exec_en',
  'warranty_visits_en',
  'warranty_devices_en',
  'warranty_excl_en',
];
for (const c of settingsEnCols) ensureColumn('site_settings', c, "TEXT DEFAULT ''");

for (const c of ['name_en', 'title_en', 'badge_en', 'h1_en', 'subtitle_en']) {
  ensureColumn('pages', c, "TEXT DEFAULT ''");
}
for (const c of ['short_label_en', 'title_en', 'description_en', 'features_en_json']) {
  ensureColumn('services', c, c === 'features_en_json' ? "TEXT DEFAULT '[]'" : "TEXT DEFAULT ''");
}
ensureColumn('technical_specs', 'text_en', "TEXT DEFAULT ''");
for (const c of ['title_en', 'label_en', 'description_en']) {
  ensureColumn('projects', c, "TEXT DEFAULT ''");
}
for (const c of ['title_en', 'description_en']) {
  ensureColumn('why_us_items', c, "TEXT DEFAULT ''");
}
for (const c of ['question_en', 'answer_en']) {
  ensureColumn('faqs', c, "TEXT DEFAULT ''");
}

export function seedDatabase(): void {
  // 1. Admin User
  const adminCount = (db.prepare('SELECT COUNT(*) as c FROM admin_users').get() as { c: number }).c;
  if (adminCount === 0) {
    db.prepare('INSERT INTO admin_users (username, password_hash) VALUES (?, ?)').run(
      'admin',
      hashPassword('Admin@2026')
    );
  }

  // 2. Site Settings
  const settingsCount = (db.prepare('SELECT COUNT(*) as c FROM site_settings').get() as { c: number }).c;
  if (settingsCount === 0) {
    const defaultSocial = {
      whatsapp: 'https://wa.me/966560469122',
      instagram: 'https://instagram.com',
      twitter: 'https://x.com',
      snapchat: '',
      tiktok: '',
      facebook: '',
      youtube: '',
      linkedin: '',
    };
    db.prepare(`
      INSERT INTO site_settings (
        id, site_short_name, site_full_name, slogan, top_bar_badge, logo_url,
        phone, secondary_phone, whatsapp, email, address, working_hours,
        working_hours_short, friday_status, footer_description, copyright_text,
        developer_credit, hero_quote, hero_interval_ms, social_links_json,
        warranty_exec, warranty_visits, warranty_devices, warranty_excl
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      1,
      'منارات الديرة',
      'منارات الديرة لأعمال التكييف والتهوية',
      'راحة تستحقها',
      'وضوح في الأسعار وجودة في التنفيذ',
      '/uploads/custom/company-logo.png',
      '+966569960005',
      '',
      '966560469122',
      'info@manaratac.com',
      'المملكة العربية السعودية - الرياض',
      'السبت - الخميس: 8 صباحاً - 6 مساءً',
      '8:00 ص – 6:00 م',
      'مغلق',
      '{{siteFullName}} والكهرباء — حلول متكاملة في التكييف المركزي وغرف التبريد وأعمال الدكت والكهرباء والصيانة.',
      'جميع الحقوق محفوظة لـ {{siteName}}.',
      'بوابة {{siteName}} الهندسية المتكاملة.',
      'نهتم بأدق تفاصيل التنفيذ من التأسيس وحتى الصيانة الدورية لراحة تدوم في كل مساحة.',
      5500,
      JSON.stringify(defaultSocial),
      'سنة كاملة من تاريخ الاستلام',
      'زيارتان مجانيتان خلال السنة الأولى',
      'حسب شروط الوكيل المعتمد',
      'لا يشمل الضمان الأعطال الناتجة عن سوء الاستخدام، أو عدم الالتزام بتشغيل الأنظمة وفق الإرشادات، أو تدخل أي جهة أخرى غير معتمدة في التعديل أو الإصلاح.'
    );
  }

  // Populate English settings defaults if blank
  const sRow = db.prepare('SELECT * FROM site_settings WHERE id = 1').get() as Record<string, string>;
  if (!sRow.site_short_name_en) {
    db.prepare(`
      UPDATE site_settings SET
        site_short_name_en = ?,
        site_full_name_en = ?,
        slogan_en = ?,
        top_bar_badge_en = ?,
        address_en = ?,
        working_hours_en = ?,
        working_hours_short_en = ?,
        friday_status_en = ?,
        footer_description_en = ?,
        copyright_text_en = ?,
        developer_credit_en = ?,
        hero_quote_en = ?,
        warranty_exec_en = ?,
        warranty_visits_en = ?,
        warranty_devices_en = ?,
        warranty_excl_en = ?
      WHERE id = 1
    `).run(
      'Manarat Al Dira',
      'Manarat Al Dira HVAC & Electrical',
      'Comfort You Deserve',
      'Transparent Pricing & Execution Quality',
      'Riyadh, Kingdom of Saudi Arabia',
      'Sat - Thu: 8:00 AM - 6:00 PM',
      '8:00 AM - 6:00 PM',
      'Closed',
      '{{siteFullNameEn}} — Integrated solutions in central air conditioning, cold rooms, ductwork, electrical works, and maintenance.',
      'All rights reserved to {{siteNameEn}}.',
      '{{siteNameEn}} Integrated Engineering Portal.',
      'We care for every detail from rough-in installation to preventive maintenance for lasting comfort in every space.',
      'One full year from handover date',
      'Two complimentary maintenance visits in year one',
      'Subject to authorized dealer terms',
      'Warranty excludes faults caused by misuse, failure to follow operating guidelines, or unauthorized third-party repairs or modifications.'
    );
  }

  // 3. Hero Backgrounds
  const heroBgCount = (db.prepare('SELECT COUNT(*) as c FROM hero_backgrounds').get() as { c: number }).c;
  if (heroBgCount === 0) {
    const insertBg = db.prepare(
      'INSERT INTO hero_backgrounds (title, subtitle, image_url, active, sort_order) VALUES (?, ?, ?, ?, ?)'
    );
    insertBg.run('أنظمة التكييف المركزي', 'جاهزية فنية متكاملة للمشاريع السكنية والتجارية', '/uploads/seed/team_hvac_crew.jpg', 1, 1);
    insertBg.run('تنفيذ وحدات التكييف المركزي', 'تركيب احترافي لوحدات الباكج والشيلر والمخفي', '/uploads/seed/service_central_ac.jpg', 1, 2);
    insertBg.run('أعمال مجاري الهواء والدكت', 'تصنيع وعزل حراري دقيق لمجاري الهواء', '/uploads/seed/service_ductwork.jpg', 1, 3);
    insertBg.run('غرف التبريد والتجميد التجارية', 'حلول تبريد متقدمة للمطاعم والمستودعات والمصانع', '/uploads/seed/service_cold_room.jpg', 1, 4);
  }

  // 4. Pages
  const pagesCount = (db.prepare('SELECT COUNT(*) as c FROM pages').get() as { c: number }).c;
  if (pagesCount === 0) {
    const insertPage = db.prepare(
      'INSERT INTO pages (id, name, route, status, title, badge, h1, subtitle, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    const seedPages = [
      ['home', 'الرئيسية', '/', 'منشور', '{{siteFullName}} | {{slogan}}', '{{siteFullName}}', 'حلول هندسية متكاملة لراحة تدوم وجودة تستحقها', 'نقدم في {{siteName}} حلولًا متكاملة في التكييف المركزي والتبريد والتهوية، بداية من التأسيس والتوريد والتركيب وحتى التشغيل والصيانة.', '/uploads/seed/team_hvac_crew.jpg'],
      ['about', 'من نحن', '/about', 'منشور', 'من نحن | {{siteFullName}}', '{{siteFullName}}', 'عن {{siteName}}', 'نجمع بين الهندسة المتقنة والالتزام بجودة التنفيذ لنقدم حلول تكييف وتبريد وتهوية تدوم وتمنحك {{slogan}}.', '/uploads/seed/team_hvac_crew.jpg'],
      ['services', 'خدماتنا', '/services', 'منشور', 'خدماتنا | {{siteFullName}}', 'الخدمات الهندسية المتكاملة', 'خدماتنا المتخصصة', 'ننفذ مشاريع التكييف المركزي وغرف التبريد والتهوية والدكت، ونقدم خدمات الصيانة والتشغيل للمشاريع السكنية والتجارية والصناعية.', '/uploads/seed/service_central_ac.jpg'],
      ['electrical', 'أعمال الكهرباء', '/electrical', 'منشور', 'أعمال الكهرباء | {{siteName}}', 'قسم الأعمال الكهربائية', 'أعمال الكهرباء والتأسيس والتمديدات', 'تأسيس وتنفيذ الشبكات الكهربائية للمباني السكنية والتجارية والصناعية وتجهيز لوحات التوزيع وأنظمة الحماية وتغذية التكييف وفق أعلى معايير السلامة.', '/uploads/seed/service_electrical.jpg'],
      ['service-detail', 'تفاصيل الخدمة', '/service-detail', 'منشور', 'تفاصيل الخدمة والمواصفات الفنية | {{siteName}}', 'تفاصيل الخدمة والمواصفات الفنية', 'أعمال التهوية ومجاري الهواء (الدكت)', 'تصنيع وتركيب مجاري الهواء وتنفيذ أنظمة التهوية والشفط وتجديد الهواء بعناية في توزيع المخارج وإحكام الوصلات وجودة العزل.', '/uploads/seed/service_ductwork.jpg'],
      ['projects', 'مشاريعنا', '/projects', 'منشور', 'مشاريعنا ونماذج الأعمال | {{siteName}}', 'معرض الأعمال والنماذج', 'مشاريعنا ونماذج من الأعمال', 'نماذج توضيحية ومرجعية لأعمال التكييف المركزي وغرف التبريد ومجاري الهواء، مع تمييز الصور التوضيحية عن المشاريع الميدانية.', '/uploads/seed/sectors_collage.jpg'],
      ['warranty', 'الضمان والصيانة', '/warranty', 'منشور', 'الضمان وخدمات ما بعد البيع | {{siteName}}', 'سياسة الضمان وخدمات ما بعد البيع', 'تنفيذٌ موثوق، ودعمٌ بعد التسليم', 'نوضح لك نطاق الضمان والصيانة ونتابع معك عند التسليم وما بعده وفق البنود المعتمدة.', '/uploads/seed/saudi_home_interior.jpg'],
      ['request', 'تقديم طلب خدمة', '/request', 'منشور', 'طلب خدمة أو عرض سعر | {{siteName}}', 'بوابة الطلبات السريعة', 'قدّم طلبك الهندسي أو الفني', 'اختر نوع الطلب المناسب لمشروعك، وسيصلك رقم مرجعي فوري لمتابعة حالة التنفيذ والتواصل المباشر مع الفريق الفني.', '/uploads/seed/hero_hvac_tech.jpg'],
      ['track', 'متابعة الطلب', '/track', 'منشور', 'تتبع حالة الطلب | {{siteName}}', 'متابعة حالة الطلب', 'تتبّع طلبك خطوة بخطوة', 'أدخل الرقم المرجعي ورقم الجوال المسجل للاطلاع على المرحلة الحالية لطلبك ومواعيد المعاينة أو التنفيذ.', '/uploads/seed/tech_vertical_outdoor.jpg'],
      ['contact', 'تواصل معنا', '/contact', 'منشور', 'تواصل معنا | {{siteFullName}}', 'قنوات التواصل المعتمدة', 'تواصل مع فريق {{siteName}}', 'نستقبل استفساراتكم ومشاريعكم السكنية والتجارية والصناعية خلال ساعات العمل المعتمدة، مع سرعة استجابة عبر الهاتف والواتساب.', '/uploads/seed/final_cta_hvac.jpg'],
    ];
    for (const p of seedPages) insertPage.run(...p);
  }

  // Populate English fields for pages if empty
  const pagesEnMap: Record<string, [string, string, string, string, string]> = {
    home: ['Home', '{{siteFullNameEn}} | {{sloganEn}}', '{{siteFullNameEn}}', 'Integrated Engineering Solutions for Lasting Comfort & Quality', 'At {{siteNameEn}}, we deliver complete central air conditioning, refrigeration, ventilation, and electrical solutions from design and supply to installation and maintenance.'],
    about: ['About Us', 'About Us | {{siteFullNameEn}}', '{{siteFullNameEn}}', 'About {{siteNameEn}}', 'We combine precision engineering with reliable execution to deliver HVAC, refrigeration, and electrical systems built to last.'],
    services: ['Services', 'Services | {{siteFullNameEn}}', 'Integrated Engineering Services', 'Our Specialized Services', 'We execute central AC, cold storage rooms, ductwork, ventilation, and preventive maintenance for residential, commercial, and industrial projects.'],
    electrical: ['Electrical Works', 'Electrical Works | {{siteNameEn}}', 'Electrical Engineering Division', 'Electrical Systems, Cabling & Panels', 'Complete electrical network installation for residential, commercial, and industrial buildings, including distribution panels, protection systems, and HVAC power feeds.'],
    'service-detail': ['Service Details', 'Service Details & Technical Specs | {{siteNameEn}}', 'Technical Specifications', 'Ventilation & Air Ductwork Systems', 'Fabrication and installation of air ducts, exhaust hoods, and fresh air systems with precision air balancing and full thermal insulation.'],
    projects: ['Projects', 'Projects & Portfolio | {{siteNameEn}}', 'Portfolio & Reference Models', 'Our Projects & Reference Models', 'Reference models and field installations for central AC, cold rooms, ductwork, and electrical distribution systems.'],
    warranty: ['Warranty', 'Warranty & After-Sales | {{siteNameEn}}', 'Warranty & After-Sales Policy', 'Reliable Execution & Post-Handover Support', 'Clear warranty terms and scheduled preventive maintenance visits following project handover.'],
    request: ['Request Quote', 'Request Service or Quote | {{siteNameEn}}', 'Quick Service Portal', 'Submit Your Engineering or Service Request', 'Choose the request type tailored to your project and receive an instant reference code to track execution live.'],
    track: ['Track Order', 'Track Order Status | {{siteNameEn}}', 'Live Order Tracking', 'Track Your Request Step by Step', 'Enter your reference number and registered phone number to view the current stage, site inspection, and execution updates.'],
    contact: ['Contact Us', 'Contact Us | {{siteFullNameEn}}', 'Official Contact Channels', 'Contact the {{siteNameEn}} Team', 'We welcome your residential, commercial, and industrial inquiries during official business hours with prompt phone and WhatsApp response.'],
  };
  const updPageEn = db.prepare('UPDATE pages SET name_en = ?, title_en = ?, badge_en = ?, h1_en = ?, subtitle_en = ? WHERE id = ? AND (name_en IS NULL OR name_en = \'\')');
  for (const [id, vals] of Object.entries(pagesEnMap)) {
    updPageEn.run(...vals, id);
  }

  // 5. Services
  const servicesCount = (db.prepare('SELECT COUNT(*) as c FROM services').get() as { c: number }).c;
  if (servicesCount === 0) {
    const insertService = db.prepare(
      'INSERT INTO services (slug, category, short_label, title, description, features_json, image_url, active, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    insertService.run('central-ac', 'hvac', '01 · التكييف المركزي', 'التكييف المركزي', 'تنفيذ وتأسيس وتركيب أنظمة التكييف المركزي والمخفي للمشاريع السكنية والتجارية من مرحلة التأسيس وحتى التشغيل.', JSON.stringify(['تركيب وحدات التكييف المركزي والمخفي (باكج / شيلر / كونسيلد)', 'توزيع مخارج الهواء بدقة هندسية وتوازن حراري', 'الفحص والتشغيل والمتابعة بعد التسليم']), '/uploads/seed/service_central_ac.jpg', 1, 1);
    insertService.run('cold-rooms', 'hvac', '02 · غرف التبريد والتجميد', 'غرف التبريد والتجميد', 'تصميم وتنفيذ غرف التبريد والتجميد للمطاعم والمستودعات والمحلات التجارية والمصانع وتوريد الألواح العازلة.', JSON.stringify(['توريد وتركيب وحدات التبريد وأبواب الغرف المعزولة', 'تركيب ألواح العزل الحراري (ساندوتش بانل) بمختلف السماكات', 'صيانة وحدات التبريد ومعالجة الأعطال وضبط الثرموستات']), '/uploads/seed/service_cold_room.jpg', 1, 2);
    insertService.run('duct-ventilation', 'hvac', '03 · التهوية والدكت', 'التهوية والدكت', 'تصنيع وتركيب مجاري الهواء (الدكت) وهود المطابخ ومراوح الشفط وتجديد الهواء بعناية في العزل وإحكام الوصلات.', JSON.stringify(['تركيب هود المطاعم والمطابخ وأنظمة سحب الروائح والدهون', 'مراوح الشفط وتجديد الهواء وأنظمة الهواء النقي', 'العزل الحراري الداخلي والخارجي وفق المواصفات الهندسية']), '/uploads/seed/service_ductwork.jpg', 1, 3);
    insertService.run('maintenance', 'hvac', '04 · الصيانة والتشغيل', 'الصيانة والتشغيل', 'صيانة جميع أنواع المكيفات وأنظمة التبريد والتهوية وتنظيف الوحدات وفحص الأعطال وعقود الصيانة الدورية.', JSON.stringify(['تنظيف وغسيل وفحص وحدات التكييف المركزية والمخفية', 'معالجة ضعف التبريد وفحص ضغوط الفريون وتوازن الهواء', 'عقود الصيانة الدورية والسنوية للمنازل والمنشآت']), '/uploads/seed/service_maintenance.jpg', 1, 4);
    insertService.run('electrical-cabling', 'electrical', '01 · التأسيس والتمديدات', 'تمديد الكابلات والشبكات الداخلية', 'تأسيس المسارات والمواسير وتمديد الكابلات والأسلاك الكهربائية للمشاريع السكنية والتجارية بدقة وتنظيم.', JSON.stringify(['تمديد خطوط الإنارة والأفياش وفق المخطط المعتمد', 'توزيع الأحمال وتوازن الفازات بدقة هندسية']), '/uploads/seed/elec_cabling.jpg', 1, 5);
    insertService.run('electrical-panels', 'electrical', '02 · لوحات التوزيع', 'تجميع وتركيب لوحات التوزيع والحماية', 'تركيب اللوحات الرئيسية والفرعية والقواطع الأوتوماتيكية وأنظمة الحماية من التسرب الأرضي وارتفاع الأحمال.', JSON.stringify(['ترتيب وترقيم القواطع لسهولة الصيانة الدورية', 'تأسيس منظومة التأريض المعتمدة وفق معايير السلامة']), '/uploads/seed/elec_hvac_power.jpg', 1, 6);
    insertService.run('electrical-hvac-power', 'electrical', '03 · تغذية التكييف والتبريد', 'تأسيس الطاقة لوحدات التكييف والتهوية', 'تمديد خطوط الطاقة المخصصة لوحدات التكييف المركزي، الباكج، الشيلر، وغرف التبريد مع قواطع العزل الخارجية.', JSON.stringify(['مقاسات كابلات مطابقة لقدرة الماكينات والأحمال', 'تركيب قواطع عزل مقاومة للعوامل الجوية والرطوبة']), '/uploads/seed/service_electrical.jpg', 1, 7);
    insertService.run('electrical-maintenance', 'electrical', '04 · الفحص والصيانة', 'كشف الأعطال والصيانة الكهربائية', 'فحص التوصيلات، معالجة الأحمال الزائدة، واستبدال القواطع التالفة مع اختبارات العزل والسلامة قبل التشغيل.', JSON.stringify(['قياس الأحمال والتيار بأجهزة فحص رقمية دقيقة', 'تحديث اللوحات القديمة ورفع كفاءة الأمان الكهربائي']), '/uploads/seed/elec_testing.jpg', 1, 8);
  }

  // Upgrade default electrical service images to dedicated per-card photographs if still on old generic defaults
  db.prepare("UPDATE services SET image_url = ? WHERE slug = 'electrical-cabling' AND image_url = '/uploads/seed/service_electrical.jpg'").run('/uploads/seed/elec_cabling.jpg');
  db.prepare("UPDATE services SET image_url = ? WHERE slug = 'electrical-panels' AND image_url = '/uploads/seed/service_electrical.jpg'").run('/uploads/seed/elec_hvac_power.jpg');
  db.prepare("UPDATE services SET image_url = ? WHERE slug = 'electrical-hvac-power' AND image_url = '/uploads/seed/tech_vertical_outdoor.jpg'").run('/uploads/seed/service_electrical.jpg');
  db.prepare("UPDATE services SET image_url = ? WHERE slug = 'electrical-maintenance' AND image_url = '/uploads/seed/service_maintenance.jpg'").run('/uploads/seed/elec_testing.jpg');

  const servicesEnMap: Record<string, [string, string, string, string[]]> = {
    'central-ac': ['01 · Central HVAC', 'Central Air Conditioning', 'Design, supply, and installation of central and concealed ducted AC systems for residential and commercial projects from rough-in to commissioning.', ['Packaged, chiller, and concealed ducted unit installation', 'Precision air grille distribution and thermal balancing', 'Full commissioning, testing, and post-handover follow-up']],
    'cold-rooms': ['02 · Cold Storage', 'Cold Rooms & Freezers', 'Custom engineering and installation of cold storage and freezer rooms for restaurants, warehouses, retail, and factories.', ['Supply & installation of condensing units and insulated doors', 'Insulated sandwich panel assembly in all thicknesses', 'Refrigeration servicing, fault diagnostics, and thermostat calibration']],
    'duct-ventilation': ['03 · Duct & Ventilation', 'Ductwork & Ventilation', 'Fabrication and installation of galvanized air ducts, commercial kitchen exhaust hoods, and fresh air renewal systems.', ['Stainless steel kitchen hoods and grease extraction systems', 'Exhaust fans, fresh air supply, and air-change balancing', 'Internal & external thermal insulation to engineering standards']],
    maintenance: ['04 · Maintenance', 'Maintenance & Operations', 'Comprehensive preventive maintenance, coil cleaning, refrigerant diagnostics, and annual contracts for all HVAC & refrigeration systems.', ['Deep cleaning and inspection of central & concealed units', 'Cooling recovery, refrigerant pressure & airflow testing', 'Annual preventive maintenance contracts for homes & facilities']],
    'electrical-cabling': ['01 · Rough-In & Cabling', 'Internal Cabling & Conduits', 'Structured routing of electrical conduits and heavy-duty cabling for residential and commercial developments.', ['Lighting and power outlet wiring per approved drawings', 'Balanced three-phase load distribution']],
    'electrical-panels': ['02 · Distribution Panels', 'Distribution Boards & Protection', 'Assembly and installation of main and sub-distribution boards, circuit breakers, earth leakage protection, and grounding.', ['Labeled and numbered breakers for effortless maintenance', 'Certified earthing and surge protection systems']],
    'electrical-hvac-power': ['03 · HVAC Power Feeds', 'Dedicated Power for HVAC & Chillers', 'Heavy-duty power lines for packaged units, chillers, cold rooms, and ventilation fans with weatherproof isolators.', ['Cable sizing matched strictly to unit ampacity & load', 'IP-rated outdoor isolator switches for harsh climates']],
    'electrical-maintenance': ['04 · Testing & Repair', 'Electrical Fault Diagnostics & Upkeep', 'Load measurement, breaker replacement, thermal inspection, and insulation resistance testing before startup.', ['Digital clamp-meter load & phase imbalance diagnostics', 'Panel upgrades for enhanced electrical safety']],
  };
  const updSrvEn = db.prepare('UPDATE services SET short_label_en = ?, title_en = ?, description_en = ?, features_en_json = ? WHERE slug = ? AND (title_en IS NULL OR title_en = \'\')');
  for (const [slug, [sl, t, d, feats]] of Object.entries(servicesEnMap)) {
    updSrvEn.run(sl, t, d, JSON.stringify(feats), slug);
  }

  // 6. Technical Specs
  const specsCount = (db.prepare('SELECT COUNT(*) as c FROM technical_specs').get() as { c: number }).c;
  if (specsCount === 0) {
    const insertSpec = db.prepare('INSERT INTO technical_specs (group_name, text, text_en, sort_order) VALUES (?, ?, ?, ?)');
    const ductSpecs: Array<[string, string]> = [
      ['اختيار نوع الصاج المناسب لمتطلبات المشروع.', 'Selecting the proper galvanized steel gauge for project requirements.'],
      ['توزيع مخارج الهواء حسب حجم الماكينة والتصميم الفني.', 'Distributing air diffusers according to unit capacity and airflow design.'],
      ['إحكام الوصلات باستخدام مواد مناسبة لمنع تسرب الهواء.', 'Sealing duct joints with approved mastic and tape to prevent air leakage.'],
      ['مراعاة المسافات بين الدكت والجدران.', 'Maintaining proper clearances between ductwork and structural walls.'],
      ['تركيب الوصلات القماشية المرنة للحد من انتقال الاهتزازات.', 'Installing flexible canvas connectors to isolate equipment vibration.'],
      ['العزل الحراري الداخلي والخارجي لمجاري الهواء.', 'Applying internal acoustic and external thermal duct insulation.'],
      ['تجهيز خطوط تصريف المياه.', 'Installing sloped and trapped condensate drainage lines.'],
      ['فحص الأنظمة قبل التشغيل.', 'Testing airflow, pressure, and controls prior to commissioning.'],
    ];
    ductSpecs.forEach(([ar, en], i) => insertSpec.run('duct', ar, en, i + 1));

    const elecSpecs: Array<[string, string]> = [
      ['اختيار مقاطع الكابلات المناسبة للأحمال الفعلية.', 'Sizing electrical cable cross-sections accurately for actual loads.'],
      ['توزيع الأحمال الكهربائية وتوازن الفازات بدقة.', 'Balancing electrical loads across three phases with precision.'],
      ['تركيب قواطع حماية متوافقة مع كل دائرة كهربائية.', 'Installing rated circuit breakers matched to every branch circuit.'],
      ['تأسيس منظومة التأريض وفق معايير السلامة المعتمدة.', 'Implementing certified grounding systems to safety codes.'],
      ['ترقيم الدوائر داخل لوحات التوزيع لتسهيل الصيانة.', 'Labeling and numbering every circuit inside distribution boards.'],
      ['عزل التوصيلات الخارجية ضد الرطوبة والحرارة.', 'Weatherproofing outdoor terminations against heat and moisture.'],
      ['فصل خطوط التكييف المركزي والمعدات بقواطع مستقلة.', 'Dedicating independent isolators and breakers for HVAC equipment.'],
      ['فحص العزل والتيار واختبار الدوائر قبل التشغيل.', 'Performing insulation resistance and continuity tests prior to energization.'],
    ];
    elecSpecs.forEach(([ar, en], i) => insertSpec.run('electrical', ar, en, i + 1));
  } else {
    // Ensure English text is populated on existing specs and clean Canvas -> Arabic
    db.prepare("UPDATE technical_specs SET text = 'تركيب الوصلات القماشية المرنة للحد من انتقال الاهتزازات.' WHERE text LIKE '%Canvas%'").run();
    const allSpecs = db.prepare('SELECT id, group_name, sort_order, text_en FROM technical_specs').all() as Array<{ id: number; group_name: string; sort_order: number; text_en: string }>;
    const ductEn = [
      'Selecting the proper galvanized steel gauge for project requirements.',
      'Distributing air diffusers according to unit capacity and airflow design.',
      'Sealing duct joints with approved mastic and tape to prevent air leakage.',
      'Maintaining proper clearances between ductwork and structural walls.',
      'Installing flexible canvas connectors to isolate equipment vibration.',
      'Applying internal acoustic and external thermal duct insulation.',
      'Installing sloped and trapped condensate drainage lines.',
      'Testing airflow, pressure, and controls prior to commissioning.',
    ];
    const elecEn = [
      'Sizing electrical cable cross-sections accurately for actual loads.',
      'Balancing electrical loads across three phases with precision.',
      'Installing rated circuit breakers matched to every branch circuit.',
      'Implementing certified grounding systems to safety codes.',
      'Labeling and numbering every circuit inside distribution boards.',
      'Weatherproofing outdoor terminations against heat and moisture.',
      'Dedicating independent isolators and breakers for HVAC equipment.',
      'Performing insulation resistance and continuity tests prior to energization.',
    ];
    const updSpec = db.prepare('UPDATE technical_specs SET text_en = ? WHERE id = ?');
    for (const sp of allSpecs) {
      if (!sp.text_en) {
        const list = sp.group_name === 'duct' ? ductEn : elecEn;
        const txt = list[(sp.sort_order - 1) % list.length] || '';
        updSpec.run(txt, sp.id);
      }
    }
  }

  // 7. Projects
  const projCount = (db.prepare('SELECT COUNT(*) as c FROM projects').get() as { c: number }).c;
  if (projCount === 0) {
    const insertProj = db.prepare(
      'INSERT INTO projects (title, label, description, category, image_url, active, sort_order, title_en, label_en, description_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    insertProj.run('تصور لنظام تكييف مركزي', 'صورة توضيحية · التكييف المركزي', 'نموذج توضيحي لتأسيس وتنفيذ وحدات التكييف المركزي والمخفي للمشاريع السكنية والتجارية.', 'central', '/uploads/seed/service_central_ac.jpg', 1, 1, 'Central HVAC System Concept', 'Illustrative · Central HVAC', 'Illustrative model for central and concealed air conditioning systems for residential and commercial facilities.');
    insertProj.run('تصور لغرفة تبريد لمنشأة', 'صورة مرجعية · غرف التبريد', 'نموذج مرجعي لغرفة تبريد بألواح عازلة وأبواب متعددة ووحدات تبريد تجارية.', 'cold', '/uploads/seed/service_cold_room.jpg', 1, 2, 'Commercial Cold Room Setup', 'Reference · Cold Storage', 'Reference model of an insulated cold room featuring sandwich panels and commercial condensing units.');
    insertProj.run('أعمال مجاري الهواء (الدكت)', 'أعمال التهوية والدكت', 'تصنيع وتركيب مجاري الهواء والعزل الحراري وتوزيع المخارج وفق المواصفات الهندسية.', 'duct', '/uploads/seed/service_ductwork.jpg', 1, 3, 'Air Ductwork & Ventilation', 'Ventilation & Ductwork', 'Custom ductwork fabrication, thermal insulation, and balanced air diffuser installation.');
    insertProj.run('تأسيس لوحات التوزيع والطاقة', 'أعمال الكهرباء والربط', 'تجهيز لوحات التوزيع الرئيسية والفرعية وتغذية وحدات التكييف المركزي بقواطع حماية مستقلة.', 'electrical', '/uploads/seed/service_electrical.jpg', 1, 4, 'Electrical Distribution Panels', 'Electrical & Power Integration', 'Main and sub-distribution panel assembly with dedicated breakers and protection for HVAC loads.');
    insertProj.run('عقد صيانة وقائية لمبنى إداري', 'الصيانة والتشغيل', 'برنامج صيانة دورية وفحص شامل لوحدات الباكج والدكت وضمان استقرار الأداء الحراري.', 'maint', '/uploads/seed/service_maintenance.jpg', 1, 5, 'Preventive Maintenance Program', 'Maintenance & Operations', 'Scheduled preventive maintenance and diagnostics for packaged rooftop units and air distribution.');
  } else {
    const projEn: Array<[string, string, string, string]> = [
      ['central', 'Central HVAC System Concept', 'Illustrative · Central HVAC', 'Illustrative model for central and concealed air conditioning systems for residential and commercial facilities.'],
      ['cold', 'Commercial Cold Room Setup', 'Reference · Cold Storage', 'Reference model of an insulated cold room featuring sandwich panels and commercial condensing units.'],
      ['duct', 'Air Ductwork & Ventilation', 'Ventilation & Ductwork', 'Custom ductwork fabrication, thermal insulation, and balanced air diffuser installation.'],
      ['electrical', 'Electrical Distribution Panels', 'Electrical & Power Integration', 'Main and sub-distribution panel assembly with dedicated breakers and protection for HVAC loads.'],
      ['maint', 'Preventive Maintenance Program', 'Maintenance & Operations', 'Scheduled preventive maintenance and diagnostics for packaged rooftop units and air distribution.'],
    ];
    const updPrjEn = db.prepare("UPDATE projects SET title_en = ?, label_en = ?, description_en = ? WHERE category = ? AND (title_en IS NULL OR title_en = '')");
    for (const [cat, t, l, d] of projEn) updPrjEn.run(t, l, d, cat);
  }

  // 8. Why Us Items
  const whyCount = (db.prepare('SELECT COUNT(*) as c FROM why_us_items').get() as { c: number }).c;
  if (whyCount === 0) {
    const insertWhy = db.prepare('INSERT INTO why_us_items (title, description, title_en, description_en, sort_order) VALUES (?, ?, ?, ?, ?)');
    insertWhy.run('فريق فني متخصص', 'كفاءات فنية وهندسية مدربة لتنفيذ أعمال التكييف والتبريد والتهوية بدقة واحترافية.', 'Specialized Engineering Team', 'Trained technicians and engineers executing HVAC, refrigeration, and electrical systems with precision.', 1);
    insertWhy.run('حلول هندسية مناسبة لكل مشروع', 'دراسة متطلبات المساحة والموقع لاختيار الأنظمة والمخارج الأكثر كفاءة.', 'Tailored Engineering Solutions', 'Thorough heat-load and site analysis to select the most efficient units and air distribution.', 2);
    insertWhy.run('أسعار تنافسية ووضوح في التعامل', 'عروض أسعار مفصلة وشفافة توضح نطاق العمل والمواصفات قبل بدء التنفيذ.', 'Transparent & Competitive Pricing', 'Detailed, itemized proposals clarifying scope and technical specs before execution starts.', 3);
    insertWhy.run('اهتمام بجودة التركيب والعزل', 'إحكام الوصلات والعزل الحراري وتوزيع الهواء المتوازن والفحص الشامل قبل التسليم.', 'Precision Installation & Insulation', 'Airtight sealing, full thermal insulation, balanced airflow, and full pre-handover testing.', 4);
    insertWhy.run('ضمان سنة وزيارتا صيانة مجاناً', 'ضمان على أعمال التنفيذ لمدة سنة مع زيارتين مجانيتين للصيانة خلال السنة الأولى.', '1-Year Warranty & 2 Free Visits', 'One-year execution warranty plus two complimentary preventive maintenance visits during year one.', 5);
  } else {
    const whyEn: Array<[number, string, string]> = [
      [1, 'Specialized Engineering Team', 'Trained technicians and engineers executing HVAC, refrigeration, and electrical systems with precision.'],
      [2, 'Tailored Engineering Solutions', 'Thorough heat-load and site analysis to select the most efficient units and air distribution.'],
      [3, 'Transparent & Competitive Pricing', 'Detailed, itemized proposals clarifying scope and technical specs before execution starts.'],
      [4, 'Precision Installation & Insulation', 'Airtight sealing, full thermal insulation, balanced airflow, and full pre-handover testing.'],
      [5, '1-Year Warranty & 2 Free Visits', 'One-year execution warranty plus two complimentary preventive maintenance visits during year one.'],
    ];
    const updWhyEn = db.prepare("UPDATE why_us_items SET title_en = ?, description_en = ? WHERE sort_order = ? AND (title_en IS NULL OR title_en = '')");
    for (const [ord, t, d] of whyEn) updWhyEn.run(t, d, ord);
  }

  // 9. FAQs
  const faqCount = (db.prepare('SELECT COUNT(*) as c FROM faqs').get() as { c: number }).c;
  if (faqCount === 0) {
    const insertFaq = db.prepare('INSERT INTO faqs (question, answer, question_en, answer_en, sort_order) VALUES (?, ?, ?, ?, ?)');
    insertFaq.run('ما الخدمات التي تقدمها {{siteName}}؟', 'نقدم خدمات التكييف المركزي والمخفي، تصميم وتنفيذ غرف التبريد والتجميد، أعمال التهوية ومجاري الهواء (الدكت)، وأعمال الكهرباء والتأسيس، وخدمات الصيانة والتشغيل.', 'What services does {{siteNameEn}} provide?', 'We provide central and concealed air conditioning, cold storage & freezer rooms, ductwork & ventilation, electrical rough-in & panel installation, and preventive maintenance.', 1);
    insertFaq.run('ما مدة ضمان أعمال التنفيذ؟', 'نوفر ضمانًا لمدة سنة على أعمال التنفيذ من تاريخ الاستلام، بالإضافة إلى زيارتين مجانيتين للصيانة خلال السنة الأولى وفق شروط الضمان.', 'What is the workmanship warranty period?', 'We provide a full 1-year workmanship warranty from handover date, including two complimentary maintenance visits during the first year.', 2);
    insertFaq.run('هل يمكن إرسال المخططات والصور قبل المعاينة؟', 'نعم، يسعدنا استقبال المخططات الهندسية وصور الموقع مسبقًا لدراسة الاحتياجات الفنية وتقديم التصور المبدئي قبل المعاينة الميدانية.', 'Can I send architectural drawings or site photos beforehand?', 'Yes, we gladly review CAD drawings and site photos in advance to prepare an initial technical assessment before the site visit.', 3);
    insertFaq.run('هل تقدمون حلولًا للمشاريع التجارية والصناعية؟', 'نعم، نخدم المطاعم والمصانع والمستودعات والمراكز التجارية بأنظمة التكييف والتهوية المركزية وهود المطابخ وغرف التبريد والتجميد والأعمال الكهربائية.', 'Do you serve commercial and industrial projects?', 'Yes, we serve restaurants, factories, warehouses, and malls with central HVAC, kitchen exhaust hoods, cold storage, and electrical power systems.', 4);
  } else {
    const faqEn: Array<[number, string, string]> = [
      [1, 'What services does {{siteNameEn}} provide?', 'We provide central and concealed air conditioning, cold storage & freezer rooms, ductwork & ventilation, electrical rough-in & panel installation, and preventive maintenance.'],
      [2, 'What is the workmanship warranty period?', 'We provide a full 1-year workmanship warranty from handover date, including two complimentary maintenance visits during the first year.'],
      [3, 'Can I send architectural drawings or site photos beforehand?', 'Yes, we gladly review CAD drawings and site photos in advance to prepare an initial technical assessment before the site visit.'],
      [4, 'Do you serve commercial and industrial projects?', 'Yes, we serve restaurants, factories, warehouses, and malls with central HVAC, kitchen exhaust hoods, cold storage, and electrical power systems.'],
    ];
    const updFaqEn = db.prepare("UPDATE faqs SET question_en = ?, answer_en = ? WHERE sort_order = ? AND (question_en IS NULL OR question_en = '')");
    for (const [ord, q, a] of faqEn) updFaqEn.run(q, a, ord);
  }

  // 10. Media Library Seed
  const mediaCount = (db.prepare('SELECT COUNT(*) as c FROM media').get() as { c: number }).c;
  if (mediaCount === 0) {
    const insertMedia = db.prepare(
      'INSERT INTO media (label, filename, url, mime_type, size_bytes, is_seed) VALUES (?, ?, ?, ?, ?, 1)'
    );
    const seedMediaList = [
      ['وحدات التكييف (الرئيسية)', 'team_hvac_crew.jpg', '/uploads/seed/team_hvac_crew.jpg'],
      ['بوابة الطلبات', 'hero_hvac_tech.jpg', '/uploads/seed/hero_hvac_tech.jpg'],
      ['التكييف المركزي', 'service_central_ac.jpg', '/uploads/seed/service_central_ac.jpg'],
      ['أعمال الدكت والتهوية', 'service_ductwork.jpg', '/uploads/seed/service_ductwork.jpg'],
      ['غرف التبريد والتجميد', 'service_cold_room.jpg', '/uploads/seed/service_cold_room.jpg'],
      ['الصيانة والتشغيل', 'service_maintenance.jpg', '/uploads/seed/service_maintenance.jpg'],
      ['أعمال الكهرباء', 'service_electrical.jpg', '/uploads/seed/service_electrical.jpg'],
      ['القطاعات والمشاريع', 'sectors_collage.jpg', '/uploads/seed/sectors_collage.jpg'],
      ['صفحة الضمان', 'saudi_home_interior.jpg', '/uploads/seed/saudi_home_interior.jpg'],
      ['الفلل والمباني السكنية', 'tech_vertical_outdoor.jpg', '/uploads/seed/tech_vertical_outdoor.jpg'],
      ['فنيو الصيانة والفحص', 'final_cta_hvac.jpg', '/uploads/seed/final_cta_hvac.jpg'],
      ['تمديد الكابلات الكهربائية', 'elec_cabling.jpg', '/uploads/seed/elec_cabling.jpg'],
      ['لوحات التوزيع والقواطع', 'elec_hvac_power.jpg', '/uploads/seed/elec_hvac_power.jpg'],
      ['فحص واختبار الكهرباء', 'elec_testing.jpg', '/uploads/seed/elec_testing.jpg'],
    ];
    for (const [label, fname, url] of seedMediaList) {
      const fpath = path.resolve(process.cwd(), 'server', 'uploads', 'seed', fname);
      const size = fs.existsSync(fpath) ? fs.statSync(fpath).size : 0;
      insertMedia.run(label, fname, url, 'image/jpeg', size);
    }
  }

  // 11. Sample Service Requests
  const reqCount = (db.prepare('SELECT COUNT(*) as c FROM service_requests').get() as { c: number }).c;
  if (reqCount === 0) {
    const insertReq = db.prepare(`
      INSERT INTO service_requests (
        ref_code, type, name, phone, company_name, email, city, district,
        service, facility, project_area, preferred_date, details, status, notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const samples = [
      ['MD-2026-1042', 'عرض سعر', 'خالد العتيبي', '0554128890', 'شركة أفق', '', 'الرياض', 'العليا', 'أعمال الدكت والتهوية', 'مبنى تجاري', '650 م²', '2026-12-05', 'تصنيع وتركيب مجاري هواء لدورين تجاريين.', 'قيد التنفيذ', 'تم تحديد موعد المعاينة الميدانية وتوزيع مخارج الهواء.', '2026-11-28'],
      ['MD-2026-1041', 'معاينة', 'مؤسسة أفق التجارية', '0508831245', 'مؤسسة أفق التجارية', '', 'جدة', 'الروضة', 'التكييف المركزي', 'مكاتب إدارية', '400 م²', '2026-12-04', 'معاينة لتحديد سعة وحدات الكونسيلد.', 'بانتظار المعاينة', 'بانتظار زيارة المهندس لتحديد سعة الوحدات.', '2026-11-29'],
      ['MD-2026-1040', 'صيانة', 'سعد القحطاني', '0549912033', '', '', 'الدمام', 'الشاطئ', 'عقود الصيانة الدورية', 'فيلا سكنية', '500 م²', '2026-12-06', 'طلب فحص دوري وتنظيف مجاري الهواء.', 'طلب جديد', 'طلب فحص دوري وتنظيف مجاري الهواء.', '2026-11-30'],
      ['MD-2026-1039', 'عرض سعر', 'مطاعم المذاق', '0567741120', 'مطاعم المذاق', '', 'الرياض', 'الملقا', 'غرف التبريد والتجميد', 'مطعم', '120 م²', '2026-12-03', 'إنشاء غرفة تبريد مقاس 4×3 متر.', 'تم إرسال عرض السعر', 'تم إرسال العرض الفني لغرفة تبريد 4×3 متر.', '2026-11-27'],
      ['MD-2026-1038', 'ضمان', 'عبدالرحمن الدوسري', '0532201944', '', '', 'الخبر', 'العقربية', 'التكييف المركزي', 'فيلا سكنية', '480 م²', '2026-11-25', 'طلب الزيارة المجانية الأولى ضمن الضمان.', 'مكتمل', 'تمت زيارة الصيانة المجانية الأولى ضمن الضمان.', '2026-11-20'],
      ['MD-2026-1037', 'عرض سعر', 'شركة البناء الحديث', '0551109283', 'شركة البناء الحديث', '', 'الرياض', 'النرجس', 'التكييف المركزي', 'مجمع تجاري', '1200 م²', '2026-12-08', 'توريد وتركيب وحدات باكج.', 'قيد التنفيذ', 'بدء توريد وحدات الباكج والتركيب.', '2026-11-24'],
      ['MD-2026-1036', 'معاينة', 'فهد الشمري', '0598823411', '', '', 'جدة', 'الحمراء', 'أعمال الدكت والتهوية', 'كافيه', '180 م²', '2026-12-07', 'معاينة مسار دكت الشفط والهود.', 'طلب جديد', 'معاينة مسار دكت الشفط والهود.', '2026-12-01'],
      ['MD-2026-1035', 'صيانة', 'مخبز النخبة', '0503394812', 'مخبز النخبة', '', 'الرياض', 'السلي', 'غرف التبريد والتجميد', 'مستودع', '250 م²', '2026-11-22', 'معالجة ضعف التبريد في غرفة التجميد.', 'مكتمل', 'تمت معالجة التبريد وضبط الثرموستات.', '2026-11-18'],
    ];
    for (const s of samples) insertReq.run(...s);
  }

  // 12. Customer Reviews Seed
  const reviewsCount = (db.prepare('SELECT COUNT(*) as c FROM customer_reviews').get() as { c: number }).c;
  if (reviewsCount === 0) {
    const insertReview = db.prepare(`
      INSERT INTO customer_reviews (
        customer_name, role_or_city, rating, comment,
        customer_name_en, role_or_city_en, comment_en, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'approved', ?)
    `);
    insertReview.run(
      'م. فهد السبيعي',
      'فيلا سكنية · الرياض',
      5,
      'تنفيذ دقيق لأعمال التكييف المخفي وتوزيع الدكت مع التزام كامل بمواعيد التسليم ونظافة الموقع.',
      'Eng. Fahad Al-Subaie',
      'Residential Villa · Riyadh',
      'Precision concealed HVAC and ductwork installation with full adherence to deadlines and clean site handover.',
      '2026-11-26'
    );
    insertReview.run(
      'سلسلة مطاعم المذاق',
      'غرف تبريد وهود مطابخ · جدة',
      5,
      'تأسيس غرف التبريد والتجميد وشفط المطابخ كان على أعلى مستوى فني مع متابعة مستمرة بعد التشغيل.',
      'Al-Mazaq Restaurants',
      'Cold Rooms & Kitchen Hoods · Jeddah',
      'Cold storage rooms and commercial kitchen exhaust systems built to top technical standards with responsive after-sales support.',
      '2026-11-29'
    );
    insertReview.run(
      'خالد العتيبي',
      'مبنى إداري وتجاري · الرياض',
      5,
      'فريق هندسي محترف في أعمال الكهرباء وتغذية التكييف المركزية، وضوح في الأسعار وجودة في الفحص قبل التشغيل.',
      'Khalid Al-Otaibi',
      'Commercial Office · Riyadh',
      'Professional electrical cabling and central AC power feed execution with transparent pricing and thorough pre-startup testing.',
      '2026-12-01'
    );
  }
}

seedDatabase();
