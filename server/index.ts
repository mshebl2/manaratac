import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { db } from './db.js';
import { getCustomFileFromMongo, isMongoConnected, pullFromMongo, pushToMongo, scheduleMongoSync } from './mongoSync.js';
import {
  hashPassword,
  verifyPassword,
  signToken,
  verifyToken,
  requireAuth,
  type AuthenticatedRequest,
} from './auth.js';

const app = express();
const PORT = Number(process.env.PORT || 3001);

const BUNDLED_UPLOADS_DIR = path.resolve(process.cwd(), 'server', 'uploads');
const UPLOADS_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), 'manaratac-uploads')
  : BUNDLED_UPLOADS_DIR;
const CUSTOM_UPLOADS_DIR = path.join(UPLOADS_DIR, 'custom');
const REQUEST_UPLOADS_DIR = path.join(UPLOADS_DIR, 'requests');

for (const dir of [UPLOADS_DIR, CUSTOM_UPLOADS_DIR, REQUEST_UPLOADS_DIR]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

app.set('trust proxy', 1);
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());
app.use('/uploads', express.static(UPLOADS_DIR));
if (process.env.VERCEL && fs.existsSync(BUNDLED_UPLOADS_DIR)) {
  app.use('/uploads', express.static(BUNDLED_UPLOADS_DIR));
}

// Serve uploaded custom files directly from MongoDB Atlas if missing from local /tmp disk
app.get('/uploads/custom/:filename', async (req, res, next) => {
  const safeName = path.basename(req.params.filename || '');
  if (!safeName) {
    next();
    return;
  }
  const buf = await getCustomFileFromMongo(safeName);
  if (!buf) {
    next();
    return;
  }
  const ext = path.extname(safeName).toLowerCase();
  const mime =
    ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : ext === '.svg' ? 'image/svg+xml' : 'image/jpeg';
  res.setHeader('Content-Type', mime);
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.send(buf);
});

// Automatically mirror database mutations & custom uploads to MongoDB Atlas
function detectSyncTables(reqPath: string): readonly string[] | undefined {
  if (reqPath.startsWith('/api/requests') || reqPath.startsWith('/api/admin/requests')) return ['service_requests'];
  if (reqPath.startsWith('/api/contact') || reqPath.startsWith('/api/admin/messages')) return ['contact_messages'];
  if (reqPath.startsWith('/api/reviews') || reqPath.startsWith('/api/admin/reviews')) return ['customer_reviews'];
  if (reqPath.startsWith('/api/admin/pages')) return ['pages'];
  if (reqPath.startsWith('/api/admin/services')) return ['services'];
  if (reqPath.startsWith('/api/admin/specs')) return ['technical_specs'];
  if (reqPath.startsWith('/api/admin/projects')) return ['projects'];
  if (reqPath.startsWith('/api/admin/why-us')) return ['why_us_items'];
  if (reqPath.startsWith('/api/admin/faqs')) return ['faqs'];
  if (reqPath.startsWith('/api/admin/account')) return ['admin_users'];
  return undefined;
}

app.use((req, res, next) => {
  if (req.method !== 'GET' && !req.path.startsWith('/api/auth/login') && !req.path.startsWith('/api/auth/logout')) {
    const onlyTables = detectSyncTables(req.path);
    if (process.env.VERCEL && process.env.MONGODB_URI) {
      const origJson = res.json.bind(res);
      res.json = ((body?: unknown) => {
        if (res.statusCode < 400) {
          void pushToMongo(db, CUSTOM_UPLOADS_DIR, onlyTables).finally(() => origJson(body));
          return res;
        }
        return origJson(body);
      }) as typeof res.json;
    } else {
      res.on('finish', () => {
        if (res.statusCode < 400) {
          scheduleMongoSync(db, CUSTOM_UPLOADS_DIR);
        }
      });
    }
  }
  next();
});

const imageStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, CUSTOM_UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    cb(null, safeName);
  },
});

const uploadImages = multer({
  storage: imageStorage,
  limits: { fileSize: 12 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('يُسمح برفع ملفات الصور فقط'));
    }
  },
});

const attachmentStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, REQUEST_UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    cb(null, safeName);
  },
});

const uploadAttachments = multer({
  storage: attachmentStorage,
  limits: { fileSize: 15 * 1024 * 1024 },
});

function formatSettings(row: Record<string, unknown>) {
  return {
    site_short_name: String(row.site_short_name || ''),
    site_full_name: String(row.site_full_name || ''),
    slogan: String(row.slogan || ''),
    top_bar_badge: String(row.top_bar_badge || ''),
    logo_url: String(row.logo_url || ''),
    phone: String(row.phone || ''),
    secondary_phone: String(row.secondary_phone || ''),
    whatsapp: String(row.whatsapp || ''),
    email: String(row.email || ''),
    address: String(row.address || ''),
    working_hours: String(row.working_hours || ''),
    working_hours_short: String(row.working_hours_short || ''),
    friday_status: String(row.friday_status || ''),
    footer_description: String(row.footer_description || ''),
    copyright_text: String(row.copyright_text || ''),
    developer_credit: String(row.developer_credit || ''),
    hero_quote: String(row.hero_quote || ''),
    hero_interval_ms: Number(row.hero_interval_ms || 5500),
    social_links: JSON.parse(String(row.social_links_json || '{}')),
    warranty_exec: String(row.warranty_exec || ''),
    warranty_visits: String(row.warranty_visits || ''),
    warranty_devices: String(row.warranty_devices || ''),
    warranty_excl: String(row.warranty_excl || ''),
    site_short_name_en: String(row.site_short_name_en || ''),
    site_full_name_en: String(row.site_full_name_en || ''),
    slogan_en: String(row.slogan_en || ''),
    top_bar_badge_en: String(row.top_bar_badge_en || ''),
    address_en: String(row.address_en || ''),
    working_hours_en: String(row.working_hours_en || ''),
    working_hours_short_en: String(row.working_hours_short_en || ''),
    friday_status_en: String(row.friday_status_en || ''),
    footer_description_en: String(row.footer_description_en || ''),
    copyright_text_en: String(row.copyright_text_en || ''),
    developer_credit_en: String(row.developer_credit_en || ''),
    hero_quote_en: String(row.hero_quote_en || ''),
    warranty_exec_en: String(row.warranty_exec_en || ''),
    warranty_visits_en: String(row.warranty_visits_en || ''),
    warranty_devices_en: String(row.warranty_devices_en || ''),
    warranty_excl_en: String(row.warranty_excl_en || ''),
  };
}

