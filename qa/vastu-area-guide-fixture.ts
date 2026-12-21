/** Isolated local Vastu area-guide preview. Requires the existing temporary PGlite package.
 * Every public response is produced by the real Hono API against migrated SQL data.
 */
import app from "../backend/src/app";
const modulePath = process.env.VASTU_PGLITE_MODULE;
if (!modulePath) throw new Error("Set VASTU_PGLITE_MODULE to a local PGlite entry.");
const { PGlite } = await import(modulePath);
const db = new PGlite();
await db.exec("create role anon; create role authenticated; create role service_role bypassrls; grant usage on schema public to anon, authenticated, service_role; alter default privileges in schema public grant all on tables to anon, authenticated, service_role;");
await db.exec("create table public.admin_users(user_id uuid primary key); create table public.consultation_requests(id uuid primary key default gen_random_uuid()); create schema storage; create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);");
const migrations = [
  "20261219190000_vastu_foundation.sql",
  "20261219190100_vastu_service_schema.sql",
  "20261219190200_vastu_private_bucket.sql",
  "20261220070219_vastu_editorial_publication.sql",
  "20261220091620_vastu_self_service.sql",
  "20261220092938_vastu_directional_visual_guidance.sql",
  "20261220144557_vastu_property_area_catalog.sql",
  "20261220152300_vastu_editorial_expansion.sql",
  "20261221024517_vastu_area_guide_content_reference.sql",
];
for (const file of migrations) await db.exec(await Bun.file(new URL(`../backend/supabase/migrations/${file}`, import.meta.url)).text());
const rows = async (sql: string, params: unknown[] = []) => (await db.query(sql, params)).rows;
const counts = await rows("select property_type,count(*)::int as total,count(*) filter (where status='VERIFIED')::int as verified from vastu_area_catalog group by property_type order by property_type");
const active = await rows("select r.snapshot from vastu_releases r join vastu_active_release a on a.release_id=r.id where a.singleton");
const snapshot = active[0].snapshot;
if (snapshot.version !== "area-guide-4" || snapshot.space_types.length !== 40 || snapshot.rules.length !== 2 ||
    JSON.stringify(counts) !== JSON.stringify([{property_type:"industrial",total:18,verified:0},{property_type:"office",total:12,verified:0},{property_type:"residential",total:16,verified:2}])) {
  throw new Error("Unexpected migrated content: " + JSON.stringify(counts));
}
const rest = Bun.serve({
  hostname: "127.0.0.1", port: 3196,
  async fetch(req) {
    const url = new URL(req.url);
    const eq = (key: string) => url.searchParams.get(key)?.slice(3);
    switch (url.pathname) {
      case "/rest/v1/vastu_pages":
        return Response.json(await rows("select slug,lang,title,description,sections from vastu_pages where slug=$1 and lang=$2 and status='published'", [eq("slug"), eq("lang")]));
      case "/rest/v1/vastu_area_catalog": {
        const property = eq("property_type");
        return Response.json(await rows("select * from vastu_area_catalog where enabled and ($1::text is null or property_type=$1) order by property_type,sort_order", [property ?? null]));
      }
      case "/rest/v1/vastu_property_types":
        return Response.json(await rows("select slug,parent_slug,label_en,label_hi,subtypes from vastu_property_types where enabled order by sort_order"));
      case "/rest/v1/vastu_space_types":
        return Response.json(await rows("select slug,label_en,label_hi,safety_sensitive from vastu_space_types where enabled order by slug"));
      case "/rest/v1/vastu_active_release":
        return Response.json([{vastu_releases:{snapshot}}]);
      default: return Response.json([]);
    }
  }
});
const backend = Bun.serve({
  hostname: "127.0.0.1", port: 3197,
  fetch: req => app.fetch(req, {
    SUPABASE_URL: `http://127.0.0.1:${rest.port}`,
    SUPABASE_SERVICE_ROLE_KEY: "local-test-only",
    ALLOW_LOCALHOST_CORS: "true",
    RATE_LIMIT_DISABLED: true,
  }),
});
console.log(`Migrated ${migrations.length} Vastu migrations; ${JSON.stringify(counts)}. Local preview API http://127.0.0.1:${backend.port}`);
