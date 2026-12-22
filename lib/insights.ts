import sanitizeHtml from "sanitize-html";
import db from "./db";

/* Insights — first-person career advice pushed in by the Metro PC Poster Tool.

   Contract (from the client's "Separate Insights feeds" package):
   - POST /api/insights/webhook, Authorization: Bearer <INSIGHTS_WEBHOOK_KEY>,
     Content-Type: application/json, Idempotency-Key header.
   - title, category, excerpt, slug and content are all required; the slug
     must start with "patrick-novick-".
   - content is sanitised to <p> and <h2> only, with no attributes; the other
     fields are plain text (React escapes them on render).
   - test: true validates only — nothing is written.
   - Publishing is once per slug: identical content again returns the same
     receipt; changed content under an existing slug is a 409.
   - Receipt URL is https://www.patricknovick.com/insights/<slug>. The live
     site serves on www (the bare domain 307s there) and the sender refuses
     redirects, so this must be the www host. */

export const SITE_URL = "https://www.patricknovick.com";
export const INSIGHTS_PATH = "/insights";
export const SLUG_PREFIX = "patrick-novick-";

export const LIMITS = {
  title: 200,
  excerpt: 500,
  category: 60,
  content: 200_000, // characters of HTML/text
  slug: 120,
} as const;

export type ArticleInput = {
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string; // sanitised HTML
};

export type Article = ArticleInput & {
  publishedAt: string; // ISO date
  updatedAt: string; // ISO date
};

export type ValidationResult =
  | { ok: true; article: ArticleInput; test: boolean }
  | { ok: false; errors: string[] };

export function articleUrl(slug: string): string {
  return `${SITE_URL}${INSIGHTS_PATH}/${slug}`;
}

/** Paragraphs and second-level headings only, no attributes. Script and
    style contents are dropped entirely; any other tag is removed but its
    text kept. An <h1> in the body becomes <h2> (the page title is the h1). */
const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: ["p", "h2"],
  allowedAttributes: {},
  transformTags: { h1: "h2" },
};

const hasHtml = (s: string) => /<\/?[a-z][\s\S]*?>/i.test(s);

function escapeText(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Accepts HTML or plain text. Plain text: blank lines become paragraphs. */
export function cleanContent(raw: string): string {
  const html = hasHtml(raw)
    ? raw
    : raw
        .split(/\r?\n\s*\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => `<p>${escapeText(p.replace(/\s*\r?\n\s*/g, " "))}</p>`)
        .join("\n");
  return sanitizeHtml(html, SANITIZE_OPTIONS).trim();
}

function plainText(html: string): string {
  const spaced = html.replace(/<\/?(p|h[1-6]|li|br|hr|div|blockquote|tr|td|th|figcaption)\b[^>]*>/gi, " ");
  return sanitizeHtml(spaced, { allowedTags: [], allowedAttributes: {} })
    .replace(/\s+/g, " ")
    .trim();
}

/** Rough reading time for the article header. */
export function readingMinutes(html: string): number {
  const words = plainText(html).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

/** Plain-text field: trimmed, whitespace collapsed, control characters removed. */
const text = (v: unknown) =>
  typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim() : "";

export function validateArticle(body: unknown): ValidationResult {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, errors: ["Body must be a JSON object."] };
  }
  const b = body as Record<string, unknown>;
  const errors: string[] = [];

  const title = text(b.title);
  const category = text(b.category);
  const excerpt = text(b.excerpt);
  const slug = typeof b.slug === "string" ? b.slug.trim() : "";
  const rawContent = typeof b.content === "string" ? b.content.trim() : "";

  if (!title) errors.push("title is required.");
  else if (title.length > LIMITS.title) errors.push(`title must be at most ${LIMITS.title} characters.`);

  if (!category) errors.push("category is required.");
  else if (category.length > LIMITS.category) errors.push(`category must be at most ${LIMITS.category} characters.`);

  if (!excerpt) errors.push("excerpt is required.");
  else if (excerpt.length > LIMITS.excerpt) errors.push(`excerpt must be at most ${LIMITS.excerpt} characters.`);

  if (!slug) errors.push("slug is required.");
  else if (!/^[a-z0-9-]+$/.test(slug)) errors.push("slug may contain only lowercase letters, digits and hyphens.");
  else if (!slug.startsWith(SLUG_PREFIX) || slug.length === SLUG_PREFIX.length)
    errors.push(`slug must start with "${SLUG_PREFIX}".`);
  else if (slug.length > LIMITS.slug) errors.push(`slug must be at most ${LIMITS.slug} characters.`);

  if (!rawContent) errors.push("content is required.");
  else if (rawContent.length > LIMITS.content) errors.push(`content must be at most ${LIMITS.content} characters.`);

  if (b.test !== undefined && typeof b.test !== "boolean") errors.push("test must be true or false.");

  const content = rawContent ? cleanContent(rawContent) : "";
  if (rawContent && !plainText(content)) errors.push("content is empty after removing unsafe HTML.");

  if (errors.length) return { ok: false, errors };
  return { ok: true, test: b.test === true, article: { title, slug, category, excerpt, content } };
}