function getPublicPayload() {
  const settingsRow = db.prepare('SELECT * FROM site_settings WHERE id = 1').get() as Record<string, unknown>;
  const heroBackgrounds = db
    .prepare('SELECT * FROM hero_backgrounds WHERE active = 1 ORDER BY sort_order ASC, id ASC')
    .all();
  const pages = db.prepare('SELECT * FROM pages').all();
  const services = (
    db.prepare('SELECT * FROM services WHERE active = 1 ORDER BY sort_order ASC, id ASC').all() as Array<
      Record<string, unknown>
    >
  ).map((s) => ({
    ...s,
    features: JSON.parse(String(s.features_json || '[]')),
    features_en: JSON.parse(String(s.features_en_json || '[]')),
  }));
  const specs = db.prepare('SELECT * FROM technical_specs ORDER BY group_name ASC, sort_order ASC, id ASC').all();
  const projects = db
    .prepare('SELECT * FROM projects WHERE active = 1 ORDER BY sort_order ASC, id ASC')
    .all();
  const whyUs = db.prepare('SELECT * FROM why_us_items ORDER BY sort_order ASC, id ASC').all();
  const faqs = db.prepare('SELECT * FROM faqs ORDER BY sort_order ASC, id ASC').all();
  const reviews = db
    .prepare("SELECT * FROM customer_reviews WHERE status = 'approved' ORDER BY id DESC")
    .all();

  return {
    settings: formatSettings(settingsRow),
    heroBackgrounds,
    pages,
    services,
    specs,
    projects,
    whyUs,
    faqs,
    reviews,
  };
}

// ==================== PUBLIC ENDPOINTS ====================

app.get('/api/bootstrap', (_req, res) => {
  res.json(getPublicPayload());
});

app.post('/api/requests', uploadAttachments.array('attachments', 5), (req, res) => {
  try {
    const body = req.body as Record<string, string>;
    const name = (body.name || '').trim();
    const phone = (body.phone || '').trim();
    const service = (body.service || '').trim();
    const type = (body.type || 'طلب عرض سعر').trim();
    const city = (body.city || 'الرياض').trim();

    if (!name || !phone || !service) {
      res.status(400).json({ error: 'الاسم ورقم الجوال ونوع الخدمة مطلوبة' });
      return;
    }

    const year = new Date().getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    const ref_code = `MD-${year}-${rand}`;
    const files = ((req.files as Express.Multer.File[]) || []).map((f) => ({
      name: Buffer.from(f.originalname, 'latin1').toString('utf8'),
      url: `/uploads/requests/${f.filename}`,
      size: f.size,
    }));

    const today = new Date().toISOString().slice(0, 10);
    const info = db
      .prepare(
        `INSERT INTO service_requests (
          ref_code, type, name, phone, company_name, email, city, district,
          service, facility, project_area, preferred_date, details, attachments_json, status, notes, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'طلب جديد', '', ?)`
      )
      .run(
        ref_code,
        type,
        name,
        phone,
        (body.company_name || '').trim(),
        (body.email || '').trim(),
        city,
        (body.district || '').trim(),
        service,
        (body.facility || '').trim(),
        (body.project_area || '').trim(),
        (body.preferred_date || '').trim(),
        (body.details || '').trim(),
        JSON.stringify(files),
        today
      );

    const created = db.prepare('SELECT * FROM service_requests WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({ ref_code, request: created });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'تعذر حفظ الطلب' });
  }
});

app.get('/api/requests/track', (req, res) => {
  const ref = String(req.query.ref || '').trim().toUpperCase();
  const phone = String(req.query.phone || '').trim();

  if (!ref) {
    res.status(400).json({ error: 'يرجى إدخال الرقم المرجعي' });
    return;
  }

  const row = db
    .prepare('SELECT * FROM service_requests WHERE UPPER(ref_code) = ?')
    .get(ref) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ error: 'لم يتم العثور على طلب بهذا الرقم المرجعي' });
    return;
  }

  // If a phone is provided and isn't the company demo phone, require match
  const normalizedInputPhone = phone.replace(/\D/g, '');
  const normalizedRowPhone = String(row.phone || '').replace(/\D/g, '');
  if (normalizedInputPhone && normalizedRowPhone && normalizedInputPhone !== normalizedRowPhone) {
    // Allow lookup of seeded sample MD-2026-1042 with demo phone or exact phone
    if (!(ref === 'MD-2026-1042' && normalizedInputPhone === '0560469122')) {
      res.status(403).json({ error: 'رقم الجوال غير مطابق للرقم المرجعي المسجل' });
      return;
    }
  }

  res.json({
    ref_code: row.ref_code,
    type: row.type,
    name: row.name,
    service: row.service,
    facility: row.facility || 'مشروع عام',
    city: row.city,
    status: row.status,
    notes: row.notes,
    created_at: row.created_at,
  });
});

