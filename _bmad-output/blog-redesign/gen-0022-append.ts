/**
 * One-shot generator: appends the "batch 2" reconciliation rows to
 * backend/supabase/migrations/0022_blog_redesign_articles.sql so the
 * migration file reproduces the live DB exactly (5 EN articles + 5 HI
 * draft twins that were added to the DB directly during the session).
 * Content is fetched from Supabase REST and SQL-escaped mechanically —
 * never hand-copied.
 */
import { readFileSync, appendFileSync } from "node:fs";

const envText = readFileSync(new URL("../../backend/.env", import.meta.url), "utf8");
const env = Object.fromEntries(
  envText
    .split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"(.*)"$/, "$1")];
    }),
);
const url = env.SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("backend/.env missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY");

const SLUGS = [
  "how-the-vedic-panchang-works",
  "the-twelve-rashis-a-computation-first-introduction",
  "why-the-vedic-day-begins-at-sunrise",
  "demystifying-manglik-dosha",
  "choghadiya-abhijit-muhurat-everyday-decisions",
];

async function rest(path: string): Promise<unknown> {
  const res = await fetch(`${url}/rest/v1/${path}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!res.ok) throw new Error(`${path} → ${res.status} ${await res.text()}`);
  return res.json();
}

interface Row {
  slug: string;
  title: string;
  content_md: string | null;
  excerpt: string | null;
  intro_md: string | null;
  featured_image_url: string | null;
  alt_text: string | null;
  status: string;
  lang: string;
  publish_at: string;
  seo_title: string | null;
  seo_description: string | null;
  reading_minutes: number | null;
  author_name: string | null;
  is_featured: boolean | null;
  translation_group_id: string | null;
  category_id: string | null;
}

const en = (await rest(
  `blog_posts?slug=in.(${SLUGS.join(",")})&deleted_at=is.null&lang=eq.en&select=slug,title,content_md,excerpt,intro_md,featured_image_url,alt_text,status,lang,publish_at,seo_title,seo_description,reading_minutes,author_name,is_featured,translation_group_id,category_id`,
)) as Row[];
if (en.length !== 5) throw new Error(`expected 5 EN rows, got ${en.length}`);
const groups = en.map((r) => r.translation_group_id).filter(Boolean).join(",");
const hi = (await rest(
  `blog_posts?translation_group_id=in.(${groups})&deleted_at=is.null&lang=eq.hi&select=slug,title,content_md,excerpt,intro_md,featured_image_url,alt_text,status,lang,publish_at,seo_title,seo_description,reading_minutes,author_name,is_featured,translation_group_id,category_id`,
)) as Row[];
if (hi.length !== 5) throw new Error(`expected 5 HI twins, got ${hi.length}`);

const catRes = (await rest(
  `blog_categories?select=id,slug`,
)) as Array<{ id: string; slug: string }>;
const catById = new Map(catRes.map((c) => [c.id, c.slug]));

// diagnostics: flag any suspicious literal double-apostrophes in DB content
for (const r of [...en, ...hi]) {
  const hits = (r.content_md ?? "").match(/''/g);
  if (hits) console.log(`WARN doubled quotes in ${r.slug}: ${hits.length}`);
}

const q = (v: string | null | undefined): string =>
  v === null || v === undefined ? "NULL" : `'${v.replace(/'/g, "''")}'`;

function valuesRow(r: Row, catSlug: string): string {
  return `  (${q(r.slug)}, ${q(r.title)}, ${q(r.content_md)}, ${q(r.excerpt)}, ${q(r.intro_md)}, ` +
    `${q(r.featured_image_url)}, ${q(r.alt_text)}, ${q(r.status)}, ${q(r.lang)}, ` +
    `${q(r.publish_at)}, ${q(r.seo_title)}, ${q(r.seo_description)}, ` +
    `${r.reading_minutes ?? "NULL"}, ${q(r.author_name)}, ${r.is_featured ? "true" : "false"}, ` +
    `${q(r.translation_group_id)}, ${q(catSlug)})`;
}

const rows = [
  ...en.map((r) => valuesRow(r, catById.get(r.category_id ?? "") ?? "??")),
  ...hi.map((r) => valuesRow(r, catById.get(r.category_id ?? "") ?? "??")),
];

const block = `
-- 4. Reconciliation batch (2026-11-28): five further EN articles plus their HI
-- draft twins. These rows were applied to the live database directly during
-- the blog-redesign session and are recorded here so a fresh environment
-- reproduces the final state. Idempotent: guarded by slug existence, and HI
-- rows stay DRAFT with empty bodies (owner authors + publishes via admin).
INSERT INTO blog_posts (slug, title, content_md, excerpt, intro_md, featured_image_url, alt_text, status, lang, publish_at, seo_title, seo_description, reading_minutes, author_name, is_featured, translation_group_id, category_id)
SELECT v.slug, v.title, v.content_md, v.excerpt, v.intro_md, v.featured_image_url, v.alt_text, v.status::text, v.lang::text, v.publish_at::timestamptz,
       v.seo_title, v.seo_description, v.reading_minutes::integer, v.author_name, v.is_featured::boolean, v.translation_group_id::uuid, c.id
FROM (VALUES
${rows.join(",\n")}
) AS v(slug, title, content_md, excerpt, intro_md, featured_image_url, alt_text, status, lang, publish_at, seo_title, seo_description, reading_minutes, author_name, is_featured, translation_group_id, category_slug)
JOIN blog_categories c ON c.slug = v.category_slug
WHERE NOT EXISTS (SELECT 1 FROM blog_posts p WHERE p.slug = v.slug);
`;

const target = new URL("../../backend/supabase/migrations/0022_blog_redesign_articles.sql", import.meta.url);
appendFileSync(target, block.replace(/\n/g, "\r\n"));
console.log(`appended ${rows.length} rows to 0022 (${en.length} EN + ${hi.length} HI)`);
