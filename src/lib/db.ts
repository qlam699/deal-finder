import Database from "better-sqlite3";
import path from "path";

const DB_PATH = process.env.DATA_DIR
  ? path.join(process.env.DATA_DIR, "data.db")
  : path.join(process.cwd(), "data.db");

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    initSchema();
  }
  return db;
}

export type ScrapeSettings = {
  personalOnly: boolean;
  minPrice: number;
  maxPrice: number;
  /** Min profit margin (%) required to publish a deal to the list. */
  minMarginPercent: number;
  /** Case-insensitive substrings; skip ads if title/body contains any. */
  skipKeywords: string[];
  /** Target published deals per category per scrape run. */
  limitPerCategory: number;
};

export const DEFAULT_SCRAPE_SETTINGS: ScrapeSettings = {
  personalOnly: true,
  minPrice: 100000,
  maxPrice: 60000000,
  minMarginPercent: 10,
  skipKeywords: ["bể", "hư", "hỏng", "sọc", "xác"],
  limitPerCategory: 20,
};

const MIN_SCRAPE_LIMIT = 1;
const MAX_SCRAPE_LIMIT = 50;

export function clampScrapeLimitSetting(n: unknown, fallback = DEFAULT_SCRAPE_SETTINGS.limitPerCategory): number {
  const v = Math.floor(Number(n));
  if (!Number.isFinite(v)) return fallback;
  return Math.min(MAX_SCRAPE_LIMIT, Math.max(MIN_SCRAPE_LIMIT, v));
}

const MAX_SKIP_KEYWORDS = 100;
const MAX_SKIP_KEYWORD_LENGTH = 80;

export function normalizeSkipKeywords(input?: unknown): string[] {
  let raw: string[] = [];
  if (Array.isArray(input)) {
    raw = input.map((x) => String(x ?? ""));
  } else if (typeof input === "string") {
    raw = input.split(/[\n,;]+/);
  }

  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    const trimmed = item.trim().replace(/\s+/g, " ");
    if (!trimmed) continue;
    const clipped = trimmed.slice(0, MAX_SKIP_KEYWORD_LENGTH);
    const key = clipped.toLocaleLowerCase("vi");
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clipped);
    if (out.length >= MAX_SKIP_KEYWORDS) break;
  }
  return out;
}

function normalizeScrapeSettings(input?: Partial<ScrapeSettings> | null): ScrapeSettings {
  const rawMargin = Math.floor(
    Number(input?.minMarginPercent ?? DEFAULT_SCRAPE_SETTINGS.minMarginPercent),
  );
  const next: ScrapeSettings = {
    personalOnly: input?.personalOnly ?? DEFAULT_SCRAPE_SETTINGS.personalOnly,
    minPrice: Math.max(0, Math.floor(Number(input?.minPrice ?? DEFAULT_SCRAPE_SETTINGS.minPrice))),
    maxPrice: Math.max(
      0,
      Math.floor(Number(input?.maxPrice ?? DEFAULT_SCRAPE_SETTINGS.maxPrice)),
    ),
    minMarginPercent: Number.isFinite(rawMargin)
      ? Math.min(100, Math.max(1, rawMargin))
      : DEFAULT_SCRAPE_SETTINGS.minMarginPercent,
    skipKeywords: normalizeSkipKeywords(
      input?.skipKeywords ?? DEFAULT_SCRAPE_SETTINGS.skipKeywords,
    ),
    limitPerCategory: clampScrapeLimitSetting(
      input?.limitPerCategory,
      DEFAULT_SCRAPE_SETTINGS.limitPerCategory,
    ),
  };

  if (next.maxPrice < next.minPrice) {
    next.maxPrice = next.minPrice;
  }

  return next;
}