/** Same article (after cleaning) as one already stored? */
export function sameArticle(a: ArticleInput, b: ArticleInput): boolean {
  return a.title === b.title && a.category === b.category && a.excerpt === b.excerpt && a.content === b.content;
}

// ---------------------------------------------------------------------------
// Storage — Turso `articles` table
// ---------------------------------------------------------------------------

/* Created here rather than in lib/db.ts's bootstrap: that batch is
   fire-and-forget, so on a cold instance the first article query could run
   before the table exists. Awaiting this once per process removes the race. */
let ensured: Promise<unknown> | null = null;
function ensureTable() {
  ensured ??= db
    .execute(`CREATE TABLE IF NOT EXISTS articles (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      slug       TEXT NOT NULL UNIQUE,
      title      TEXT NOT NULL,
      category   TEXT NOT NULL,
      excerpt    TEXT NOT NULL,
      content    TEXT NOT NULL,
      created_at INTEGER NOT NULL DEFAULT (unixepoch()),
      updated_at INTEGER NOT NULL DEFAULT (unixepoch())
    )`)
    .then(() => db.execute(`CREATE INDEX IF NOT EXISTS idx_articles_created ON articles(created_at DESC)`))
    .catch((err) => {
      ensured = null; // retry on the next call
      throw err;
    });
  return ensured;
}

const COLUMNS = "title, slug, category, excerpt, content, created_at, updated_at";

function toArticle(r: Record<string, unknown>): Article {
  return {
    title: String(r.title),
    slug: String(r.slug),
    category: String(r.category),
    excerpt: String(r.excerpt),
    content: String(r.content),
    publishedAt: new Date(Number(r.created_at) * 1000).toISOString(),
    updatedAt: new Date(Number(r.updated_at) * 1000).toISOString(),
  };
}

/** All published articles, newest first. Never throws: a database outage (or
    a build without TURSO_DATABASE_URL) renders an empty listing instead. */
export async function listArticles(): Promise<Article[]> {
  try {
    await ensureTable();
    const res = await db.execute(`SELECT ${COLUMNS} FROM articles ORDER BY created_at DESC, id DESC`);
    return res.rows.map((r) => toArticle(r as Record<string, unknown>));
  } catch (err) {
    console.error("[insights] listArticles failed:", err);
    return [];
  }
}

/** One article by slug, or null. Throws on a database error so the webhook
    never mistakes an outage for "slug is free". */
export async function findArticle(slug: string): Promise<Article | null> {
  await ensureTable();
  const res = await db.execute({ sql: `SELECT ${COLUMNS} FROM articles WHERE slug = ? LIMIT 1`, args: [slug] });
  return res.rows[0] ? toArticle(res.rows[0] as Record<string, unknown>) : null;
}

/** For pages: one article by slug, or null (including on a database error). */
export async function getArticle(slug: string): Promise<Article | null> {
  try {
    return await findArticle(slug);
  } catch (err) {
    console.error("[insights] getArticle failed:", err);
    return null;
  }
}

/** Publish once. "conflict" means the slug already holds different content. */
export async function publishArticle(
  article: ArticleInput,
): Promise<"published" | "already-published" | "conflict"> {
  await ensureTable();
  // ON CONFLICT DO NOTHING makes two simultaneous identical requests safe:
  // exactly one inserts, the other falls through to the comparison below.
  const res = await db.execute({
    sql: `INSERT INTO articles (title, slug, category, excerpt, content)
          VALUES (?, ?, ?, ?, ?)
          ON CONFLICT(slug) DO NOTHING`,
    args: [article.title, article.slug, article.category, article.excerpt, article.content],
  });
  if (res.rowsAffected > 0) return "published";

  const existing = await findArticle(article.slug);
  return existing && sameArticle(existing, article) ? "already-published" : "conflict";
}

/** Returns whether an article with this slug existed. */
export async function deleteArticle(slug: string): Promise<boolean> {
  await ensureTable();
  const res = await db.execute({ sql: "DELETE FROM articles WHERE slug = ?", args: [slug] });
  return res.rowsAffected > 0;
}
