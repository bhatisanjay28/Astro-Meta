// Generates 0022_blog_redesign_articles.sql from manifest.json + content/*.md
// Usage: bun gen-seed.ts   (run from this directory)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

const DIR = import.meta.dir;
const manifest = JSON.parse(readFileSync(join(DIR, "manifest.json"), "utf8"));
const IMG = manifest.image_base as string;

const q = (s: string | null | undefined) =>
  s === null || s === undefined ? "NULL" : `'${String(s).replace(/'/g, "''")}'`;

const splitIntro = (md: string) => {
  const idx = md.indexOf("\n## ");
  if (idx === -1) return { intro: md.trim(), body: md.trim() };
  return { intro: md.slice(0, idx).trim(), body: md.slice(idx + 1).trim() };
};

const readingMinutes = (md: string) => {
  const words = md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/[#>*`|\-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
};

const cats = new Map<string, string>();
{
  // resolve category slugs -> ids via a CTE-style VALUES list the SQL uses by slug instead.
}

const seenSlugs = new Set<string>();
const rowsEn: string[] = [];
const rowsHi: string[] = [];
const updatesExisting: string[] = [];

// Featured images + author for the 5 pre-existing posts (IDs preserved; slugs untouched).
const existingImages: Record<string, [string, string]> = {
  "how-the-vedic-panchang-works": ["/thumb_panchang_moon.jpg", "Vedic panchang almanac with tithi and nakshatra timings"],
  "the-twelve-rashis-a-computation-first-introduction": ["/solar-image-f046a1.jpg", "Sidereal zodiac wheel with the twelve rashis"],
  "why-the-vedic-day-begins-at-sunrise": ["/thumb_vedic_astro.jpg", "Sunrise over the horizon marking the Vedic day's start"],
  "demystifying-manglik-dosha": ["/thumb_marriage_kundli.jpg", "Birth charts prepared for Manglik dosha analysis"],
  "choghadiya-abhijit-muhurat-everyday-decisions": ["/thumb_dasha_periods.jpg", "Daytime Choghadiya and Abhijit muhurat time slots"],
};
for (const [slug, [img, alt]] of Object.entries(existingImages)) {
  updatesExisting.push(
    `UPDATE blog_posts SET author_name=${q(manifest.author)}, featured_image_url=${q(IMG + img)}, alt_text=${q(alt)} WHERE slug=${q(slug)} AND deleted_at IS NULL;`,
  );
}

for (const a of manifest.articles) {
  if (seenSlugs.has(a.slug)) throw new Error(`duplicate slug: ${a.slug}`);
  seenSlugs.add(a.slug);
  const groupId = randomUUID();
  const lang = a.lang ?? "en";

  if (lang === "en") {
    const file = join(DIR, "content", a.content_file);
    if (!existsSync(file)) throw new Error(`missing content file: ${a.content_file}`);
    const md = readFileSync(file, "utf8").trim();
    const { intro, body } = splitIntro(md);
    const fullMd = intro + "\n\n" + body; // content stores lead + sections
    rowsEn.push(
      `('${a.slug}', ${q(a.title)}, ${q(fullMd)}, ${q(a.excerpt)}, ${q(intro)}, ` +
        `${q(IMG + a.image)}, ${q(a.alt)}, 'published', 'en', '${a.publish_at}', ` +
        `${q(a.seo_title)}, ${q(a.seo_description)}, ${readingMinutes(md)}, ` +
        `${q(manifest.author)}, ${a.is_featured ? "true" : "false"}, '${groupId}', '${a.category}')`,
    );
  }

  const hi = a.hi;
  if (hi) {
    if (seenSlugs.has(hi.slug)) throw new Error(`duplicate hi slug: ${hi.slug}`);
    seenSlugs.add(hi.slug);
    rowsHi.push(
      `('${hi.slug}', ${q(hi.title)}, '', NULL, NULL, ` +
        `${q(IMG + a.image)}, ${q(a.alt)}, 'draft', 'hi', '${a.publish_at}', ` +
        `${q(a.seo_title)}, ${q(a.seo_description)}, NULL, ` +
        `${q(manifest.author)}, false, '${groupId}', '${a.category}')`,
    );
  }
}

// Standalone HI draft (no EN counterpart)
{
  const a = manifest.articles.find((x: { lang?: string }) => x.lang === "hi");
  if (a) {
    rowsHi.push(
      `('${a.slug}', ${q(a.title)}, '', NULL, NULL, ` +
        `${q(IMG + a.image)}, ${q(a.alt)}, 'draft', 'hi', '${a.publish_at}', ` +
        `${q(a.seo_title)}, ${q(a.seo_description)}, NULL, ` +
        `${q(manifest.author)}, false, '${randomUUID()}', '${a.category}')`,
    );
  }
}

const insertCols =
  "(slug, title, content_md, excerpt, intro_md, featured_image_url, alt_text, status, lang, publish_at, " +
  "seo_title, seo_description, reading_minutes, author_name, is_featured, translation_group_id, category_id)";

const sql = `-- 0022: Blog redesign — seed articles from the Stitch "Vyotish Blog Redesign" content set.
-- 11 English articles (published, full bodies) + 12 Hindi DRAFT entries (headline+image only, empty bodies).
-- Existing 5 posts: featured images + author assigned; IDs/slugs/URLs/dates untouched.

-- 1. Existing posts: assign editorial byline + topical featured images from the design set.
${updatesExisting.join("\n")}

-- 2. Category id lookup helper: inserts reference categories by slug.
${rowsEn.length ? `INSERT INTO blog_posts ${insertCols}
SELECT v.slug, v.title, v.content_md, v.excerpt, v.intro_md, v.featured_image_url, v.alt_text, v.status::text, v.lang::text, v.publish_at::timestamptz,
       v.seo_title, v.seo_description, v.reading_minutes::integer, v.author_name, v.is_featured::boolean, v.translation_group_id::uuid, c.id
FROM (VALUES
${rowsEn.map((r) => `  ${r}`).join(",\n")}
) AS v(slug, title, content_md, excerpt, intro_md, featured_image_url, alt_text, status, lang, publish_at, seo_title, seo_description, reading_minutes, author_name, is_featured, translation_group_id, category_slug)
JOIN blog_categories c ON c.slug = v.category_slug
WHERE NOT EXISTS (SELECT 1 FROM blog_posts p WHERE p.slug = v.slug);` : ""}

-- 3. Hindi drafts (headline + image only; bodies stay empty until owner-authored; publish-guarded).
${rowsHi.length ? `INSERT INTO blog_posts ${insertCols}
SELECT v.slug, v.title, v.content_md, v.excerpt, v.intro_md, v.featured_image_url, v.alt_text, v.status::text, v.lang::text, v.publish_at::timestamptz,
       v.seo_title, v.seo_description, v.reading_minutes::integer, v.author_name, v.is_featured::boolean, v.translation_group_id::uuid, c.id
FROM (VALUES
${rowsHi.map((r) => `  ${r}`).join(",\n")}
) AS v(slug, title, content_md, excerpt, intro_md, featured_image_url, alt_text, status, lang, publish_at, seo_title, seo_description, reading_minutes, author_name, is_featured, translation_group_id, category_slug)
JOIN blog_categories c ON c.slug = v.category_slug
WHERE NOT EXISTS (SELECT 1 FROM blog_posts p WHERE p.slug = v.slug);` : ""}
`;

writeFileSync(
  join(DIR, "..", "..", "backend", "supabase", "migrations", "0022_blog_redesign_articles.sql"),
  sql,
  "utf8",
);
console.log(`EN rows: ${rowsEn.length}, HI rows: ${rowsHi.length}, existing updates: ${updatesExisting.length}`);
console.log("wrote backend/supabase/migrations/0022_blog_redesign_articles.sql");
