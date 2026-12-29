import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { migrateStatisticsIfNeeded, seedDatabaseIfNeeded } from "./seed";
import { BILINGUAL_COLUMNS, migrateBilingualCmsIfNeeded } from "./bilingual-defaults";

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "wanatera-data")
  : path.resolve(process.cwd(), "data");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const DB_PATH = process.env.DATABASE_PATH
  ? path.resolve(process.env.DATABASE_PATH)
  : path.join(DATA_DIR, "wanatera.sqlite");

export interface QueryResult {
  changes: number;
  lastInsertRowid: number;
}

export function getPostgresUrl(): string {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    ""
  ).trim();
}

export function isPostgres(): boolean {
  const url = getPostgresUrl();
  return url.startsWith("postgres://") || url.startsWith("postgresql://");
}

let pgClient: NeonQueryFunction<false, false> | null = null;
function getPg(): NeonQueryFunction<false, false> {
  if (!pgClient) {
    const url = getPostgresUrl();
    if (!url) throw new Error("DATABASE_URL is not configured");
    pgClient = neon(url);
  }
  return pgClient;
}

interface SqliteStatement {
  all: (...params: unknown[]) => unknown[];
  get: (...params: unknown[]) => unknown;
  run: (...params: unknown[]) => { changes?: number; lastInsertRowid?: number | bigint };
}
interface SqliteDb {
  exec: (sql: string) => void;
  prepare: (sql: string) => SqliteStatement;
}

let sqliteInstance: SqliteDb | null = null;
function getSqlite(): SqliteDb {
  if (!sqliteInstance) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    // Dynamic require keeps node:sqlite out of Postgres-only serverless bundles
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const sqlite = require("node:sqlite") as { DatabaseSync: new (p: string) => SqliteDb };
    sqliteInstance = new sqlite.DatabaseSync(DB_PATH);
    sqliteInstance.exec("PRAGMA journal_mode = WAL;");
    sqliteInstance.exec("PRAGMA foreign_keys = ON;");
    sqliteInstance.exec("PRAGMA busy_timeout = 5000;");
  }
  return sqliteInstance;
}

function toPgPlaceholders(sql: string): string {
  let idx = 0;
  let inSingle = false;
  let out = "";
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    if (ch === "'") {
      out += ch;
      if (inSingle && sql[i + 1] === "'") {
        out += "'";
        i++;
      } else {
        inSingle = !inSingle;
      }
      continue;
    }
    if (ch === "?" && !inSingle) {
      idx += 1;
      out += `$${idx}`;
    } else {
      out += ch;
    }
  }
  return out;
}

const TABLES_WITH_ID = new Set([
  "admins",
  "sessions",
  "login_logs",
  "activity_logs",
  "nav_items",
  "statistics",
  "programs",
  "policies",
  "documentation",
  "articles",
  "team_members",
  "social_links",
  "messages",
  "page_views",
]);

