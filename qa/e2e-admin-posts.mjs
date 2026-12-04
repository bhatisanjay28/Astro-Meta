// Admin Blog posts, title search, and editor category selection.
// The admin API is mocked at the network layer. No admin credentials needed.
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
const saves = [];
const categories = [
  { slug: "panchang", name: "Panchang" },
  { slug: "vedic-astrology-basics", name: "Vedic Astrology Basics" },
];
let taxonomyFails = false;
let categoryCalls = 0;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
const page = await ctx.newPage();

await page.route("**/api/v1/admin/me", (r) =>
  r.fulfill({
    json: { data: { user_id: "qa-user", email: "qa@vyotish.com", role: "super_admin", display_name: "QA", capabilities: ["posts.purge"] } },
  }),
);
await page.route(/\/api\/v1\/admin\/posts\?.*$/, async (r) => {
  const q = new URL(r.request().url()).searchParams;
  listCalls.push(r.request().url());
  const term = (q.get("q") ?? "").toLowerCase();
  const terms = term ? term.split(/\s+/u) : [];
  const source = q.get("deleted") === "true" ? trashed : posts;
  const rows = source.filter((p) => terms.every((word) => p.title.toLowerCase().includes(word)));
  if (term === "tropical") await new Promise((resolve) => setTimeout(resolve, 650));
  await r.fulfill({
    json: { data: { posts: rows }, meta: { page: Number(q.get("page")), per_page: 20, total: rows.length } },
  });
});
await page.route("**/api/v1/admin/categories", (r) => {
  categoryCalls++;
  return taxonomyFails
    ? r.fulfill({ status: 503, json: { error: { message: "Categories temporarily unavailable" } } })
    : r.fulfill({ json: { data: { categories } } });
});
await page.route("**/api/v1/admin/posts", (r) => {
  saves.push(r.request().postDataJSON());
  return r.fulfill({ json: { data: { id: DRAFT.id } } });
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
    saves.push(body);
    const row = posts.find((p) => p.id === id);
    if (row) row.status = body.status ?? row.status;
    return r.fulfill({ json: { data: { id } } });
  }
  return r.fulfill({ json: { data: {
    ...DRAFT,
    content_md: "Draft content",
    category: categories.find((c) => c.slug === saves.find((p) => p.title === "New title")?.category) ?? categories[0],
  } } });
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
  await page.goto(`${BASE}/admin/posts/?page=2`, { waitUntil: "load", timeout: 60000 });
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
  check("new search resets page", qs.get("page") === "1" && !new URL(page.url()).searchParams.has("page"));
  await box.press("Space");
  await page.waitForTimeout(450);
  check("typing pause preserves trailing space and caret", await box.evaluate((el) =>
    el.value === "Sidereal " && el.selectionStart === 9 && document.activeElement === el));
  const twoWords = page.waitForRequest((r) => new URL(r.url()).searchParams.get("q") === "Sidereal Zodiac");
  await box.pressSequentially("Zodiac");
  await page.waitForURL((p) => p.searchParams.get("q") === "Sidereal Zodiac");
  check("second word reaches the API", new URL((await twoWords).url()).searchParams.get("q") === "Sidereal Zodiac");
  await box.evaluate((el) => el.setSelectionRange(3, 3));
  await page.waitForTimeout(500);
  check("caret stays in the middle after results update", await box.evaluate((el) => el.selectionStart === 3));

  const older = page.waitForRequest((r) => new URL(r.url()).searchParams.get("q") === "Tropical");
  await box.fill("Tropical");
  await box.press("Enter");
  await older;
  await box.fill("Navratri Nine");
  await box.press("Enter");
  await page.waitForSelector(`#rows tr[data-id='${PUB2.id}']`);
  await page.waitForTimeout(700);
  check("late results cannot overwrite the newer search", (await page.locator(`#rows tr[data-id='${PUB2.id}']`).count()) === 1);

  const beforeComposition = listCalls.length;
  await box.evaluate((el) => {
    el.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }));
    el.value = "ग्रह गोचर";
    el.dispatchEvent(new InputEvent("input", { bubbles: true, isComposing: true }));
  });
  await page.waitForTimeout(450);
  check("composition defers searching until input is committed", listCalls.length === beforeComposition);
  const composed = page.waitForRequest((r) => new URL(r.url()).searchParams.get("q") === "ग्रह गोचर");
  await box.dispatchEvent("compositionend");
  await page.waitForURL((p) => p.searchParams.get("q") === "ग्रह गोचर");
  check("Hindi text reaches the API unchanged", new URL((await composed).url()).searchParams.get("q") === "ग्रह गोचर");
  // clear → full list back
  const cleared = page.waitForResponse((r) => {
    const url = new URL(r.url());
    return url.pathname === "/api/v1/admin/posts" && !url.searchParams.has("q");
  });
  await box.fill("");
  await cleared;
  await page.waitForFunction(() => document.querySelectorAll("#rows tr[data-id]").length === 3);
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
  check("publish toggle sends draft status", saves.at(-1)?.status === "draft");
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

