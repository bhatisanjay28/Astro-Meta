/** Isolated QA only: execute both SQL migrations in temporary PostgreSQL WASM.
 * Expose the resulting test data through a bounded local PostgREST-shaped fixture
 * so the real Hono and Astro paths can be exercised without production credentials.
 * Run with VASTU_PGLITE_MODULE pointing to a temporary @electric-sql/pglite install.
 */
import app from "../backend/src/app";
const modulePath=process.env.VASTU_PGLITE_MODULE;
if(!modulePath)throw new Error("Set VASTU_PGLITE_MODULE to the locally installed package entry.");
const {PGlite}=await import(modulePath);
const db=new PGlite();
// Match the live Supabase project's default table grants before migrations.
await db.exec("create role anon; create role authenticated; create role service_role bypassrls; grant usage on schema public to anon, authenticated, service_role; alter default privileges in schema public grant all on tables to anon, authenticated, service_role;");
await db.exec("create table public.admin_users(user_id uuid primary key); create table public.consultation_requests(id uuid primary key default gen_random_uuid()); create schema storage; create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);");
for(const filename of ["20261219190000_vastu_foundation.sql","20261219190100_vastu_service_schema.sql","20261219190200_vastu_private_bucket.sql"]){
  await db.exec(await Bun.file(new URL(`../backend/supabase/migrations/${filename}`,import.meta.url)).text());
}
const rows=async(sql:string,params:unknown[]=[]) => (await db.query(sql,params)).rows;
const rules=await rows("select * from vastu_rule_revisions order by rule_key");
const tables=await rows("select relname,relrowsecurity from pg_class where relnamespace='public'::regnamespace and relname like 'vastu_%' and relkind='r'");
const active=await rows("select release_id from vastu_active_release");
if(rules.length!==54||tables.some((r:any)=>!r.relrowsecurity)||active[0].release_id!==null)throw new Error("Migration verification failed");
console.log(`SQL QA: ${rules.length} draft rules; ${tables.length} tables with RLS; no active release.`);
const grants=await rows("select c.relname, role.name, privilege.name as privilege, has_table_privilege(role.name, c.oid, privilege.name) as granted from pg_class c cross join (values ('anon'),('authenticated'),('service_role')) role(name) cross join (values ('SELECT'),('INSERT'),('UPDATE'),('DELETE'),('TRUNCATE'),('REFERENCES'),('TRIGGER')) privilege(name) where c.relnamespace='public'::regnamespace and c.relkind='r' and c.relname like 'vastu_%'");
for(const grant of grants){
  const expected=grant.name==="service_role"&&["SELECT","INSERT","UPDATE","DELETE"].includes(grant.privilege);
  if(grant.granted!==expected)throw new Error("Unexpected table privilege: "+JSON.stringify(grant));
}
console.log("SQL QA: Supabase defaults overridden; backend CRUD only on all 18 tables.");
// Model Supabase's normally granted table privileges to confirm RLS itself
// denies direct access. Test identities are isolated within this in-memory DB.
await db.exec("create role qa_anon; create role qa_authenticated; grant usage on schema public to qa_anon, qa_authenticated; grant select, insert, update, delete on all tables in schema public to qa_anon, qa_authenticated;");
for (const role of ["qa_anon", "qa_authenticated"]) {
  await db.exec("set role " + role);
  try {
    for (const table of tables) {
      const result=await rows("select count(*)::int as count from public."+table.relname);
      if(result[0].count!==0)throw new Error(role+" unexpectedly read "+table.relname);
    }
    let denied=false;
    try { await db.exec("insert into public.vastu_property_types(slug,label_en,label_hi) values ('qa-denied','QA','QA')"); }
    catch(error) { denied=(error as {code?:string}).code==="42501"; }
    if(!denied)throw new Error(role+" unexpectedly inserted Vastu data");
  } finally { await db.exec("reset role"); }
}
console.log("SQL QA: both unprivileged roles denied direct reads on every Vastu table and insert privilege.");
const sources=await rows("select * from vastu_sources");
const properties=await rows("select slug,parent_slug,label_en,label_hi from vastu_property_types where enabled order by sort_order");
const spaces=await rows("select slug,label_en,label_hi,safety_sensitive from vastu_space_types where enabled order by slug");
const templates=await rows("select * from vastu_report_templates order by version desc");
const bucket=await rows("select * from storage.buckets where id='vastu-plans'");
if(bucket.length!==1||bucket[0].public!==false)throw new Error("Private bucket configuration incorrect");
const snapshot={schema_version:1,version:"qa-synthetic-only",report_template:{key:templates[0].template_key,version:templates[0].version,sections:templates[0].sections},property_types:properties.map((r:any)=>r.slug),space_types:spaces.map((r:any)=>r.slug),
  rules:rules.filter((r:any)=>r.purpose==="evaluation").map((r:any)=>({
    rule_key:r.rule_key,revision:r.revision,property_type:r.property_type,space_type:r.space_type,evidence_status:r.evidence_status,
    purpose:r.purpose,school:r.school,predicate:r.predicate,copy:r.copy,
    sources:sources.map((s:any)=>({work_key:s.work_key,title:s.title,edition:s.edition,locator:s.locator,url:s.url,is_primary:true,verified:true}))
  }))};
let saved:unknown=null;
const fixture=Bun.serve({hostname:"127.0.0.1",port:3198,async fetch(req){
  const u=new URL(req.url), path=u.pathname;
  if(path==="/rest/v1/vastu_pages")return Response.json(await rows("select slug,lang,title,description,sections from vastu_pages where slug=$1 and lang=$2",[u.searchParams.get("slug")?.slice(3),u.searchParams.get("lang")?.slice(3)]));
  if(path==="/rest/v1/vastu_property_types")return Response.json(properties);
  if(path==="/rest/v1/vastu_space_types")return Response.json(spaces);
  if(path==="/rest/v1/vastu_active_release")return Response.json([{vastu_releases:{snapshot}}]);
  if(path==="/rest/v1/consultation_requests"&&req.method==="POST"){
    saved=await req.json();return Response.json([{id:"00000000-0000-4000-8000-000000000001"}],{status:201});
  }
  if(path==="/_qa/saved")return Response.json(saved);
  return Response.json([]);
}});
const backend=Bun.serve({hostname:"127.0.0.1",port:3199,fetch:(req)=>app.fetch(req,{SUPABASE_URL:`http://127.0.0.1:${fixture.port}`,SUPABASE_SERVICE_ROLE_KEY:"local-test-only",ALLOW_LOCALHOST_CORS:"true",RATE_LIMIT_DISABLED:true})});
console.log(`Fixture REST :${fixture.port}; real Hono QA :${backend.port}`);