app.post('/api/contact', (req, res) => {
  const { name, phone, subject, message } = req.body as Record<string, string>;
  if (!name?.trim() || !phone?.trim() || !subject?.trim() || !message?.trim()) {
    res.status(400).json({ error: 'جميع الحقول مطلوبة' });
    return;
  }
  const today = new Date().toISOString().slice(0, 10);
  db.prepare(
    'INSERT INTO contact_messages (name, phone, subject, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(name.trim(), phone.trim(), subject.trim(), message.trim(), 'جديد', today);
  res.status(201).json({ ok: true });
});

app.post('/api/reviews', (req, res) => {
  const body = req.body as {
    customer_name?: string;
    role_or_city?: string;
    rating?: number;
    comment?: string;
  };
  const customerName = String(body.customer_name || '').trim();
  const roleOrCity = String(body.role_or_city || '').trim();
  const comment = String(body.comment || '').trim();
  const ratingNum = Math.round(Number(body.rating || 5));

  if (!customerName || !comment || ratingNum < 1 || ratingNum > 5) {
    res.status(400).json({ error: 'يرجى إدخال الاسم والتقييم (1 إلى 5 نجوم) ونص الرأي' });
    return;
  }

  const today = new Date().toISOString().slice(0, 10);
  const info = db
    .prepare(
      'INSERT INTO customer_reviews (customer_name, role_or_city, rating, comment, status, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(customerName, roleOrCity, ratingNum, comment, 'pending', today);

  res.status(201).json({
    ok: true,
    review: db.prepare('SELECT * FROM customer_reviews WHERE id = ?').get(info.lastInsertRowid),
  });
});

// ==================== AUTH ENDPOINTS ====================

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body as { username?: string; password?: string };
  if (!username?.trim() || !password) {
    res.status(400).json({ error: 'يرجى إدخال اسم المستخدم وكلمة المرور' });
    return;
  }
  const user = db
    .prepare('SELECT id, username, password_hash FROM admin_users WHERE username = ?')
    .get(username.trim()) as { id: number; username: string; password_hash: string } | undefined;

  if (!user || !verifyPassword(password, user.password_hash)) {
    res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
    return;
  }

  const token = signToken(user.id, user.username);
  res.cookie('admin_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: req.secure || req.headers['x-forwarded-proto'] === 'https',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
  res.json({ user: { id: user.id, username: user.username } });
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie('admin_token', { path: '/' });
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  const token = req.cookies?.admin_token as string | undefined;
  if (!token) {
    res.json({ authenticated: false });
    return;
  }
  const payload = verifyToken(token);
  if (!payload) {
    res.json({ authenticated: false });
    return;
  }
  res.json({ authenticated: true, user: { id: payload.userId, username: payload.username } });
});

// ==================== PROTECTED ADMIN ENDPOINTS ====================

app.put('/api/admin/account', requireAuth, (req: AuthenticatedRequest, res) => {
  const { currentPassword, newUsername, newPassword } = req.body as {
    currentPassword?: string;
    newUsername?: string;
    newPassword?: string;
  };
  if (!currentPassword) {
    res.status(400).json({ error: 'كلمة المرور الحالية مطلوبة للتأكيد' });
    return;
  }

  const user = db
    .prepare('SELECT id, username, password_hash FROM admin_users WHERE id = ?')
    .get(req.adminUser!.userId) as { id: number; username: string; password_hash: string } | undefined;

  if (!user || !verifyPassword(currentPassword, user.password_hash)) {
    res.status(401).json({ error: 'كلمة المرور الحالية غير صحيحة' });
    return;
  }

  const finalUsername = newUsername?.trim() ? newUsername.trim() : user.username;
  if (finalUsername.length < 3) {
    res.status(400).json({ error: 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل' });
    return;
  }

  let finalHash = user.password_hash;
  if (newPassword && newPassword.length > 0) {
    if (newPassword.length < 6) {
      res.status(400).json({ error: 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل' });
      return;
    }
    finalHash = hashPassword(newPassword);
  }

  try {
    db.prepare('UPDATE admin_users SET username = ?, password_hash = ?, updated_at = datetime(\'now\') WHERE id = ?').run(
      finalUsername,
      finalHash,
      user.id
    );
    const token = signToken(user.id, finalUsername);
    res.cookie('admin_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: req.secure || req.headers['x-forwarded-proto'] === 'https',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });
    res.json({ ok: true, user: { id: user.id, username: finalUsername } });
  } catch {
    res.status(400).json({ error: 'اسم المستخدم مستخدم بالفعل' });
  }
});

app.get('/api/admin/overview', requireAuth, (_req, res) => {
  const settingsRow = db.prepare('SELECT * FROM site_settings WHERE id = 1').get() as Record<string, unknown>;
  const heroBackgrounds = db
    .prepare('SELECT * FROM hero_backgrounds ORDER BY sort_order ASC, id ASC')
    .all();
  const pages = db.prepare('SELECT * FROM pages').all();
  const services = (
    db.prepare('SELECT * FROM services ORDER BY sort_order ASC, id ASC').all() as Array<Record<string, unknown>>
  ).map((s) => ({
    ...s,
    features: JSON.parse(String(s.features_json || '[]')),
    features_en: JSON.parse(String(s.features_en_json || '[]')),
  }));
  const specs = db.prepare('SELECT * FROM technical_specs ORDER BY group_name ASC, sort_order ASC, id ASC').all();
  const projects = db.prepare('SELECT * FROM projects ORDER BY sort_order ASC, id ASC').all();
  const whyUs = db.prepare('SELECT * FROM why_us_items ORDER BY sort_order ASC, id ASC').all();
  const faqs = db.prepare('SELECT * FROM faqs ORDER BY sort_order ASC, id ASC').all();
  const media = db.prepare('SELECT * FROM media ORDER BY is_seed ASC, id DESC').all();
  const requests = (
    db.prepare('SELECT * FROM service_requests ORDER BY id DESC').all() as Array<Record<string, unknown>>
  ).map((r) => ({
    ...r,
    attachments: JSON.parse(String(r.attachments_json || '[]')),
  }));
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY id DESC').all();
  const reviews = db
    .prepare("SELECT * FROM customer_reviews ORDER BY CASE WHEN status = 'pending' THEN 0 ELSE 1 END, id DESC")
    .all();

  res.json({
    settings: formatSettings(settingsRow),
    heroBackgrounds,
    pages,
    services,
    specs,
    projects,
    whyUs,
    faqs,
    media,
    requests,
    messages,
    reviews,
  });
});

app.put('/api/admin/settings', requireAuth, (req, res) => {
  const prevRow = db.prepare('SELECT * FROM site_settings WHERE id = 1').get() as Record<string, unknown>;
  const oldShort = String(prevRow.site_short_name || '');
  const oldFull = String(prevRow.site_full_name || '');

  const oldShortEn = String(prevRow.site_short_name_en || '');
  const oldFullEn = String(prevRow.site_full_name_en || '');

  const body = req.body as Record<string, unknown>;
  const newShort = String(body.site_short_name ?? prevRow.site_short_name).trim() || oldShort;
  const newFull = String(body.site_full_name ?? prevRow.site_full_name).trim() || oldFull;
  const newShortEn = String(body.site_short_name_en ?? prevRow.site_short_name_en).trim() || oldShortEn;
  const newFullEn = String(body.site_full_name_en ?? prevRow.site_full_name_en).trim() || oldFullEn;

  db.prepare(`
    UPDATE site_settings SET
      site_short_name = ?,
      site_full_name = ?,
      slogan = ?,
      top_bar_badge = ?,
      logo_url = ?,
      phone = ?,
      secondary_phone = ?,
      whatsapp = ?,
      email = ?,
      address = ?,
      working_hours = ?,
      working_hours_short = ?,
      friday_status = ?,
      footer_description = ?,
      copyright_text = ?,
      developer_credit = ?,
      hero_quote = ?,
      hero_interval_ms = ?,
      social_links_json = ?,
      warranty_exec = ?,
      warranty_visits = ?,
      warranty_devices = ?,
      warranty_excl = ?,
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
    newShort,
    newFull,
    String(body.slogan ?? prevRow.slogan),
    String(body.top_bar_badge ?? prevRow.top_bar_badge),
    String(body.logo_url ?? prevRow.logo_url),
    String(body.phone ?? prevRow.phone),
    String(body.secondary_phone ?? prevRow.secondary_phone),
    String(body.whatsapp ?? prevRow.whatsapp),
    String(body.email ?? prevRow.email),
    String(body.address ?? prevRow.address),
    String(body.working_hours ?? prevRow.working_hours),
    String(body.working_hours_short ?? prevRow.working_hours_short),
    String(body.friday_status ?? prevRow.friday_status),
    String(body.footer_description ?? prevRow.footer_description),
    String(body.copyright_text ?? prevRow.copyright_text),
    String(body.developer_credit ?? prevRow.developer_credit),
    String(body.hero_quote ?? prevRow.hero_quote),
    Number(body.hero_interval_ms ?? prevRow.hero_interval_ms ?? 5500),
    JSON.stringify(body.social_links ?? JSON.parse(String(prevRow.social_links_json || '{}'))),
    String(body.warranty_exec ?? prevRow.warranty_exec),
    String(body.warranty_visits ?? prevRow.warranty_visits),
    String(body.warranty_devices ?? prevRow.warranty_devices),
    String(body.warranty_excl ?? prevRow.warranty_excl),
    newShortEn,
    newFullEn,
    String(body.slogan_en ?? prevRow.slogan_en),
    String(body.top_bar_badge_en ?? prevRow.top_bar_badge_en),
    String(body.address_en ?? prevRow.address_en),
    String(body.working_hours_en ?? prevRow.working_hours_en),
    String(body.working_hours_short_en ?? prevRow.working_hours_short_en),
    String(body.friday_status_en ?? prevRow.friday_status_en),
    String(body.footer_description_en ?? prevRow.footer_description_en),
    String(body.copyright_text_en ?? prevRow.copyright_text_en),
    String(body.developer_credit_en ?? prevRow.developer_credit_en),
    String(body.hero_quote_en ?? prevRow.hero_quote_en),
    String(body.warranty_exec_en ?? prevRow.warranty_exec_en),
    String(body.warranty_visits_en ?? prevRow.warranty_visits_en),
    String(body.warranty_devices_en ?? prevRow.warranty_devices_en),
    String(body.warranty_excl_en ?? prevRow.warranty_excl_en)
  );

  // Propagate literal brand name changes across all stored CMS content when renamed
  if ((oldFull && newFull && oldFull !== newFull) || (oldShort && newShort && oldShort !== newShort)) {
    const replaceStr = (val: string) => {
      let out = val;
      if (oldFull && newFull && oldFull !== newFull) {
        out = out.split(oldFull).join(newFull);
      }
      if (oldShort && newShort && oldShort !== newShort) {
        out = out.split(oldShort).join(newShort);
      }
      return out;
    };

    const pages = db.prepare('SELECT id, title, badge, h1, subtitle FROM pages').all() as Array<Record<string, string>>;
    const updPage = db.prepare('UPDATE pages SET title = ?, badge = ?, h1 = ?, subtitle = ? WHERE id = ?');
    for (const p of pages) {
      updPage.run(replaceStr(p.title), replaceStr(p.badge), replaceStr(p.h1), replaceStr(p.subtitle), p.id);
    }

    const faqs = db.prepare('SELECT id, question, answer FROM faqs').all() as Array<{ id: number; question: string; answer: string }>;
    const updFaq = db.prepare('UPDATE faqs SET question = ?, answer = ? WHERE id = ?');
    for (const f of faqs) {
      updFaq.run(replaceStr(f.question), replaceStr(f.answer), f.id);
    }

    const whyItems = db.prepare('SELECT id, title, description FROM why_us_items').all() as Array<{ id: number; title: string; description: string }>;
    const updWhy = db.prepare('UPDATE why_us_items SET title = ?, description = ? WHERE id = ?');
    for (const w of whyItems) {
      updWhy.run(replaceStr(w.title), replaceStr(w.description), w.id);
    }

    const services = db.prepare('SELECT id, title, description FROM services').all() as Array<{ id: number; title: string; description: string }>;
    const updSrv = db.prepare('UPDATE services SET title = ?, description = ? WHERE id = ?');
    for (const s of services) {
      updSrv.run(replaceStr(s.title), replaceStr(s.description), s.id);
    }

    const projects = db.prepare('SELECT id, title, label, description FROM projects').all() as Array<{ id: number; title: string; label: string; description: string }>;
    const updPrj = db.prepare('UPDATE projects SET title = ?, label = ?, description = ? WHERE id = ?');
    for (const pr of projects) {
      updPrj.run(replaceStr(pr.title), replaceStr(pr.label), replaceStr(pr.description), pr.id);
    }
  }

  const updated = db.prepare('SELECT * FROM site_settings WHERE id = 1').get() as Record<string, unknown>;
  res.json({ settings: formatSettings(updated) });
});

// Upload single or multiple images from device
app.post('/api/admin/upload', requireAuth, uploadImages.array('images', 20), (req, res) => {
  const files = (req.files as Express.Multer.File[]) || [];
  if (files.length === 0) {
    res.status(400).json({ error: 'لم يتم اختيار أي صور للرفع' });
    return;
  }

  const customLabel = String((req.body as Record<string, string>)?.label || '').trim();
  const insertMedia = db.prepare(
    'INSERT INTO media (label, filename, url, mime_type, size_bytes, is_seed) VALUES (?, ?, ?, ?, ?, 0)'
  );

  const inserted = files.map((f) => {
    const origName = Buffer.from(f.originalname, 'latin1').toString('utf8');
    const url = `/uploads/custom/${f.filename}`;
    const label = customLabel || origName.replace(/\.[^.]+$/, '');
    const info = insertMedia.run(label, f.filename, url, f.mimetype, f.size);
    return {
      id: Number(info.lastInsertRowid),
      label,
      filename: f.filename,
      url,
      mime_type: f.mimetype,
      size_bytes: f.size,
      is_seed: 0,
    };
  });

  res.status(201).json({ files: inserted });
});

app.delete('/api/admin/media/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare('SELECT * FROM media WHERE id = ?').get(id) as { id: number; filename: string; is_seed: number } | undefined;
  if (!row) {
    res.status(404).json({ error: 'الصورة غير موجودة' });
    return;
  }
  if (!row.is_seed) {
    const filePath = path.join(CUSTOM_UPLOADS_DIR, row.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
  db.prepare('DELETE FROM media WHERE id = ?').run(id);
  res.json({ ok: true });
});

// Hero Backgrounds (Multi-image background slider)
app.post('/api/admin/hero-backgrounds', requireAuth, (req, res) => {
  const { title, subtitle, image_url, active } = req.body as Record<string, unknown>;
  if (!image_url) {
    res.status(400).json({ error: 'مسار الصورة مطلوب' });
    return;
  }
  const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM hero_backgrounds').get() as { m: number }).m;
  const info = db
    .prepare('INSERT INTO hero_backgrounds (title, subtitle, image_url, active, sort_order) VALUES (?, ?, ?, ?, ?)')
    .run(String(title || 'خلفية جديدة'), String(subtitle || ''), String(image_url), active === false ? 0 : 1, maxOrder + 1);
  const created = db.prepare('SELECT * FROM hero_backgrounds WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ background: created });
});

app.post('/api/admin/hero-backgrounds/upload', requireAuth, uploadImages.array('images', 20), (req, res) => {
  const files = (req.files as Express.Multer.File[]) || [];
  if (files.length === 0) {
    res.status(400).json({ error: 'لم يتم اختيار صور للخلفية' });
    return;
  }
  let maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM hero_backgrounds').get() as { m: number }).m;
  const insertMedia = db.prepare(
    'INSERT INTO media (label, filename, url, mime_type, size_bytes, is_seed) VALUES (?, ?, ?, ?, ?, 0)'
  );
  const insertBg = db.prepare(
    'INSERT INTO hero_backgrounds (title, subtitle, image_url, active, sort_order) VALUES (?, ?, ?, 1, ?)'
  );

  const createdList = files.map((f) => {
    maxOrder += 1;
    const origName = Buffer.from(f.originalname, 'latin1').toString('utf8');
    const url = `/uploads/custom/${f.filename}`;
    const label = origName.replace(/\.[^.]+$/, '') || `خلفية ${maxOrder}`;
    insertMedia.run(label, f.filename, url, f.mimetype, f.size);
    const info = insertBg.run(label, '', url, maxOrder);
    return db.prepare('SELECT * FROM hero_backgrounds WHERE id = ?').get(info.lastInsertRowid);
  });

  res.status(201).json({ backgrounds: createdList });
});

app.put('/api/admin/hero-backgrounds/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM hero_backgrounds WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'الخلفية غير موجودة' });
    return;
  }
  const { title, subtitle, image_url, active, sort_order } = req.body as Record<string, unknown>;
  db.prepare(
    'UPDATE hero_backgrounds SET title = ?, subtitle = ?, image_url = ?, active = ?, sort_order = ? WHERE id = ?'
  ).run(
    String(title ?? existing.title),
    String(subtitle ?? existing.subtitle),
    String(image_url ?? existing.image_url),
    active !== undefined ? (active ? 1 : 0) : Number(existing.active),
    sort_order !== undefined ? Number(sort_order) : Number(existing.sort_order),
    id
  );
  res.json({ background: db.prepare('SELECT * FROM hero_backgrounds WHERE id = ?').get(id) });
});

app.delete('/api/admin/hero-backgrounds/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM hero_backgrounds WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Pages CMS
app.put('/api/admin/pages/:id', requireAuth, (req, res) => {
  const id = String(req.params.id);
  const existing = db.prepare('SELECT * FROM pages WHERE id = ?').get(id) as Record<string, string> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'الصفحة غير موجودة' });
    return;
  }
  const { status, title, badge, h1, subtitle, image_url, title_en, badge_en, h1_en, subtitle_en } = req.body as Record<string, string>;
  db.prepare('UPDATE pages SET status = ?, title = ?, badge = ?, h1 = ?, subtitle = ?, image_url = ?, title_en = ?, badge_en = ?, h1_en = ?, subtitle_en = ? WHERE id = ?').run(
    status ?? existing.status,
    title ?? existing.title,
    badge ?? existing.badge,
    h1 ?? existing.h1,
    subtitle ?? existing.subtitle,
    image_url ?? existing.image_url,
    title_en ?? existing.title_en,
    badge_en ?? existing.badge_en,
    h1_en ?? existing.h1_en,
    subtitle_en ?? existing.subtitle_en,
    id
  );
  res.json({ page: db.prepare('SELECT * FROM pages WHERE id = ?').get(id) });
});

// Services CRUD
app.post('/api/admin/services', requireAuth, (req, res) => {
  const {
    category,
    short_label,
    title,
    description,
    features,
    short_label_en,
    title_en,
    description_en,
    features_en,
    image_url,
    active,
  } = req.body as Record<string, unknown>;
  if (!title || !description) {
    res.status(400).json({ error: 'عنوان ووصف الخدمة مطلوبان' });
    return;
  }
  const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM services').get() as { m: number }).m;
  const slug = `service-${Date.now()}`;
  const info = db
    .prepare(
      'INSERT INTO services (slug, category, short_label, title, description, features_json, short_label_en, title_en, description_en, features_en_json, image_url, active, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )
    .run(
      slug,
      String(category || 'hvac'),
      String(short_label || `0${maxOrder + 1} · خدمة متخصصة`),
      String(title),
      String(description),
      JSON.stringify(Array.isArray(features) ? features : []),
      String(short_label_en || short_label || `0${maxOrder + 1} · Specialized Service`),
      String(title_en || title),
      String(description_en || description),
      JSON.stringify(Array.isArray(features_en) ? features_en : Array.isArray(features) ? features : []),
      String(image_url || '/uploads/seed/service_central_ac.jpg'),
      active === false ? 0 : 1,
      maxOrder + 1
    );
  const created = db.prepare('SELECT * FROM services WHERE id = ?').get(info.lastInsertRowid) as Record<string, unknown>;
  res.status(201).json({
    service: {
      ...created,
      features: JSON.parse(String(created.features_json || '[]')),
      features_en: JSON.parse(String(created.features_en_json || '[]')),
    },
  });
});

app.put('/api/admin/services/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM services WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'الخدمة غير موجودة' });
    return;
  }
  const {
    category,
    short_label,
    title,
    description,
    features,
    short_label_en,
    title_en,
    description_en,
    features_en,
    image_url,
    active,
    sort_order,
  } = req.body as Record<string, unknown>;
  db.prepare(
    'UPDATE services SET category = ?, short_label = ?, title = ?, description = ?, features_json = ?, short_label_en = ?, title_en = ?, description_en = ?, features_en_json = ?, image_url = ?, active = ?, sort_order = ? WHERE id = ?'
  ).run(
    String(category ?? existing.category),
    String(short_label ?? existing.short_label),
    String(title ?? existing.title),
    String(description ?? existing.description),
    features !== undefined ? JSON.stringify(features) : String(existing.features_json),
    String(short_label_en ?? existing.short_label_en ?? ''),
    String(title_en ?? existing.title_en ?? ''),
    String(description_en ?? existing.description_en ?? ''),
    features_en !== undefined ? JSON.stringify(features_en) : String(existing.features_en_json ?? '[]'),
    String(image_url ?? existing.image_url),
    active !== undefined ? (active ? 1 : 0) : Number(existing.active),
    sort_order !== undefined ? Number(sort_order) : Number(existing.sort_order),
    id
  );
  const updated = db.prepare('SELECT * FROM services WHERE id = ?').get(id) as Record<string, unknown>;
  res.json({
    service: {
      ...updated,
      features: JSON.parse(String(updated.features_json || '[]')),
      features_en: JSON.parse(String(updated.features_en_json || '[]')),
    },
  });
});

app.delete('/api/admin/services/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM services WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Technical Specs
app.put('/api/admin/specs', requireAuth, (req, res) => {
  const { specs } = req.body as {
    specs: Array<{ id?: number; group_name: string; text: string; text_en?: string; sort_order?: number }>;
  };
  if (!Array.isArray(specs)) {
    res.status(400).json({ error: 'بيانات المواصفات غير صالحة' });
    return;
  }
  db.prepare('DELETE FROM technical_specs').run();
  const ins = db.prepare('INSERT INTO technical_specs (group_name, text, text_en, sort_order) VALUES (?, ?, ?, ?)');
  specs.forEach((sp, i) => {
    if (sp.text?.trim()) {
      ins.run(sp.group_name || 'duct', sp.text.trim(), sp.text_en?.trim() || sp.text.trim(), sp.sort_order ?? i + 1);
    }
  });
  res.json({ specs: db.prepare('SELECT * FROM technical_specs ORDER BY group_name ASC, sort_order ASC, id ASC').all() });
});

// Projects CRUD
app.post('/api/admin/projects', requireAuth, (req, res) => {
  const { title, label, description, title_en, label_en, description_en, category, image_url, active } =
    req.body as Record<string, unknown>;
  if (!title) {
    res.status(400).json({ error: 'عنوان المشروع مطلوب' });
    return;
  }
  const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM projects').get() as { m: number }).m;
  const info = db
    .prepare(
      'INSERT INTO projects (title, label, description, title_en, label_en, description_en, category, image_url, active, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    )
    .run(
      String(title),
      String(label || 'نموذج عمل · التكييف المركزي'),
      String(description || ''),
      String(title_en || title),
      String(label_en || label || 'Project · HVAC'),
      String(description_en || description || ''),
      String(category || 'central'),
      String(image_url || '/uploads/seed/sectors_collage.jpg'),
      active === false ? 0 : 1,
      maxOrder + 1
    );
  res.status(201).json({ project: db.prepare('SELECT * FROM projects WHERE id = ?').get(info.lastInsertRowid) });
});

app.put('/api/admin/projects/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'المشروع غير موجود' });
    return;
  }
  const { title, label, description, title_en, label_en, description_en, category, image_url, active } =
    req.body as Record<string, unknown>;
  db.prepare(
    'UPDATE projects SET title = ?, label = ?, description = ?, title_en = ?, label_en = ?, description_en = ?, category = ?, image_url = ?, active = ? WHERE id = ?'
  ).run(
    String(title ?? existing.title),
    String(label ?? existing.label),
    String(description ?? existing.description),
    String(title_en ?? existing.title_en ?? ''),
    String(label_en ?? existing.label_en ?? ''),
    String(description_en ?? existing.description_en ?? ''),
    String(category ?? existing.category),
    String(image_url ?? existing.image_url),
    active !== undefined ? (active ? 1 : 0) : Number(existing.active),
    id
  );
  res.json({ project: db.prepare('SELECT * FROM projects WHERE id = ?').get(id) });
});

app.delete('/api/admin/projects/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM projects WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Why Us items
app.put('/api/admin/why-us', requireAuth, (req, res) => {
  const { items } = req.body as {
    items: Array<{ title: string; description: string; title_en?: string; description_en?: string }>;
  };
  if (!Array.isArray(items)) {
    res.status(400).json({ error: 'بيانات غير صالحة' });
    return;
  }
  db.prepare('DELETE FROM why_us_items').run();
  const ins = db.prepare(
    'INSERT INTO why_us_items (title, description, title_en, description_en, sort_order) VALUES (?, ?, ?, ?, ?)'
  );
  items.forEach((it, idx) => {
    if (it.title?.trim()) {
      ins.run(
        it.title.trim(),
        it.description?.trim() || '',
        (it.title_en ?? it.title).trim(),
        (it.description_en ?? it.description ?? '').trim(),
        idx + 1
      );
    }
  });
  res.json({ whyUs: db.prepare('SELECT * FROM why_us_items ORDER BY sort_order ASC, id ASC').all() });
});

// FAQs CRUD
app.post('/api/admin/faqs', requireAuth, (req, res) => {
  const { question, answer, question_en, answer_en } = req.body as Record<string, string>;
  if (!question?.trim() || !answer?.trim()) {
    res.status(400).json({ error: 'السؤال والإجابة مطلوبان' });
    return;
  }
  const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM faqs').get() as { m: number }).m;
  const info = db
    .prepare('INSERT INTO faqs (question, answer, question_en, answer_en, sort_order) VALUES (?, ?, ?, ?, ?)')
    .run(question.trim(), answer.trim(), (question_en || question).trim(), (answer_en || answer).trim(), maxOrder + 1);
  res.status(201).json({ faq: db.prepare('SELECT * FROM faqs WHERE id = ?').get(info.lastInsertRowid) });
});

app.put('/api/admin/faqs/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM faqs WHERE id = ?').get(id) as Record<string, string> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'غير موجود' });
    return;
  }
  const { question, answer, question_en, answer_en } = req.body as Record<string, string>;
  db.prepare('UPDATE faqs SET question = ?, answer = ?, question_en = ?, answer_en = ? WHERE id = ?').run(
    question ?? existing.question,
    answer ?? existing.answer,
    question_en ?? existing.question_en ?? '',
    answer_en ?? existing.answer_en ?? '',
    id
  );
  res.json({ faq: db.prepare('SELECT * FROM faqs WHERE id = ?').get(id) });
});

app.delete('/api/admin/faqs/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM faqs WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Service Requests Management
app.patch('/api/admin/requests/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM service_requests WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'الطلب غير موجود' });
    return;
  }
  const { status, notes } = req.body as { status?: string; notes?: string };
  db.prepare('UPDATE service_requests SET status = ?, notes = ? WHERE id = ?').run(
    String(status ?? existing.status),
    String(notes ?? existing.notes),
    id
  );
  const updated = db.prepare('SELECT * FROM service_requests WHERE id = ?').get(id) as Record<string, unknown>;
  res.json({ request: { ...updated, attachments: JSON.parse(String(updated.attachments_json || '[]')) } });
});

app.delete('/api/admin/requests/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM service_requests WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Contact Messages Management
app.patch('/api/admin/messages/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body as { status?: string };
  db.prepare('UPDATE contact_messages SET status = ? WHERE id = ?').run(status || 'تمت المراجعة', id);
  res.json({ message: db.prepare('SELECT * FROM contact_messages WHERE id = ?').get(id) });
});

app.delete('/api/admin/messages/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM contact_messages WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// Customer Reviews Moderation
app.patch('/api/admin/reviews/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM customer_reviews WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'التقييم غير موجود' });
    return;
  }
  const { status } = req.body as { status?: string };
  const nextStatus = status === 'approved' ? 'approved' : 'pending';
  db.prepare('UPDATE customer_reviews SET status = ? WHERE id = ?').run(nextStatus, id);
  res.json({ review: db.prepare('SELECT * FROM customer_reviews WHERE id = ?').get(id) });
});

app.delete('/api/admin/reviews/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM customer_reviews WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ==================== SEO & HEALTH ENDPOINTS ====================

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, mongoConnected: isMongoConnected() });
});

function resolveCanonicalOrigin(req: express.Request): string {
  const host = String(req.get('x-forwarded-host') || req.get('host') || '').toLowerCase();
  if (host.includes('localhost') || host.startsWith('127.0.0.1')) {
    return `${req.protocol}://${host}`;
  }
  const envUrl = (process.env.SITE_URL || '').trim().replace(/\/$/, '');
  if (envUrl && !envUrl.includes('://manaratac.com')) {
    return envUrl;
  }
  return 'https://www.manaratac.com';
}

app.get('/robots.txt', (req, res) => {
  const baseUrl = resolveCanonicalOrigin(req);
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
  res.type('text/plain');
  res.send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /api/',
      '',
      `Sitemap: ${baseUrl}/sitemap.xml`,
    ].join('\n')
  );
});

app.get('/sitemap.xml', (req, res) => {
  const baseUrl = resolveCanonicalOrigin(req);
  const today = new Date().toISOString().slice(0, 10);
  const staticPaths = [
    { path: '/', priority: '1.0', changefreq: 'weekly' },
    { path: '/about', priority: '0.8', changefreq: 'monthly' },
    { path: '/services', priority: '0.9', changefreq: 'weekly' },
    { path: '/electrical', priority: '0.9', changefreq: 'weekly' },
    { path: '/projects', priority: '0.8', changefreq: 'weekly' },
    { path: '/warranty', priority: '0.7', changefreq: 'monthly' },
    { path: '/request', priority: '0.9', changefreq: 'monthly' },
    { path: '/track', priority: '0.6', changefreq: 'weekly' },
    { path: '/contact', priority: '0.8', changefreq: 'monthly' },
  ];

  const services = db.prepare('SELECT slug FROM services WHERE active = 1').all() as Array<{ slug: string }>;
  const urls = [
    ...staticPaths.map(
      (item) => `  <url>
    <loc>${baseUrl}${item.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`
    ),
    ...services.map(
      (srv) => `  <url>
    <loc>${baseUrl}/service-detail?slug=${encodeURIComponent(srv.slug)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`
    ),
  ];

  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
  res.type('application/xml');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`);
});

// Serve built frontend in production / unified mode
const DIST_DIR = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  app.use(
    express.static(DIST_DIR, {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        }
      },
    })
  );
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
      next();
      return;
    }
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(400).json({ error: err.message || 'حدث خطأ غير متوقع' });
});

let readyPromise: Promise<void> | null = null;

export async function ensureServerReady(): Promise<void> {
  if (!readyPromise) {
    readyPromise = (async () => {
      await pullFromMongo(db, CUSTOM_UPLOADS_DIR);
    })();
  }
  await readyPromise;
}

if (!process.env.VERCEL) {
  void ensureServerReady().then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  });
}

export default app;