console.log("7. New and existing posts can choose categories");
{
  await page.setViewportSize({ width: 390, height: 844 });
  const before = categoryCalls;
  // DOM-level click: this navigation crosses documents, and a CDP pointer
  // click can be re-delivered to the NEW page mid-retry (it once landed on
  // the editor's Save post button and silently submitted a draft).
  await page.getByRole("link", { name: "+ New post" }).evaluate((el) => el.click());
  await page.waitForURL((u) => u.pathname.includes("edit"), { timeout: 8000 });
  const picker = page.getByRole("combobox", { name: "Category", exact: true });
  await picker.locator('option[value="vedic-astrology-basics"]').waitFor({ state: "attached" });
  check("new editor loads all categories", categoryCalls === before + 1 && (await picker.locator("option").count()) === 3);
  check("category retry stays hidden after success", !(await page.locator("#category-retry").isVisible()));
  check("Hindi publish warning is hidden on English drafts", !(await page.locator("#hi-guard").isVisible()));
  await page.locator("#lang").selectOption("hi");
  await page.locator("#status").selectOption("published");
  check("Hindi publish warning appears when the article body is empty", await page.locator("#hi-guard").isVisible());
  await page.locator("#status").selectOption("draft");
  await page.locator("#lang").selectOption("en");
  await page.locator("#title").fill("New title");
  await page.locator("#content_md").fill("New content");
  await picker.selectOption("vedic-astrology-basics");
  await page.waitForSelector("#preview .pv-cat");
  check("selected category appears in preview", (await page.locator("#preview .pv-cat").textContent()) === "Vedic Astrology Basics");
  // saving a NEW post navigates on success — DOM click keeps the gesture
  // single-sourced (same pointer re-delivery risk as "+ New post" above)
  await page.getByRole("button", { name: "Save post" }).evaluate((el) => el.click());
  await page.waitForURL((p) => p.searchParams.get("id") === DRAFT.id);
  check("new post sends the chosen category slug", saves.at(-1)?.category === "vedic-astrology-basics");
  await picker.locator('option[value="vedic-astrology-basics"]').waitFor({ state: "attached" });
  check("existing editor selects the saved category", (await picker.inputValue()) === "vedic-astrology-basics");

  taxonomyFails = true;
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Retry categories" }).waitFor();
  check("lookup failure is visible and editing the category is disabled", (await picker.isDisabled()) &&
    (await page.locator("#category-status").textContent()).includes("Couldn't load"));
  await page.getByRole("button", { name: "Save post" }).click();
  await page.waitForFunction(() => document.getElementById("admin-toast")?.textContent === "Saved.");
  check("saving while taxonomy is down preserves the existing category", saves.at(-1)?.category === "vedic-astrology-basics");
  taxonomyFails = false;
  await page.getByRole("button", { name: "Retry categories" }).click();
  await picker.locator('option[value="vedic-astrology-basics"]').waitFor({ state: "attached" });
  check("retry restores the saved selection", (await picker.inputValue()) === "vedic-astrology-basics");
}

if (process.env.QA_SCREENSHOT_PATH) await page.screenshot({ path: process.env.QA_SCREENSHOT_PATH });
await browser.close();
console.log(`\nADMIN POSTS E2E: ${pass} pass, ${fail} fail${fail ? `\n  ${failures.join("\n  ")}` : ""}`);
process.exit(fail === 0 ? 0 : 1);
