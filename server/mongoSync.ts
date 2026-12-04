import { MongoClient, type Db } from 'mongodb';
import type { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const SYNC_TABLES = [
  'admin_users',
  'site_settings',
  'hero_backgrounds',
  'pages',
  'services',
  'technical_specs',
  'projects',
  'why_us_items',
  'faqs',
  'customer_reviews',
  'media',
  'service_requests',
  'contact_messages',
] as const;

let mongoClient: MongoClient | null = null;
let mongoDb: Db | null = null;
let syncTimer: ReturnType<typeof setTimeout> | null = null;
let syncInFlight = false;

export function isMongoConnected(): boolean {
  return Boolean(mongoDb);
}

async function getMongoDb(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) return null;
  if (mongoDb) return mongoDb;

  try {
    mongoClient = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
    await mongoClient.connect();
    await mongoClient.db().command({ ping: 1 });
    mongoDb = mongoClient.db();
    console.log(`[MongoDB] Connected to database "${mongoDb.databaseName}"`);
    return mongoDb;
  } catch (err) {
    console.warn('[MongoDB] Connection unavailable, continuing with local SQLite:', (err as Error).message);
    mongoClient = null;
    mongoDb = null;
    return null;
  }
}

export async function pushToMongo(
  sqlite: DatabaseSync,
  customUploadsDir: string,
  onlyTables?: readonly string[]
): Promise<boolean> {
  const mdb = await getMongoDb();
  if (!mdb || syncInFlight) return false;
  syncInFlight = true;

  const targetTables = onlyTables && onlyTables.length > 0 ? onlyTables : SYNC_TABLES;

  try {
    await Promise.all(
      targetTables.map(async (table) => {
        const rows = sqlite.prepare(`SELECT * FROM ${table}`).all() as Array<Record<string, unknown>>;
        const col = mdb.collection(table);
        await col.deleteMany({});
        if (rows.length > 0) {
          await col.insertMany(rows.map((r) => ({ ...r })));
        }
      })
    );

    if (!onlyTables && fs.existsSync(customUploadsDir)) {
      const files = fs.readdirSync(customUploadsDir).filter((f) => !f.startsWith('.'));
      const filesCol = mdb.collection('custom_files');
      const existingNames = new Set(
        (await filesCol.find({}, { projection: { filename: 1, _id: 0 } }).toArray()).map((d) => String(d.filename))
      );

      for (const fname of files) {
        if (existingNames.has(fname)) continue;
        const full = path.join(customUploadsDir, fname);
        if (!fs.statSync(full).isFile()) continue;
        const dataBase64 = fs.readFileSync(full).toString('base64');
        await filesCol.updateOne(
          { filename: fname },
          { $set: { filename: fname, dataBase64, updatedAt: new Date().toISOString() } },
          { upsert: true }
        );
      }
    }

    await mdb.collection('_sync_meta').updateOne(
      { key: 'portal_state' },
      { $set: { key: 'portal_state', updatedAt: new Date().toISOString() } },
      { upsert: true }
    );
    return true;
  } catch (err) {
    console.warn('[MongoDB] Sync push error:', (err as Error).message);
    return false;
  } finally {
    syncInFlight = false;
  }
}

export async function pullFromMongo(sqlite: DatabaseSync, customUploadsDir: string): Promise<boolean> {
  const mdb = await getMongoDb();
  if (!mdb) return false;

  try {
    const settingsCount = await mdb.collection('site_settings').countDocuments();
    if (settingsCount === 0) {
      // First-time setup: seed MongoDB from local SQLite database
      return await pushToMongo(sqlite, customUploadsDir);
    }

    const [tableDocsList, fileDocs] = await Promise.all([
      Promise.all(
        SYNC_TABLES.map(async (table) => ({
          table,
          docs: await mdb.collection(table).find({}, { projection: { _id: 0 } }).toArray(),
        }))
      ),
      mdb.collection('custom_files').find({}, { projection: { _id: 0 } }).toArray(),
    ]);

    sqlite.exec('BEGIN');
    try {
      for (const { table, docs } of tableDocsList) {
        if (docs.length === 0 && (table === 'admin_users' || table === 'site_settings')) {
          continue;
        }
        const colsInfo = sqlite.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
        const validCols = colsInfo.map((c) => c.name);
        sqlite.prepare(`DELETE FROM ${table}`).run();

        for (const doc of docs) {
          const cols = validCols.filter((c) => Object.prototype.hasOwnProperty.call(doc, c));
          if (cols.length === 0) continue;
          const placeholders = cols.map(() => '?').join(', ');
          const stmt = sqlite.prepare(`INSERT OR REPLACE INTO ${table} (${cols.join(', ')}) VALUES (${placeholders})`);
          stmt.run(...cols.map((c) => (doc[c] === undefined ? null : (doc[c] as string | number | null))));
        }
      }
      sqlite.exec('COMMIT');
    } catch (innerErr) {
      sqlite.exec('ROLLBACK');
      throw innerErr;
    }

    if (!fs.existsSync(customUploadsDir)) {
      fs.mkdirSync(customUploadsDir, { recursive: true });
    }
    for (const fdoc of fileDocs) {
      const fname = String(fdoc.filename || '');
      const b64 = String(fdoc.dataBase64 || '');
      if (!fname || !b64) continue;
      const target = path.join(customUploadsDir, path.basename(fname));
      if (!fs.existsSync(target)) {
        fs.writeFileSync(target, Buffer.from(b64, 'base64'));
      }
    }

    console.log('[MongoDB] Hydrated portal state and custom uploads from Atlas');
    return true;
  } catch (err) {
    console.warn('[MongoDB] Pull error:', (err as Error).message);
    return false;
  }
}

export function scheduleMongoSync(sqlite: DatabaseSync, customUploadsDir: string): void {
  if (!process.env.MONGODB_URI) return;
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    void pushToMongo(sqlite, customUploadsDir);
  }, 400);
}

export async function getCustomFileFromMongo(filename: string): Promise<Buffer | null> {
  const mdb = await getMongoDb();
  if (!mdb) return null;
  try {
    const safeName = path.basename(filename);
    const doc = await mdb.collection('custom_files').findOne({ filename: safeName }, { projection: { dataBase64: 1, _id: 0 } });
    if (!doc || !doc.dataBase64) return null;
    return Buffer.from(String(doc.dataBase64), 'base64');
  } catch {
    return null;
  }
}
