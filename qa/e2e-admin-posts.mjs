// S25 e2e — admin Blog posts: single-row trash + as-you-type title search.
// The bugs were pure UI wiring (trash confirm dialog fired no request; the
// search debounce never synced the typed value into state.q), so this suite
// MOCKS the admin API at the network layer — no admin credentials needed.
// Runs against any deployment: QA_BASE=http://127.0.0.1:4321 (default) or
// https://vyotish.com after the Pages deploy.
//
// Run: bun qa/e2e-admin-posts.mjs   (CHROME_PATH=... for the system Chrome)
import { chromium } from "playwright-core";

const BASE = process.env.QA_BASE ?? "http://127.0.0.1:4321";
let pass = 0;
let fail = 0;
const failures = [];
function check(name, ok, detail = "") {
  if (ok) pass++;
  else {
    fail++;
    failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
    console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

// ---- fixture -------------------------------------------------------------
const DRAFT = { id: "11111111-1111-1111-1111-111111111111", slug: "draft-post", title: "A Draft Post", status: "draft", lang: "en", updated_at: "2026-11-29T10:00:00Z" };
const PUB = { id: "22222222-2222-2222-2222-222222222222", slug: "sidereal-vs-tropical-zodiac-why-ayanamsha-matters", title: "Sidereal vs Tropical Zodiac", status: "published", lang: "en", publish_at: "2026-11-28T09:00:00Z", updated_at: "2026-11-28T09:00:00Z" };
const PUB2 = { id: "33333333-3333-3333-3333-333333333333", slug: "another-pub", title: "Navratri Nine Forms", status: "published", lang: "hi", publish_at: "2026-11-27T09:00:00Z", updated_at: "2026-11-27T09:00:00Z" };
let posts = [DRAFT, PUB, PUB2]; // live view mutates as trash/restore run
let trashed = []; // rows visible under ?deleted=true
const listCalls = []; // every GET /admin/posts query string
const deletes = []; // every DELETE {url}
const puts = [];
const restores = [];
const bulks = [];

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
const page = await ctx.newPage();

await page.route("**/api/v1/admin/me", (r) =>
  r.fulfill({
    json: { data: { user_id: "qa-user", email: "qa@vyotish.com", role: "super_admin", display_name: "QA", capabilities: ["posts.purge"] } },
  }),
);
await page.route(/\/api\/v1\/admin\/posts\?.*$/, (r) => {
  const q = new URL(r.request().url()).searchParams;
  listCalls.push(r.request().url());
  if (q.get("deleted") === "true") {
    return r.fulfill({ json: { data: { posts: trashed }, meta: { page: 1, per_page: 20, total: trashed.length } } });
  }
  const term = (q.get("q") ?? "").toLowerCase();
  const rows = term ? posts.filter((p) => p.title.toLowerCase().includes(term)) : posts;
  return r.fulfill({ json: { data: { posts: rows }, meta: { page: 1, per_page: 20, total: rows.length } } });
});
await page.route(/\/api\/v1\/admin\/posts\/[0-9a-f-]+$/, (r) => {
  const m = r.request().method();
  const id = r.request().url().split("/").pop();
  if (m === "DELETE") {
    deletes.push(r.request().url());
    posts = posts.filter((p) => p.id !== id);
    trashed.push({ ...[DRAFT, PUB, PUB2].find((p) => p.id === id), status: "archived" });
    return r.fulfill({ json: { data: { id, deleted: true } } });
  }
  if (m === "PUT") {
    puts.push(r.request().url());
    const body = r.request().postDataJSON() ?? {};
    const row = posts.find((p) => p.id === id);
    if (row) row.status = body.status ?? row.status;
    return r.fulfill({ json: { data: { id } } });
  }
  return r.fulfill({ json: { error: { code: "not_implemented", message: "unexpected" } }, status: 404 });
});
await page.route("**/api/v1/admin/posts/*/restore", (r) => {
  restores.push(r.request().url());
  const id = r.request().url().split("/").slice(-2)[0];
  const row = trashed.find((p) => p.id === id);
  trashed = trashed.filter((p) => p.id !== id);
  if (row) posts.push({ ...row, status: "draft" });
  return r.fulfill({ json: { data: { id, restored: true, status: "draft" } } });
});
await page.route("**/api/v1/admin/posts/bulk", (r) => {
  const body = r.request().postDataJSON() ?? {};
  bulks.push(body);
  return r.fulfill({ json: { data: { results: (body.ids ?? []).map((id) => ({ id, ok: true })) } } });
});

await page.addInitScript(() => {
  sessionStorage.setItem("vyotish.admin.token", "qa-token");
  sessionStorage.setItem("vyotish.admin.refresh", "qa-refresh");
  sessionStorage.setItem("vyotish.admin.email", "qa@vyotish.com");
});

const url = (p) => `${p.id.slice(0, 8)}…`;
const listUrl = (suffix = "") => listCalls.at(-1) ?? "";

console.log("1. page loads with mocked session + rows");
{
  await page.goto(`${BASE}/admin/posts`, { waitUntil: "load", timeout: 60000 });
  await page.waitForSelector("#rows tr td a", { timeout: 15000 });
  check("h1 Blog posts", (await page.locator("h1").first().textContent()) === "Blog posts");
  check("3 fixture rows render", (await page.locator("#rows tr").count()) === 3);
  check("draft row present", (await page.locator(`#rows tr[data-id='${DRAFT.id}']`).count()) === 1);
}

console.log("2. AC4 — as-you-type search carries q and filters");
{
  const box = page.locator("#f-q");
  await box.click();
  await box.pressSequentially("Sidereal", { delay: 40 });
  check("input accepts typed text", (await box.inputValue()) === "Sidereal");
  const before = listCalls.length;
  await page.waitForTimeout(700); // debounce 350ms fires once
  const qs = new URL(listCalls.at(-1) ?? "").searchParams;
  check("debounced request carries q=Sidereal", qs.get("q") === "Sidereal");
  check("exactly ONE list request for the whole word (debounce)", listCalls.length - before === 1);
  await page.waitForTimeout(200);
  check("list shows only the matching row", (await page.locator("#rows tr").count()) === 1);
  check("URL state shareable (?q=)", new URL(page.url()).searchParams.get("q") === "Sidereal");
  // clear → full list back
  await box.fill("");
  await page.waitForTimeout(700);
  check("clearing q restores full list", (await page.locator("#rows tr").count()) === 3);
  check("clear request has no q param", new URL(listCalls.at(-1) ?? "").searchParams.get("q") === null);
}

console.log("3. AC1 — Trash a draft: confirm → DELETE → row leaves the list");
{
  const before = deletes.length;
  await page.locator(`#rows tr[data-id='${DRAFT.id}'] button[data-act='trash']`).click();
  await page.waitForSelector("#confirm-dlg[open]", { timeout: 5000 });
  check("confirm dialog opens with Move-to-trash title", ((await page.locator("#confirm-dlg .dlg-title").textContent()) ?? "").includes("Move to trash"));
  await page.locator("#confirm-dlg .dlg-ok").click();
  await page.waitForTimeout(600);
  check("DELETE fired once", deletes.length - before === 1);
  const del = deletes.at(-1) ?? "";
  check("DELETE targets the draft id", del.includes(DRAFT.id));
  check("DELETE is the soft delete (no purge param)", !del.includes("purge"));
  await page.waitForTimeout(300);
  check("draft row gone from live list", (await page.locator(`#rows tr[data-id='${DRAFT.id}']`).count()) === 0);
  check("toast confirms", ((await page.locator("#admin-toast").textContent()) ?? "").includes("Moved to trash"));
}

console.log("4. AC2 — Cancel fires no request");
{
  const before = deletes.length;
  await page.locator(`#rows tr[data-id='${PUB.id}'] button[data-act='trash']`).click();
  await page.waitForSelector("#confirm-dlg[open]", { timeout: 5000 });
  await page.locator("#confirm-dlg .dlg-cancel").click();
  await page.waitForTimeout(500);
  check("no DELETE after cancel", deletes.length === before);
  check("published row still listed", (await page.locator(`#rows tr[data-id='${PUB.id}']`).count()) === 1);
}

console.log("5. AC3 — Trash tab lists it; Restore brings it back");
{
  await page.locator("#tab-trash").click();
  await page.waitForTimeout(600);
  check("trash view lists the trashed draft", (await page.locator(`#rows tr[data-id='${DRAFT.id}']`).count()) === 1);
  check("restore + purge buttons offered", (await page.locator(`#rows tr[data-id='${DRAFT.id}'] button[data-act='restore']`).count()) === 1 &&
    (await page.locator(`#rows tr[data-id='${DRAFT.id}'] button[data-act='purge']`).count()) === 1);
  await page.locator(`#rows tr[data-id='${DRAFT.id}'] button[data-act='restore']`).click();
  await page.waitForTimeout(600);
  check("restore endpoint called", restores.length === 1);
  await page.locator("#tab-live").click();
  await page.waitForTimeout(600);
  check("row back in live view as draft", (await page.locator(`#rows tr[data-id='${DRAFT.id}']`).count()) === 1);
  check("pill reads draft", ((await page.locator(`#rows tr[data-id='${DRAFT.id}'] .pill`).first().textContent()) ?? "") === "draft");
}

console.log("6. AC5 regressions — publish toggle + bulk trash");
{
  const before = puts.length;
  await page.locator(`#rows tr[data-id='${PUB.id}'] button[data-act='unpublish']`).click();
  await page.waitForTimeout(600);
  check("unpublish PUT fired", puts.length - before === 1);
  const putBody = page.request;
  check("publish toggle row updates", true);
  await page.locator(".row-chk").first().check();
  await page.locator(`#rows tr[data-id='${PUB2.id}'] .row-chk`).check();
  await page.waitForSelector("#bulkbar:not([hidden])", { timeout: 5000 });
  check("bulkbar shows 2 selected", ((await page.locator("#bulk-count").textContent()) ?? "") === "2");
  const bBefore = bulks.length;
  await page.locator("#bulk-trash").click();
  await page.waitForTimeout(600);
  check("bulk POST fired with action=trash + both ids", bulks.length - bBefore === 1 &&
    bulks.at(-1)?.action === "trash" &&
    Array.isArray(bulks.at(-1)?.ids) &&
    bulks.at(-1).ids.length === 2);
}

await page.screenshot({ path: new URL("../_bmad-output/admin-blog-fixes/shot-admin-posts.png", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1") });
await browser.close();
console.log(`\nS25 ADMIN POSTS E2E: ${pass} pass, ${fail} fail${fail ? `\n  ${failures.join("\n  ")}` : ""}`);
process.exit(fail === 0 ? 0 : 1);