export function getScrapeSettings(): ScrapeSettings {
  const row = getDb()
    .prepare("SELECT value FROM settings WHERE key = 'scrape_settings'")
    .get() as { value?: string } | undefined;

  if (!row?.value) {
    return { ...DEFAULT_SCRAPE_SETTINGS };
  }

  try {
    const parsed = JSON.parse(row.value) as Partial<ScrapeSettings>;
    return normalizeScrapeSettings(parsed);
  } catch {
    return { ...DEFAULT_SCRAPE_SETTINGS };
  }
}

export function saveScrapeSettings(input?: Partial<ScrapeSettings> | null): ScrapeSettings {
  const next = normalizeScrapeSettings(input);
  getDb()
    .prepare(
      "INSERT OR REPLACE INTO settings (key, value) VALUES ('scrape_settings', ?)",
    )
    .run(JSON.stringify(next));

  return next;
}

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
export const DEFAULT_GROQ_MODEL = "qwen/qwen3.8-27b";
export const DEFAULT_DEEPSEEK_MODEL = "deepseek-v4.1-flash";
export const DEFAULT_DEEPSEEK_BASE_URL = "https://api.deepseek.com";

export function getGeminiModel(): string {
  const row = getDb()
    .prepare("SELECT value FROM settings WHERE key = 'gemini_model'")
    .get() as { value?: string } | undefined;

  const model = row?.value?.trim();
  return model || DEFAULT_GEMINI_MODEL;
}

export function saveGeminiModel(input: string): string {
  const model = String(input || "").trim();
  if (!model) {
    throw new Error("Gemini model is required");
  }
  getDb()
    .prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('gemini_model', ?)")
    .run(model);
  return model;
}

export function getGroqModel(): string {
  const row = getDb()
    .prepare("SELECT value FROM settings WHERE key = 'groq_model'")
    .get() as { value?: string } | undefined;

  const model = row?.value?.trim();
  return model || DEFAULT_GROQ_MODEL;
}

export function saveGroqModel(input: string): string {
  const model = String(input || "").trim();
  if (!model) {
    throw new Error("Groq model is required");
  }
  getDb()
    .prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('groq_model', ?)")
    .run(model);
  return model;
}

export function getDeepSeekModel(): string {
  const row = getDb()
    .prepare("SELECT value FROM settings WHERE key = 'deepseek_model'")
    .get() as { value?: string } | undefined;

  const model = row?.value?.trim();
  return model || DEFAULT_DEEPSEEK_MODEL;
}

export function saveDeepSeekModel(input: string): string {
  const model = String(input || "").trim();
  if (!model) {
    throw new Error("DeepSeek model is required");
  }
  getDb()
    .prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('deepseek_model', ?)")
    .run(model);
  return model;
}

export function getDeepSeekBaseUrl(): string {
  const row = getDb()
    .prepare("SELECT value FROM settings WHERE key = 'deepseek_base_url'")
    .get() as { value?: string } | undefined;

  const url = row?.value?.trim();
  return url || DEFAULT_DEEPSEEK_BASE_URL;
}

/** Normalizes (trim, strip trailing slashes) and validates an http(s) base URL. */
export function normalizeBaseUrl(input: string): string {
  const raw = String(input || "").trim().replace(/\/+$/, "");
  if (!raw) {
    throw new Error("Base URL is required");
  }
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error("Base URL không hợp lệ (cần dạng https://...)");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Base URL phải bắt đầu bằng http:// hoặc https://");
  }
  return raw;
}

export function saveDeepSeekBaseUrl(input: string): string {
  const url = normalizeBaseUrl(input);
  getDb()
    .prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('deepseek_base_url', ?)")
    .run(url);
  return url;
}