function normalizeInsertReturning(pgSql: string): { sql: string; expectsId: boolean } {
  const trimmed = pgSql.trim().replace(/;+\s*$/, "");
  const m = trimmed.match(/^INSERT\s+INTO\s+"?([a-z_]+)"?/i);
  if (!m) return { sql: trimmed, expectsId: false };
  if (/\bRETURNING\b/i.test(trimmed)) return { sql: trimmed, expectsId: true };
  if (TABLES_WITH_ID.has(m[1].toLowerCase())) {
    return { sql: `${trimmed} RETURNING id`, expectsId: true };
  }
  return { sql: trimmed, expectsId: false };
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

const PG_SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS admins (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'editor',
    is_active INTEGER NOT NULL DEFAULT 1,
    last_login_at TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    id SERIAL PRIMARY KEY,
    token_hash TEXT NOT NULL UNIQUE,
    admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text
  )`,
  `CREATE TABLE IF NOT EXISTS login_logs (
    id SERIAL PRIMARY KEY,
    admin_id INTEGER,
    email TEXT NOT NULL,
    status TEXT NOT NULL,
    ip_address TEXT NOT NULL DEFAULT '',
    user_agent TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text
  )`,
  `CREATE TABLE IF NOT EXISTS activity_logs (
    id SERIAL PRIMARY KEY,
    admin_id INTEGER,
    admin_name TEXT NOT NULL DEFAULT 'System',
    action TEXT NOT NULL,
    entity TEXT NOT NULL,
    details TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text
  )`,
  `CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text
  )`,
  `CREATE TABLE IF NOT EXISTS nav_items (
    id SERIAL PRIMARY KEY,
    label TEXT NOT NULL,
    href TEXT NOT NULL DEFAULT '',
    parent_id INTEGER REFERENCES nav_items(id) ON DELETE CASCADE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    is_dropdown INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS statistics (
    id SERIAL PRIMARY KEY,
    key TEXT NOT NULL UNIQUE,
    label TEXT NOT NULL,
    value INTEGER NOT NULL DEFAULT 0,
    start_value INTEGER NOT NULL DEFAULT 0,
    suffix TEXT NOT NULL DEFAULT '+',
    description TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS programs (
    id SERIAL PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    number_label TEXT NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    summary TEXT NOT NULL,
    content TEXT NOT NULL,
    location TEXT NOT NULL DEFAULT 'Indonesia',
    impact_points TEXT NOT NULL DEFAULT '[]',
    image_url TEXT NOT NULL DEFAULT '',
    is_featured INTEGER NOT NULL DEFAULT 1,
    is_active INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text
  )`,
  `CREATE TABLE IF NOT EXISTS policies (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    published_date TEXT NOT NULL,
    document_url TEXT NOT NULL DEFAULT '',
    document_name TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'published',
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text
  )`,
  `CREATE TABLE IF NOT EXISTS documentation (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    media_type TEXT NOT NULL DEFAULT 'image',
    source_type TEXT NOT NULL DEFAULT 'url',
    media_url TEXT NOT NULL,
    thumbnail_url TEXT NOT NULL DEFAULT '',
    event_date TEXT NOT NULL DEFAULT '',
    location TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text
  )`,
  `CREATE TABLE IF NOT EXISTS articles (
    id SERIAL PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    thumbnail_url TEXT NOT NULL DEFAULT '',
    author TEXT NOT NULL DEFAULT 'Tim Redaksi Wanatera',
    published_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'published',
    views INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text
  )`,
  `CREATE TABLE IF NOT EXISTS team_members (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    division TEXT NOT NULL DEFAULT 'Pengurus Inti',
    bio TEXT NOT NULL DEFAULT '',
    photo_url TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS social_links (
    id SERIAL PRIMARY KEY,
    platform TEXT NOT NULL UNIQUE,
    label TEXT NOT NULL,
    handle TEXT NOT NULL DEFAULT '',
    url TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    is_active INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    ticket_code TEXT NOT NULL UNIQUE,
    source TEXT NOT NULL DEFAULT 'kontak',
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    is_starred INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text
  )`,
  `CREATE TABLE IF NOT EXISTS page_views (
    id SERIAL PRIMARY KEY,
    path TEXT NOT NULL,
    visit_date TEXT NOT NULL,
    visitor_hash TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP::text
  )`,
  `CREATE INDEX IF NOT EXISTS idx_page_views_date ON page_views(visit_date)`,
  `CREATE INDEX IF NOT EXISTS idx_messages_read ON messages(is_read, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_articles_status ON articles(status, published_date)`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token_hash)`,
];

const SQLITE_SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'editor',
    is_active INTEGER NOT NULL DEFAULT 1,
    last_login_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    token_hash TEXT NOT NULL UNIQUE,
    admin_id INTEGER NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
  );
  CREATE TABLE IF NOT EXISTS login_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    admin_id INTEGER,
    email TEXT NOT NULL,
    status TEXT NOT NULL,
    ip_address TEXT NOT NULL DEFAULT '',
    user_agent TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS activity_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    admin_id INTEGER,
    admin_name TEXT NOT NULL DEFAULT 'System',
    action TEXT NOT NULL,
    entity TEXT NOT NULL,
    details TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS nav_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    label TEXT NOT NULL,
    href TEXT NOT NULL DEFAULT '',
    parent_id INTEGER,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    is_dropdown INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (parent_id) REFERENCES nav_items(id) ON DELETE CASCADE
  );
  CREATE TABLE IF NOT EXISTS statistics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT NOT NULL UNIQUE,
    label TEXT NOT NULL,
    value INTEGER NOT NULL DEFAULT 0,
    start_value INTEGER NOT NULL DEFAULT 0,
    suffix TEXT NOT NULL DEFAULT '+',
    description TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS programs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    number_label TEXT NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    summary TEXT NOT NULL,
    content TEXT NOT NULL,
    location TEXT NOT NULL DEFAULT 'Indonesia',
    impact_points TEXT NOT NULL DEFAULT '[]',
    image_url TEXT NOT NULL DEFAULT '',
    is_featured INTEGER NOT NULL DEFAULT 1,
    is_active INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS policies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    published_date TEXT NOT NULL,
    document_url TEXT NOT NULL DEFAULT '',
    document_name TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'published',
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS documentation (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    media_type TEXT NOT NULL DEFAULT 'image',
    source_type TEXT NOT NULL DEFAULT 'url',
    media_url TEXT NOT NULL,
    thumbnail_url TEXT NOT NULL DEFAULT '',
    event_date TEXT NOT NULL DEFAULT '',
    location TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    thumbnail_url TEXT NOT NULL DEFAULT '',
    author TEXT NOT NULL DEFAULT 'Tim Redaksi Wanatera',
    published_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'published',
    views INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS team_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    division TEXT NOT NULL DEFAULT 'Pengurus Inti',
    bio TEXT NOT NULL DEFAULT '',
    photo_url TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS social_links (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    platform TEXT NOT NULL UNIQUE,
    label TEXT NOT NULL,
    handle TEXT NOT NULL DEFAULT '',
    url TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    is_active INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_code TEXT NOT NULL UNIQUE,
    source TEXT NOT NULL DEFAULT 'kontak',
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    is_starred INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS page_views (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    path TEXT NOT NULL,
    visit_date TEXT NOT NULL,
    visitor_hash TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_page_views_date ON page_views(visit_date);
  CREATE INDEX IF NOT EXISTS idx_messages_read ON messages(is_read, created_at);
  CREATE INDEX IF NOT EXISTS idx_articles_status ON articles(status, published_date);
  CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token_hash);
`;

async function rawQueryAll<T>(sql: string, params: unknown[] = []): Promise<T[]> {
  if (isPostgres()) {
    const pgSql = toPgPlaceholders(sql);
    const rows = (await getPg().query(pgSql, params)) as T[];
    return toPlain(rows);
  }
  const db = getSqlite();
  return toPlain(db.prepare(sql).all(...params) as T[]);
}

async function rawQueryGet<T>(sql: string, params: unknown[] = []): Promise<T | undefined> {
  if (isPostgres()) {
    const rows = await rawQueryAll<T>(sql, params);
    return rows[0];
  }
  const db = getSqlite();
  const row = db.prepare(sql).get(...params) as T | undefined;
  return row ? toPlain(row) : undefined;
}

async function rawRun(sql: string, params: unknown[] = []): Promise<QueryResult> {
  if (isPostgres()) {
    const pgSql = toPgPlaceholders(sql);
    const { sql: finalSql, expectsId } = normalizeInsertReturning(pgSql);
    const res = await getPg().query(finalSql, params, { fullResults: true });
    const rows = (res as { rows?: Record<string, unknown>[]; rowCount?: number }).rows || [];
    const rowCount = Number((res as { rowCount?: number }).rowCount ?? rows.length);
    const idVal = expectsId && rows[0] && rows[0].id !== undefined ? Number(rows[0].id) : 0;
    return { changes: rowCount, lastInsertRowid: idVal };
  }
  const db = getSqlite();
  const info = db.prepare(sql).run(...params);
  return {
    changes: Number(info.changes ?? 0),
    lastInsertRowid: Number(info.lastInsertRowid ?? 0),
  };
}

let initPromise: Promise<void> | null = null;

export async function ensureDbReady(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      if (isPostgres()) {
        const pg = getPg();
        for (const stmt of PG_SCHEMA_STATEMENTS) {
          await pg.query(stmt);
        }
        for (const [table, col] of BILINGUAL_COLUMNS) {
          await pg.query(
            `ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS ${col} TEXT NOT NULL DEFAULT ''`
          );
        }
      } else {
        const sqlite = getSqlite();
        sqlite.exec(SQLITE_SCHEMA_SQL);
        for (const [table, col] of BILINGUAL_COLUMNS) {
          const cols = sqlite.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
          if (!cols.some((c) => c.name === col)) {
            sqlite.exec(`ALTER TABLE ${table} ADD COLUMN ${col} TEXT NOT NULL DEFAULT ''`);
          }
        }
      }
      const executor = { all: rawQueryAll, get: rawQueryGet, run: rawRun };
      await seedDatabaseIfNeeded(executor, hashPassword);
      await migrateStatisticsIfNeeded(executor);
      await migrateBilingualCmsIfNeeded(executor);
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

export async function dbAll<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T[]> {
  await ensureDbReady();
  return rawQueryAll<T>(sql, params);
}

export async function dbGet<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T | undefined> {
  await ensureDbReady();
  return rawQueryGet<T>(sql, params);
}

export async function dbRun(sql: string, params: unknown[] = []): Promise<QueryResult> {
  await ensureDbReady();
  return rawRun(sql, params);
}

export function toPlain<T>(value: T): T {
  if (value === null || value === undefined || typeof value !== "object") {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => toPlain(item)) as unknown as T;
  }
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(value as Record<string, unknown>)) {
    out[key] = toPlain((value as Record<string, unknown>)[key]);
  }
  return out as T;
}

export async function getSettingJson<T>(key: string, fallback: T): Promise<T> {
  const row = await dbGet<{ value: string }>("SELECT value FROM site_settings WHERE key = ?", [
    key,
  ]);
  if (!row) return fallback;
  try {
    return JSON.parse(row.value) as T;
  } catch {
    return fallback;
  }
}

export async function setSettingJson<T>(key: string, value: T): Promise<void> {
  const now = new Date().toISOString();
  await dbRun(
    `INSERT INTO site_settings (key, value, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    [key, JSON.stringify(value), now]
  );
}

export async function logActivity(
  admin: { id: number | null; name: string },
  action: string,
  entity: string,
  details = ""
): Promise<void> {
  try {
    await dbRun(
      `INSERT INTO activity_logs (admin_id, admin_name, action, entity, details)
       VALUES (?, ?, ?, ?, ?)`,
      [admin.id, admin.name, action, entity, details.slice(0, 500)]
    );
  } catch {
    // Non-blocking audit log write
  }
}