function initSchema() {
  const d = db!;

  d.exec(`
    CREATE TABLE IF NOT EXISTS seen_products (
      chotot_id TEXT PRIMARY KEY,
      first_seen_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      chotot_category_id TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      chotot_id TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      price INTEGER NOT NULL,
      listed_at INTEGER,
      category TEXT,
      image TEXT,
      url TEXT,
      market_price INTEGER,
      deal_price INTEGER,
      profit_margin REAL,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
      checked INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 0,
      company_ad INTEGER NOT NULL DEFAULT 0,
      raw_json TEXT,
      content TEXT,
      deleted_at TEXT
    );

    CREATE TABLE IF NOT EXISTS api_keys (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      provider TEXT NOT NULL,
      api_key TEXT NOT NULL,
      label TEXT,
      priority INTEGER NOT NULL DEFAULT 0,
      requests_today INTEGER NOT NULL DEFAULT 0,
      last_reset TEXT NOT NULL DEFAULT (date('now', 'localtime')),
      last_error TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
  // Backward compatibility for old DB files.
  try {
    d.exec("ALTER TABLE products ADD COLUMN deleted_at TEXT");
  } catch {
    // Column already exists.
  }
  try {
    d.exec("ALTER TABLE products ADD COLUMN listed_at INTEGER");
  } catch {
    // Column already exists.
  }
  try {
    d.exec("ALTER TABLE products ADD COLUMN content TEXT");
  } catch {
    // Column already exists.
  }
  try {
    d.exec("ALTER TABLE products ADD COLUMN deal_price INTEGER");
  } catch {
    // Column already exists.
  }
  try {
    d.exec("ALTER TABLE products ADD COLUMN published INTEGER NOT NULL DEFAULT 0");
  } catch {
    // Column already exists.
  }
  try {
    d.exec("ALTER TABLE products ADD COLUMN company_ad INTEGER NOT NULL DEFAULT 0");
  } catch {
    // Column already exists.
  }

  // Backfill seller type from stored Chợ Tốt payload (company_ad=true → bán chuyên).
  const sellerBackfill = d
    .prepare("SELECT value FROM settings WHERE key = 'company_ad_backfilled'")
    .get() as { value: string } | undefined;
  if (!sellerBackfill) {
    const rows = d
      .prepare("SELECT id, raw_json FROM products WHERE raw_json IS NOT NULL")
      .all() as { id: number; raw_json: string }[];
    const upd = d.prepare("UPDATE products SET company_ad = ? WHERE id = ?");
    for (const row of rows) {
      try {
        const raw = JSON.parse(row.raw_json) as { company_ad?: boolean };
        upd.run(raw.company_ad === true ? 1 : 0, row.id);
      } catch {
        // ignore
      }
    }
    d.prepare(
      "INSERT OR REPLACE INTO settings (key, value) VALUES ('company_ad_backfilled', '1')",
    ).run();
  }

  // Existing rows were already shown on the web — keep them visible.
  const publishedMigrated = d
    .prepare("SELECT value FROM settings WHERE key = 'products_published_migrated'")
    .get() as { value: string } | undefined;
  if (!publishedMigrated) {
    d.exec(`
      UPDATE products SET published = 1 WHERE published = 0;
      INSERT OR REPLACE INTO settings (key, value) VALUES ('products_published_migrated', '1');
    `);
  }

  // Older / wrong deal rows: deal phải ≤ giá Chợ Tốt (listing).
  d.exec(`
    UPDATE products
    SET deal_price = CASE
      WHEN market_price IS NULL OR market_price <= 0 THEN NULL
      WHEN price <= 0 THEN NULL
      ELSE MIN(price, CAST(ROUND(market_price * 0.9) AS INTEGER))
    END
    WHERE market_price IS NOT NULL
      AND (deal_price IS NULL OR deal_price > price)
  `);

  // Backfill content from raw_json.body for older rows.
  const missingContent = d
    .prepare(
      "SELECT id, raw_json FROM products WHERE (content IS NULL OR content = '') AND raw_json IS NOT NULL",
    )
    .all() as { id: number; raw_json: string }[];
  const updateContent = d.prepare("UPDATE products SET content = ? WHERE id = ?");
  for (const row of missingContent) {
    try {
      const raw = JSON.parse(row.raw_json) as { body?: string };
      if (raw.body) updateContent.run(raw.body, row.id);
    } catch {
      // ignore invalid json
    }
  }

  // Backfill seen history from existing products.
  d.exec(`
    INSERT OR IGNORE INTO seen_products (chotot_id)
    SELECT chotot_id FROM products
  `);

  // One-time: convert previously stored UTC timestamps to VN local (+7h).
  const migrated = d
    .prepare("SELECT value FROM settings WHERE key = 'timezone_vn_migrated'")
    .get() as { value: string } | undefined;
  if (!migrated) {
    d.exec(`
      UPDATE products
      SET created_at = datetime(created_at, '+7 hours')
      WHERE created_at IS NOT NULL;

      UPDATE products
      SET deleted_at = datetime(deleted_at, '+7 hours')
      WHERE deleted_at IS NOT NULL;

      UPDATE seen_products
      SET first_seen_at = datetime(first_seen_at, '+7 hours')
      WHERE first_seen_at IS NOT NULL;

      UPDATE api_keys
      SET created_at = datetime(created_at, '+7 hours')
      WHERE created_at IS NOT NULL;

      INSERT OR REPLACE INTO settings (key, value) VALUES ('timezone_vn_migrated', '1');
    `);
  }

  // Seed default categories if empty
  const count = d.prepare("SELECT COUNT(*) as c FROM categories").get() as { c: number };
  if (count.c === 0) {
    const insert = d.prepare("INSERT INTO categories (name, chotot_category_id, enabled) VALUES (?, ?, ?)");
    insert.run("Điện thoại", "5010", 1);
    insert.run("Laptop", "5030", 1);
    insert.run("Máy tính bảng", "5040", 0);
    insert.run("Xe đạp", "2060", 0);
  }

  // Fix wrong historical seed: 5020=Tivi/Âm thanh, 5030=Laptop, 5040=Máy tính bảng
  const catFixed = d.prepare("SELECT value FROM settings WHERE key = 'chotot_cg_ids_fixed'").get() as
    | { value: string }
    | undefined;
  if (!catFixed) {
    d.prepare(
      "UPDATE categories SET chotot_category_id = '5030' WHERE name = 'Laptop' AND chotot_category_id = '5020'",
    ).run();
    d.prepare(
      "UPDATE categories SET chotot_category_id = '5040' WHERE name = 'Máy tính bảng' AND chotot_category_id = '5030'",
    ).run();
    d.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('chotot_cg_ids_fixed', '1')").run();
  }

  const xeDapAdded = d.prepare("SELECT value FROM settings WHERE key = 'category_xe_dap_added'").get() as
    | { value: string }
    | undefined;
  if (!xeDapAdded) {
    d.prepare(
      "INSERT OR IGNORE INTO categories (name, chotot_category_id, enabled) VALUES ('Xe đạp', '2060', 0)",
    ).run();
    d.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('category_xe_dap_added', '1')").run();
  }

  const defaultEnabled = d.prepare("SELECT value FROM settings WHERE key = 'category_default_enabled_v2'").get() as
    | { value: string }
    | undefined;
  if (!defaultEnabled) {
    d.prepare("UPDATE categories SET enabled = 0 WHERE name IN ('Máy tính bảng', 'Xe đạp')").run();
    d.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('category_default_enabled_v2', '1')").run();
  }
}

// Product helpers
export function insertProduct(product: {
  chotot_id: string;
  title: string;
  price: number;
  listed_at?: number;
  category?: string;
  image?: string;
  url?: string;
  content?: string;
  raw_json?: string;
  /** 1 = Bán chuyên (company_ad), 0 = Cá nhân */
  company_ad?: number;
}): { changes: number; productId: number | null } {
  const d = getDb();
  const tx = d.transaction((input: typeof product) => {
    const seen = d
      .prepare("SELECT chotot_id FROM seen_products WHERE chotot_id = ?")
      .get(input.chotot_id) as { chotot_id: string } | undefined;

    if (seen) {
      return { changes: 0, productId: null as number | null };
    }

    d.prepare("INSERT OR IGNORE INTO seen_products (chotot_id) VALUES (?)").run(
      input.chotot_id,
    );

    const result = d
      .prepare(`
        INSERT OR IGNORE INTO products (
          chotot_id, title, price, listed_at, category, image, url, content, raw_json, published, company_ad
        )
        VALUES (
          @chotot_id, @title, @price, @listed_at, @category, @image, @url, @content, @raw_json, 0, @company_ad
        )
      `)
      .run({
        ...input,
        company_ad: input.company_ad ? 1 : 0,
      });

    return {
      changes: result.changes,
      productId: result.changes > 0 ? Number(result.lastInsertRowid) : null,
    };
  });

  return tx(product);
}

export function getProductsByIds(ids: number[]) {
  if (ids.length === 0) return [];
  const placeholders = ids.map(() => "?").join(",");
  return getDb()
    .prepare(
      `SELECT * FROM products WHERE id IN (${placeholders}) AND deleted_at IS NULL AND checked = 0`,
    )
    .all(...ids);
}

/** Pending scrape rows (not shown on web yet) — for interrupted-job recovery. */
export function getUnpublishedProductIds(): number[] {
  const rows = getDb()
    .prepare(
      "SELECT id FROM products WHERE published = 0 AND deleted_at IS NULL ORDER BY id ASC",
    )
    .all() as { id: number }[];
  return rows.map((r) => r.id);
}

export function getProductById(id: number) {
  return getDb()
    .prepare("SELECT * FROM products WHERE id = ? AND deleted_at IS NULL AND published = 1")
    .get(id);
}

export function getUncheckedProducts(limit = 5) {
  return getDb()
    .prepare(
      "SELECT * FROM products WHERE checked = 0 AND deleted_at IS NULL ORDER BY COALESCE(listed_at, 0) DESC, created_at DESC LIMIT ?",
    )
    .all(limit);
}

export function updateProductPrice(
  id: number,
  marketPrice: number,
  dealPrice: number,
  profitMargin: number,
) {
  getDb()
    .prepare(
      "UPDATE products SET market_price = ?, deal_price = ?, profit_margin = ?, checked = 1 WHERE id = ?",
    )
    .run(marketPrice, dealPrice, profitMargin, id);
}

/** Default min profit margin (%) when settings omit a value. */
export const MIN_PUBLISH_MARGIN_PERCENT = DEFAULT_SCRAPE_SETTINGS.minMarginPercent;

/**
 * After AI pricing: keep + show if margin >= minMarginPercent; otherwise hard-delete
 * product row (seen_products stays so the ad is never scraped again). Never goes to trash.
 */
export function publishOrDiscardAfterPriceCheck(
  id: number,
  minMarginPercent: number = MIN_PUBLISH_MARGIN_PERCENT,
): "published" | "discarded" {
  const threshold = Math.min(
    100,
    Math.max(1, Math.floor(Number(minMarginPercent)) || MIN_PUBLISH_MARGIN_PERCENT),
  );
  const row = getDb()
    .prepare(
      "SELECT checked, profit_margin, published FROM products WHERE id = ?",
    )
    .get(id) as
    | { checked: number; profit_margin: number | null; published: number }
    | undefined;

  if (!row) return "discarded";

  const margin = Number(row.profit_margin);
  const isDeal =
    row.checked === 1 && Number.isFinite(margin) && margin >= threshold;

  if (isDeal) {
    getDb().prepare("UPDATE products SET published = 1 WHERE id = ?").run(id);
    return "published";
  }

  // Reject: remove from products entirely (not trash). seen_products keeps the chotot_id.
  getDb().prepare("DELETE FROM products WHERE id = ?").run(id);
  return "discarded";
}

const PRODUCT_SORT_COLUMNS: Record<string, string> = {
  title: "title",
  category: "category",
  company_ad: "company_ad",
  listed_at: "COALESCE(listed_at, strftime('%s', created_at))",
  price: "price",
  deal_price: "deal_price",
  market_price: "market_price",
  profit_margin: "profit_margin",
  created_at: "created_at",
};

export function getProducts(opts: {
  category?: string;
  search?: string;
  limit?: number;
  offset?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}) {
  const { category, search, limit = 50, offset = 0, sortBy = "created_at", sortOrder = "desc" } = opts;
  const sortColumn = PRODUCT_SORT_COLUMNS[sortBy] ?? PRODUCT_SORT_COLUMNS.created_at;
  const dir = sortOrder === "asc" ? "ASC" : "DESC";

  let sql = "SELECT * FROM products WHERE deleted_at IS NULL AND published = 1";
  const params: unknown[] = [];

  if (category) {
    sql += " AND category = ?";
    params.push(category);
  }

  if (search) {
    sql += " AND (title LIKE ? OR CAST(chotot_id AS TEXT) LIKE ?)";
    const like = `%${search}%`;
    params.push(like, like);
  }

  sql += ` ORDER BY ${sortColumn} ${dir} LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  return getDb().prepare(sql).all(...params);
}

export function getAllActiveProductsForExistenceCheck() {
  return getDb()
    .prepare(
      "SELECT id, url FROM products WHERE deleted_at IS NULL AND published = 1 AND url IS NOT NULL AND url != '' ORDER BY id ASC",
    )
    .all() as { id: number; url: string }[];
}

export function countProducts(category?: string, search?: string) {
  let sql = "SELECT COUNT(*) as total FROM products WHERE deleted_at IS NULL AND published = 1";
  const params: unknown[] = [];

  if (category) {
    sql += " AND category = ?";
    params.push(category);
  }

  if (search) {
    sql += " AND (title LIKE ? OR CAST(chotot_id AS TEXT) LIKE ?)";
    const like = `%${search}%`;
    params.push(like, like);
  }

  const row = getDb().prepare(sql).get(...params) as { total: number };
  return row.total;
}

export function getDeletedProducts(opts: { limit?: number; offset?: number }) {
  const { limit = 50, offset = 0 } = opts;
  return getDb()
    .prepare(
      "SELECT * FROM products WHERE deleted_at IS NOT NULL AND published = 1 ORDER BY deleted_at DESC LIMIT ? OFFSET ?",
    )
    .all(limit, offset);
}

export function countDeletedProducts() {
  const row = getDb()
    .prepare(
      "SELECT COUNT(*) as total FROM products WHERE deleted_at IS NOT NULL AND published = 1",
    )
    .get() as { total: number };
  return row.total;
}

export function softDeleteProduct(id: number) {
  return getDb()
    .prepare(
      "UPDATE products SET deleted_at = datetime('now', 'localtime') WHERE id = ? AND deleted_at IS NULL AND published = 1",
    )
    .run(id);
}

export function restoreProduct(id: number) {
  return getDb()
    .prepare("UPDATE products SET deleted_at = NULL WHERE id = ? AND published = 1")
    .run(id);
}

export function hardDeleteProduct(id: number) {
  return getDb()
    .prepare("DELETE FROM products WHERE id = ?")
    .run(id);
}

export function hardDeleteAllTrashedProducts() {
  return getDb()
    .prepare("DELETE FROM products WHERE deleted_at IS NOT NULL")
    .run();
}

// Category helpers
export function getCategories() {
  return getDb().prepare("SELECT * FROM categories ORDER BY id").all();
}

export function getEnabledCategories() {
  return getDb().prepare("SELECT * FROM categories WHERE enabled = 1").all();
}

export function toggleCategory(id: number, enabled: boolean) {
  getDb().prepare("UPDATE categories SET enabled = ? WHERE id = ?").run(enabled ? 1 : 0, id);
}

export function addCategory(name: string, chotot_category_id: string) {
  return getDb().prepare("INSERT INTO categories (name, chotot_category_id) VALUES (?, ?)").run(name, chotot_category_id);
}

// API Key helpers
export function getApiKeys() {
  return getDb().prepare("SELECT * FROM api_keys ORDER BY priority ASC, id ASC").all();
}

export function getActiveKeyForProvider(provider: string) {
  const d = getDb();
  refreshDailyKeyCounters(d);
  return d.prepare(
    "SELECT * FROM api_keys WHERE provider = ? AND status = 'active' ORDER BY priority ASC, id ASC LIMIT 1"
  ).get(provider);
}

export function getNextAvailableKey() {
  const d = getDb();
  refreshDailyKeyCounters(d);
  return d.prepare(
    "SELECT * FROM api_keys WHERE status = 'active' ORDER BY priority ASC, id ASC"
  ).all();
}

function refreshDailyKeyCounters(d: Database.Database) {
  // New VN local day: reset counters and revive keys exhausted by daily quota.
  d.prepare(`
    UPDATE api_keys
    SET
      requests_today = 0,
      last_reset = date('now', 'localtime'),
      status = 'active',
      last_error = NULL
    WHERE last_reset != date('now', 'localtime')
      AND (
        status = 'exhausted_today'
        OR (
          status = 'error'
          AND (
            lower(COALESCE(last_error, '')) LIKE '%429%'
            OR lower(COALESCE(last_error, '')) LIKE '%too many requests%'
            OR lower(COALESCE(last_error, '')) LIKE '%quota exceeded%'
            OR lower(COALESCE(last_error, '')) LIKE '%free_tier%'
            OR lower(COALESCE(last_error, '')) LIKE '%free tier%'
          )
        )
      )
  `).run();

  // Still reset counters for other keys (error/active) on new day.
  d.prepare(`
    UPDATE api_keys
    SET requests_today = 0, last_reset = date('now', 'localtime')
    WHERE last_reset != date('now', 'localtime')
  `).run();
}

export function incrementKeyUsage(id: number) {
  getDb().prepare("UPDATE api_keys SET requests_today = requests_today + 1 WHERE id = ?").run(id);
}

export function markKeyError(id: number, error: string) {
  getDb().prepare("UPDATE api_keys SET last_error = ?, status = 'error' WHERE id = ?").run(error, id);
}

/** Daily quota / rate-limit: skip this key until next local day. */
export function markKeyExhaustedToday(id: number, error: string) {
  getDb()
    .prepare(
      "UPDATE api_keys SET last_error = ?, status = 'exhausted_today', last_reset = date('now', 'localtime') WHERE id = ?",
    )
    .run(error, id);
}

export function addApiKey(provider: string, apiKey: string, label?: string) {
  const d = getDb();
  const maxPriority = d.prepare("SELECT COALESCE(MAX(priority), 0) as m FROM api_keys").get() as {
    m: number;
  };
  return d
    .prepare("INSERT INTO api_keys (provider, api_key, label, priority) VALUES (?, ?, ?, ?)")
    .run(provider, apiKey, label || null, maxPriority.m + 1);
}

/** Persist list order: first id = highest priority (runs first). */
export function reorderApiKeys(orderedIds: number[]) {
  const d = getDb();
  const update = d.prepare("UPDATE api_keys SET priority = ? WHERE id = ?");
  const tx = d.transaction((ids: number[]) => {
    ids.forEach((id, index) => {
      update.run(index + 1, id);
    });
  });
  tx(orderedIds);
}

export function deleteApiKey(id: number) {
  getDb().prepare("DELETE FROM api_keys WHERE id = ?").run(id);
}

export function resetKeyStatus(id: number) {
  getDb().prepare("UPDATE api_keys SET status = 'active', last_error = NULL WHERE id = ?").run(id);
}
