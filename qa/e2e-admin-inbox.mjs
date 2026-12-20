// S29 — Admin inbox revamp: unified list, counters, bulk ops, drawer
// (details/notes/activity), optimistic-lock conflict, export.
// The admin API is mocked at the network layer. No admin credentials needed.
// Runs against any deployment: QA_BASE=http://127.0.0.1:4321 (default) or
// https://vyotish.com after the Pages deploy.
//
// Run: bun qa/e2e-admin-inbox.mjs   (CHROME_PATH=... for the system Chrome)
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
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ---- workflow fixture (mirrors the seeded inbox.workflow default) ---------
const WF = {
  statuses: ["new", "in_progress", "waiting_on_client", "resolved", "closed"],
  transitions: {
    new: ["in_progress", "closed"],
    in_progress: ["waiting_on_client", "resolved", "closed"],
    waiting_on_client: ["in_progress", "resolved", "closed"],
    resolved: ["closed", "new"],
    closed: ["new"],
  },
};

// ---- rows (the mock mutates these live, like the real DB would) ----------
const rows = [
  {
    kind: "consultation",
    id: "c1aaaaaa-1111-1111-1111-111111111111",
    name: "Ananya Rao",
    phone: "+919876543210",
    email: "ananya@example.com",
    subject: "Career reading",
    priority: "high",
    status: "new",
    assignee_id: null,
    read_at: null,
    is_test: false,
    archived_at: null,
    created_at: "2026-12-02T09:00:00Z",
    updated_at: "2026-12-02T09:00:00Z",
    topic: "Career & marriage reading",
    preferred_date: "2026-12-10",
    preferred_time: "18:00",
    birth_details: "1995-04-12, Jaipur, 14:32",
    birth_details_consent: true,
    vastu_details: {property_type:"industrial",property_subtype:"warehouse",lang:"hi",city:"Delhi",purpose:"existing",consultation_mode:"phone"},
    vastu_plan_uploads: [{id:"fixture-plan",state:"quarantine",mime:"image/png"}],
  },
  {
    kind: "puja",
    id: "p2bbbbbb-2222-2222-2222-222222222222",
    name: "Rohit Sharma",
    phone: "+919812345678",
    email: null,
    subject: "Navagraha Shanti",
    priority: "normal",
    status: "in_progress",
    assignee_id: "qa-user",
    read_at: "2026-12-02T10:00:00Z",
    is_test: false,
    archived_at: null,
    created_at: "2026-12-01T08:00:00Z",
    updated_at: "2026-12-02T10:00:00Z",
    puja_name: "Navagraha Shanti Puja",
    gotra: "Kashyap",
    date: "2026-12-15",
    location: "Online",
    language: "Hindi",
  },
  {
    kind: "message",
    id: "m3cccccc-3333-3333-3333-333333333333",
    name: "Fatima Khan",
    phone: null,
    email: "fatima@example.com",
    subject: "Gemstone question",
    priority: "urgent",
    status: "waiting_on_client",
    assignee_id: "staff-1",
    read_at: "2026-12-01T12:00:00Z",
    is_test: false,
    archived_at: null,
    created_at: "2026-11-30T07:00:00Z",
    updated_at: "2026-12-01T12:00:00Z",
    message: "Which gemstone suits my Moon in Pisces?",
  },
];
const row = (id) => rows.find((x) => x.id === id);
const consultation = rows[0];
const puja = rows[1];
const message = rows[2];

// ---- notes / attachments --------------------------------------------------
let notes = [
  {
    id: "n1",
    body: "Client asked for an evening slot.",
    created_at: "2026-12-02T09:30:00Z",
    updated_at: "2026-12-02T09:30:00Z",
    author_id: "qa-user",
    author: { display_name: "QA Admin" },
  },
  {
    id: "n2",
    body: "Puja date confirmed with the pandit.",
    created_at: "2026-12-02T10:05:00Z",
    updated_at: "2026-12-02T10:05:00Z",
    author_id: "staff-1",
    author: { display_name: "Meera Staff" },
  },
];
const ATTACH = {
  id: "att-1",
  file_name: "photo.jpg",
  mime: "image/jpeg",
  size_bytes: 204800,
  created_at: "2026-12-02T09:00:00Z",
};

// ---- flags + captures -------------------------------------------------------
let listFail = false;
let slowList = false;
let bulkHalfFail = true;
const listCalls = [];
const countersCalls = [];
const patchCalls = [];
const bulkCalls = [];
const notePosts = [];
const notePatches = [];
const noteDeletes = [];
const detailGets = [];
const activityGets = [];
const exportReqs = [];

const STAFF = [
  { user_id: "qa-user", display_name: "QA Admin", email: "qa@vyotish.com", role: "super_admin" },
  { user_id: "staff-1", display_name: "Meera Staff", email: "meera@vyotish.com", role: "booking_manager" },
];
const staffRef = (id) => STAFF.find((s) => s.user_id === id) ?? null;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("[pageerror]", String(e).slice(0, 300)));
page.on("console", (m) => {
  if (m.type() === "error") console.log("[console:error]", m.text().slice(0, 200));
});

await page.route(/\/api\/v1\/admin\/me$/, (r) =>
  r.fulfill({
    json: {
      data: {
        user_id: "qa-user",
        email: "qa@vyotish.com",
        role: "super_admin",
        display_name: "QA Admin",
        capabilities: ["stats.read", "inbox.read", "inbox.write", "inbox.read_pii", "inbox.export", "inbox.reopen"],
      },
    },
  }),
);
await page.route(/\/api\/v1\/admin\/notifications/, (r) => {
  if (r.request().method() === "POST") {
    return r.fulfill({ json: { data: { marked: 2 } } });
  }
  return r.fulfill({
    json: { data: { notifications: [{ id: "nt-1" }, { id: "nt-2" }], unread: 2 } },
  });
});
await page.route(/\/api\/v1\/admin\/inbox\/counters/, (r) => {
  countersCalls.push(r.request().url());
  return r.fulfill({
    json: {
      data: { all: 7, new: 3, in_progress: 2, waiting_on_client: 1, resolved: 1, closed: 0, unassigned: 4, mine: 1 },
      meta: { workflow: WF },
    },
  });
});
await page.route(/\/api\/v1\/admin\/inbox\/activity/, (r) => {
  activityGets.push(r.request().url());
  return r.fulfill({
    json: {
      data: {
        events: [
          { id: "e1", action: "status_changed", details: { from: "new", to: "in_progress" }, created_at: "2026-12-02T09:30:00Z", actor_name: "Priya Admin" },
          { id: "e2", action: "assigned", details: { assignee: "Meera Staff" }, created_at: "2026-12-02T10:00:00Z", actor_name: "Priya Admin" },
          { id: "e3", action: "note_added", details: {}, created_at: "2026-12-02T10:05:00Z", actor_name: "Meera Staff" },
          { id: "e4", action: "viewed", details: {}, created_at: "2026-12-02T10:06:00Z", actor_name: "QA Admin" },
        ],
      },
    },
  });
});
await page.route(/\/api\/v1\/admin\/inbox\/bulk$/, (r) => {
  const body = r.request().postDataJSON() ?? {};
  bulkCalls.push(body);
  const ids = body.ids ?? [];
  const failed = bulkHalfFail ? [{ id: ids.at(-1)?.id ?? "", error: "This request is assigned to another team member." }] : [];
  return r.fulfill({ json: { data: { succeeded: ids.length - failed.length, failed } } });
});
// list — registered before the detail routes; unique by the "?" after "inbox"
await page.route(/\/api\/v1\/admin\/inbox\?/, async (r) => {
  const q = new URL(r.request().url()).searchParams;
  listCalls.push(r.request().url());
  if (listFail) {
    return r.fulfill({ status: 500, json: { error: { code: "upstream", message: "database unreachable" } } });
  }
  if (slowList) await sleep(400);
  let src = rows;
  const status = q.get("status");
  if (status) src = src.filter((x) => x.status === status);
  const type = q.get("type");
  if (type) src = src.filter((x) => x.kind === type);
  const assignee = q.get("assignee");
  if (assignee === "unassigned") src = src.filter((x) => !x.assignee_id);
  if (assignee === "me") src = src.filter((x) => x.assignee_id === "qa-user");
  const term = (q.get("q") ?? "").toLowerCase();
  if (term) {
    src = src.filter((x) =>
      [x.name, x.subject, x.email, x.phone].some((v) => v && v.toLowerCase().includes(term)),
    );
  }
  return r.fulfill({
    json: {
      data: { requests: src.map((x) => ({ ...x, unread: !x.read_at })) },
      meta: { page: Number(q.get("page") ?? 1), per_page: 25, total: src.length, workflow: WF },
    },
  });
});
// detail + PATCH — /admin/requests/:id (GET detail appends ?type=)
await page.route(/\/api\/v1\/admin\/requests\/[^/?]+(\?.*)?$/, async (r) => {
  const req = r.request();
  const id = new URL(req.url()).pathname.split("/").pop();
  const rowX = rows.find((x) => x.id === id);
  if (req.method() === "GET") {
    detailGets.push(req.url());
    if (!rowX) return r.fulfill({ status: 404, json: { error: { message: "Not found" } } });
    rowX.read_at = rowX.read_at ?? new Date().toISOString(); // first read marks read
    return r.fulfill({
      json: {
        data: {
          type: rowX.kind,
          request: { ...rowX },
          notes: rowX.kind === "consultation" ? notes : [],
          attachments: rowX.kind === "consultation" ? [ATTACH] : [],
          assignee: staffRef(rowX.assignee_id),
          workflow: { statuses: WF.statuses, transitions: WF.transitions[rowX.status] ?? [], can_reopen: true },
        },
      },
    });
  }
  if (req.method() === "PATCH") {
    const body = req.postDataJSON() ?? {};
    patchCalls.push({ path: req.url(), body });
    if (!rowX) return r.fulfill({ status: 404, json: { error: { message: "Not found" } } });
    if (String(body.updated_at ?? "") !== rowX.updated_at) {
      return r.fulfill({
        status: 409,
        json: {
          error: {
            code: "conflict",
            message: "This request changed since you opened it — refresh and retry.",
            current_updated_at: rowX.updated_at,
          },
        },
      });
    }
    if (body.status !== undefined) rowX.status = body.status;
    if (body.priority !== undefined) rowX.priority = body.priority;
    if ("assignee_id" in body) rowX.assignee_id = body.assignee_id;
    if (body.closed_reason !== undefined) rowX.closed_reason = body.closed_reason;
    rowX.updated_at = new Date().toISOString();
    return r.fulfill({ json: { data: rowX.kind === "message" ? { message: { ...rowX } } : { request: { ...rowX } } } });
  }
  return r.fulfill({ status: 405, json: { error: { message: "Method not allowed" } } });
});
await page.route(/\/api\/v1\/admin\/requests\/[^/?]+\/notes$/, (r) => {
  const body = r.request().postDataJSON() ?? {};
  notePosts.push(body);
  const note = {
    id: `n${Date.now()}`,
    body: body.body ?? "",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    author_id: "qa-user",
    author: { display_name: "QA Admin" },
  };
  notes.push(note);
  return r.fulfill({ status: 201, json: { data: note } });
});
await page.route(/\/api\/v1\/admin\/requests\/assignees/, (r) =>
  r.fulfill({ json: { data: STAFF } }),
);
await page.route(/\/api\/v1\/admin\/requests\/export\.csv/, (r) => {
  exportReqs.push({ url: r.request().url(), auth: r.request().headers()["authorization"] ?? "" });
  return r.fulfill({
    status: 200,
    contentType: "text/csv",
    body: "kind,id,name\nconsultation,c1aaaaaa,Ananya Rao\n",
  });
});
await page.route(/\/api\/v1\/admin\/notes\/[^/?]+$/, async (r) => {
  const req = r.request();
  const id = new URL(req.url()).pathname.split("/").pop();
  if (req.method() === "PATCH") {
    const body = req.postDataJSON() ?? {};
    notePatches.push({ id, body });
    const note = notes.find((n) => n.id === id);
    if (!note) return r.fulfill({ status: 404, json: { error: { message: "Not found" } } });
    note.body = body.body ?? note.body;
    note.updated_at = new Date().toISOString();
    return r.fulfill({ json: { data: note } });
  }
  if (req.method() === "DELETE") {
    noteDeletes.push(id);
    notes = notes.filter((n) => n.id !== id);
    return r.fulfill({ json: { data: { id, deleted: true } } });
  }
  return r.fulfill({ status: 405, json: { error: { message: "Method not allowed" } } });
});
await page.route(/\/api\/v1\/admin\/attachments\/[^/?]+\/url/, (r) =>
  r.fulfill({
    json: { data: { id: "att-1", url: "https://example.com/signed-photo.jpg", expires_in: 3600, file_name: "photo.jpg", mime: "image/jpeg" } },
  }),
);
await page.route(/\/api\/v1\/admin\/messages\/[^/?]+$/, async (r) => {
  const req = r.request();
  const id = new URL(req.url()).pathname.split("/").pop();
  const rowX = rows.find((x) => x.id === id);
  if (req.method() === "GET") {
    if (!rowX) return r.fulfill({ status: 404, json: { error: { message: "Not found" } } });
    rowX.read_at = rowX.read_at ?? new Date().toISOString();
    return r.fulfill({
      json: {
        data: {
          type: "message",
          request: { ...rowX },
          notes: [],
          attachments: [],
          assignee: staffRef(rowX.assignee_id),
          workflow: { statuses: WF.statuses, transitions: WF.transitions[rowX.status] ?? [], can_reopen: true },
        },
      },
    });
  }
  if (req.method() === "PATCH") {
    const body = req.postDataJSON() ?? {};
    patchCalls.push({ path: req.url(), body });
    if (!rowX) return r.fulfill({ status: 404, json: { error: { message: "Not found" } } });
    if (String(body.updated_at ?? "") !== rowX.updated_at) {
      return r.fulfill({
        status: 409,
        json: { error: { code: "conflict", message: "This request changed since you opened it — refresh and retry.", current_updated_at: rowX.updated_at } },
      });
    }
    if (body.status !== undefined) rowX.status = body.status;
    if (body.priority !== undefined) rowX.priority = body.priority;
    if ("assignee_id" in body) rowX.assignee_id = body.assignee_id;
    rowX.updated_at = new Date().toISOString();
    return r.fulfill({ json: { data: { message: { ...rowX } } } });
  }
  return r.fulfill({ status: 405, json: { error: { message: "Method not allowed" } } });
});

await page.addInitScript(() => {
  sessionStorage.setItem("vyotish.admin.token", "qa-token");
  sessionStorage.setItem("vyotish.admin.refresh", "qa-refresh");
  sessionStorage.setItem("vyotish.admin.email", "qa@vyotish.com");
});

const toastText = () => page.locator("#admin-toast").textContent();

console.log("1. render: rows, unread dot, counters tabs, badge");
{
  await page.goto(`${BASE}/admin/inbox/`, { waitUntil: "load", timeout: 60000 });
  await page.waitForSelector("#rows tr[data-id]", { timeout: 15000 });
  check("h1 Inbox", (await page.locator("h1").first().textContent()) === "Inbox");
  check("3 fixture rows render", (await page.locator("#rows tr[data-id]").count()) === 3);
  check("consultation row present", (await page.locator(`#rows tr[data-id='${consultation.id}']`).count()) === 1);
  check("unread row carries .unread + bold dot marker", (await page.locator(`#rows tr[data-id='${consultation.id}'].unread .dot`).count()) === 1);
  check("read row has no .unread", (await page.locator(`#rows tr[data-id='${puja.id}'].unread`).count()) === 0);
  check("kind tag labels the consultation", ((await page.locator(`#rows tr[data-id='${consultation.id}'] .kind-tag`).textContent()) ?? "") === "Consultation");
  check("priority chip shows urgent on the message row", (await page.locator(`#rows tr[data-id='${message.id}'] .prio.p-urgent`).count()) === 1);
  check("sidebar badge shows 2 unread", ((await page.locator("#inbox-badge").textContent()) ?? "") === "2" && !(await page.locator("#inbox-badge").isHidden()));
  try {
    await page.waitForFunction(() => document.querySelectorAll("#ctabs button[data-tab]").length >= 8, { timeout: 15000 });
  } catch {
    console.log("DEBUG ctabs html:", await page.evaluate(() => document.querySelector("#ctabs")?.outerHTML?.slice(0, 400)));
    console.log("DEBUG counters calls:", countersCalls.length);
    throw new Error("counter tabs never built (>= 8 buttons)");
  }
  const tabCount = (tab) => page.locator(`#ctabs [data-ct='${tab}']`).textContent();
  check("counter tab All = 7", (await tabCount("all")) === "7");
  check("counter tab New = 3", (await tabCount("new")) === "3");
  check("counter tab Unassigned = 4", (await tabCount("unassigned")) === "4");
  check("counter tab Mine = 1", (await tabCount("mine")) === "1");
  check("All tab active initially", await page.locator("#ctabs button[data-tab='all'].on").count() === 1);
}

console.log("2. counters tab doubles as filter + removable chips");
{
  await page.locator("#ctabs button[data-tab='new']").click();
  await page.waitForFunction(() => {
    const q = new URLSearchParams(location.search);
    return q.get("status") === "new";
  });
  await page.waitForTimeout(400);
  const qs = new URL(listCalls.at(-1) ?? "").searchParams;
  check("list request carries status=new", qs.get("status") === "new");
  check("only the new consultation row renders", (await page.locator("#rows tr[data-id]").count()) === 1);
  check("New tab is active", await page.locator("#ctabs button[data-tab='new'].on").count() === 1);
  await page.waitForSelector("#chips:not([hidden]) .chipx", { timeout: 5000 });
  check("chip reads Status: New", ((await page.locator("#chips .chipx").first().textContent()) ?? "").includes("Status: New"));
  await page.locator("#chips .chipx button").first().click();
  await page.waitForFunction(() => !new URLSearchParams(location.search).has("status"));
  await page.waitForTimeout(400);
  const qs2 = new URL(listCalls.at(-1) ?? "").searchParams;
  check("chip removal clears the status filter", qs2.get("status") === null);
  check("chips hidden again", await page.locator("#chips").isHidden());
}

console.log("3. drawer: open, read flip, details fields, transitions");
{
  await page.locator(`#rows tr[data-id='${consultation.id}']`).click();
  await page.waitForSelector("#drawer:not([hidden])", { timeout: 5000 });
  check("drawer title names the kind + short id", ((await page.locator("#d-title").textContent()) ?? "").includes("Consultation #c1aaaaaa"));
  check("close button gets focus", await page.evaluate(() => document.activeElement?.id === "d-close"));
  await page.waitForSelector("#pane-details .fields", { timeout: 5000 });
  const vastuDetail=(await page.locator("#pane-details").textContent())??"";
  check("Vastu subtype and preferred language appear in detail",vastuDetail.includes("warehouse")&&vastuDetail.includes("Preferred language")&&vastuDetail.includes("hi"));
  check("private plan quarantine state and protected Vastu case link appear",vastuDetail.includes("quarantine (image/png)")&&(await page.locator('#pane-details a[href*="/admin/vastu/?request="]').count())===1);
  check("topic field untruncated", ((await page.locator("#pane-details").textContent()) ?? "").includes("Career & marriage reading"));
  check("birth details present", ((await page.locator("#pane-details").textContent()) ?? "").includes("1995-04-12, Jaipur, 14:32"));
  check("phone chip has a copy affordance", (await page.locator("#pane-details [data-copy]").count()) >= 1);
  check("WhatsApp link prefixes 91 for a 10-digit number", ((await page.locator("#pane-details a[href^='https://wa.me/']").first().getAttribute("href")) ?? "") === "https://wa.me/919876543210");
  check("attachment row renders photo.jpg", ((await page.locator("#pane-details .attach-row").first().textContent()) ?? "").includes("photo.jpg"));
  check("row flips to read after opening", await page.evaluate((id) => !document.querySelector(`tr[data-id='${id}']`)?.classList.contains("unread"), consultation.id));
  const assigneeOptions = await page.locator("#d-assignee option").allTextContents();
  check("assignee select lists Unassigned + both staff", assigneeOptions.join("|") === "Unassigned|QA Admin|Meera Staff");
  const statusOptions = await page.locator("#d-status option").allTextContents();
  check("status select = current + allowed transitions only", statusOptions.join("|") === "New (current)|In Progress|Closed");
}

console.log("4. notes: add, edit own, delete own, staff note locked");
{
  await page.locator("#dt-notes").click();
  await page.waitForSelector("#d-notes-list .note", { timeout: 5000 });
  check("2 seeded notes render", (await page.locator("#d-notes-list .note").count()) === 2);
  check("own note offers Edit + Delete", (await page.locator("#d-notes-list [data-note-edit='n1']").count()) === 1 && (await page.locator("#d-notes-list [data-note-del='n1']").count()) === 1);
  check("another author's note has no actions", (await page.locator("#d-notes-list .note[data-note='n2'] .note-actions").count()) === 0);

  await page.locator("#note-body").fill("Called the client — shared the muhurat options for Saturday.");
  await page.locator("#note-form button[type='submit']").click();
  await page.waitForFunction(() => document.getElementById("admin-toast")?.textContent === "Note added.");
  await page.waitForTimeout(500);
  check("POST note carried type + body", notePosts.at(-1)?.type === "consultation" && (notePosts.at(-1)?.body ?? "").startsWith("Called the client"));
  check("note count bumps to 3", ((await page.locator("#d-note-count").textContent()) ?? "") === "3");

  await page.locator("[data-note-edit='n1']").click();
  await page.waitForSelector("#d-notes-list .note-edit .note-ta", { timeout: 5000 });
  await page.locator("#d-notes-list .note-edit .note-ta").fill("Client picked the 6 pm slot.");
  await page.locator("[data-note-save]").click();
  await page.waitForFunction(() => document.getElementById("admin-toast")?.textContent === "Note updated.");
  await page.waitForTimeout(500);
  check("PATCH note carried the new body", notePatches.at(-1)?.body?.body === "Client picked the 6 pm slot.");
  check("edited marker shows", ((await page.locator("#d-notes-list .note[data-note='n1'] .note-head").textContent()) ?? "").includes("edited"));

  await page.locator("[data-note-del='n1']").click();
  await page.waitForSelector("#confirm-dlg[open]", { timeout: 5000 });
  await page.locator("#confirm-dlg .dlg-ok").click();
  await page.waitForFunction(() => document.getElementById("admin-toast")?.textContent === "Note deleted.");
  await page.waitForTimeout(500);
  check("DELETE targeted n1", noteDeletes.at(-1) === "n1");
  check("note count back to 2", ((await page.locator("#d-note-count").textContent()) ?? "") === "2");
}

console.log("5. activity timeline");
{
  await page.locator("#dt-activity").click();
  await page.waitForSelector("#d-activity.timeline li .tl-verb", { timeout: 5000 });
  check("4 events render", (await page.locator("#d-activity li").count()) === 4);
  const first = (await page.locator("#d-activity li").first().textContent()) ?? "";
  check("first event verb + from→to", first.includes("changed status") && first.includes("New → In Progress"));
  check("actor named", first.includes("Priya Admin"));
  check("activity fetched once", activityGets.length === 1);
  await page.locator("#dt-details").click();
}

console.log("6. drawer status → resolved with a resolution note");
{
  // the consultation is still `new` (section 3 only read the option list) —
  // resolved is only reachable via in_progress per the default workflow
  await page.locator("#d-status").selectOption("in_progress");
  await page.waitForFunction(() => document.getElementById("admin-toast")?.textContent === "Updated.", { timeout: 5000 });
  await page.waitForFunction(() => document.querySelector("#d-status")?.value === "in_progress", { timeout: 5000 });
  await page.waitForTimeout(500);
  await page.locator("#d-status").selectOption("resolved");
  await page.waitForSelector("#d-close-note:not([hidden])", { timeout: 5000 });
  check("resolution note box reveals for resolved", !(await page.locator("#d-close-note").isHidden()));
  await page.locator("#d-note-text").fill("Reading completed over call.");
  const before = patchCalls.length;
  await page.locator("#d-note-apply").click();
  await page.waitForFunction(() => document.getElementById("admin-toast")?.textContent === "Updated.");
  await page.waitForTimeout(700);
  check("PATCH carried status + closed_reason", patchCalls.length - before === 1 &&
    patchCalls.at(-1)?.body?.status === "resolved" &&
    patchCalls.at(-1)?.body?.closed_reason === "Reading completed over call.");
  check("drawer status pill reads Resolved", (await page.locator("#d-badges .pill.st-resolved").count()) === 1);
}

console.log("7. optimistic-lock conflict → warning + refresh");
{
  // the drawer has re-opened after the patch (reloadAll); wait for it to settle
  await page.waitForFunction(() => document.querySelector("#d-status")?.value === "resolved", { timeout: 5000 });
  // a teammate saves the row elsewhere while our drawer is open: the mock
  // fixture (Node side) bumps updated_at behind the drawer's token
  consultation.updated_at = "2027-06-01T00:00:00Z";
  await page.locator("#d-status").selectOption("closed");
  await page.waitForSelector("#d-close-note:not([hidden])", { timeout: 5000 });
  await page.locator("#d-note-apply").click();
  await page.waitForFunction(() => (document.getElementById("admin-toast")?.textContent ?? "").includes("changed since you opened it"), { timeout: 5000 });
  check("conflict toast fired", ((await toastText()) ?? "").includes("changed since you opened it"));
  await page.waitForFunction(() => document.querySelector("#d-status")?.value === "resolved", { timeout: 8000 });
  check("drawer refreshed back to the server state (resolved)", true);
  const lastPatch = patchCalls.at(-1)?.body ?? {};
  check("the losing PATCH sent the drawer's stale token", String(lastPatch.updated_at ?? "").startsWith("2026-"));
  check("the row's server-side token is the newer one", consultation.updated_at.startsWith("2027-"));
}

console.log("8. Escape closes; row quick actions patch");
{
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  check("drawer hidden after Escape", await page.locator("#drawer").isHidden());
  check("focus returns to the row", await page.evaluate((id) => document.activeElement?.getAttribute("data-id") === id, consultation.id));

  const before = patchCalls.length;
  await page.locator(`#rows tr[data-id='${message.id}'] select.qa-status`).selectOption("in_progress");
  await page.waitForFunction(() => document.getElementById("admin-toast")?.textContent === "Updated.", { timeout: 5000 });
  await page.waitForTimeout(700);
  check("quick status PATCHed the message row", patchCalls.length - before === 1 && (patchCalls.at(-1)?.path ?? "").includes("/messages/"));
  const body = patchCalls.at(-1)?.body ?? {};
  check("message PATCH carries status, token, and NO type", body.status === "in_progress" && body.type === undefined && typeof body.updated_at === "string");

  check("puja row (already mine) has no Assign-to-me", (await page.locator(`#rows tr[data-id='${puja.id}'] .qa-assign`).count()) === 0);
  const aBefore = patchCalls.length;
  await page.locator(`#rows tr[data-id='${consultation.id}'] button.qa-assign`).click();
  await page.waitForFunction(() => document.getElementById("admin-toast")?.textContent === "Updated.", { timeout: 5000 });
  await page.waitForTimeout(700);
  check("assign-to-me PATCHed assignee_id=qa-user", patchCalls.length - aBefore === 1 && patchCalls.at(-1)?.body?.assignee_id === "qa-user");
}

console.log("9. bulk 3 rows → 2 ok / 1 fail summary");
{
  for (const id of [consultation.id, puja.id, message.id]) {
    await page.locator(`#rows tr[data-id='${id}'] .row-chk`).check();
  }
  await page.waitForSelector("#bulkbar:not([hidden])", { timeout: 5000 });
  check("bulkbar shows 3 selected", ((await page.locator("#bulk-count").textContent()) ?? "") === "3");
  await page.locator("#b-status").selectOption("closed");
  await page.locator("#b-status-go").click();
  await page.waitForFunction(() => (document.getElementById("admin-toast")?.textContent ?? "").includes("1 failed"), { timeout: 5000 });
  const sent = bulkCalls.at(-1) ?? {};
  check("bulk POST carried op=status, value=closed, 3 ids", sent.op === "status" && sent.value === "closed" && sent.ids?.length === 3);
  check("summary toast counts 2 updated / 1 failed", ((await toastText()) ?? "").includes("2 updated"));
  await page.waitForTimeout(600);
  check("selection cleared after bulk", (await page.locator(".row-chk:checked").count()) === 0);
  check("bulkbar hidden again", await page.locator("#bulkbar").isHidden());
}

console.log("10. CSV export (capability-gated, token-authed)");
{
  await page.locator("#export").click();
  for (let i = 0; i < 30 && exportReqs.length === 0; i++) await sleep(100);
  check("export request fired", exportReqs.length === 1);
  check("export defaults type=consultation", (exportReqs[0]?.url ?? "").includes("type=consultation"));
  check("export sent the bearer token", exportReqs[0]?.auth === "Bearer qa-token");
}

console.log("11. search: skeleton → results, empty state, error + Retry");
{
  slowList = true;
  await page.locator("#f-q").fill("Career");
  await page.waitForFunction(() => document.querySelector("#rows")?.getAttribute("aria-busy") === "true", { timeout: 5000 });
  check("skeleton rows render while loading", (await page.locator("#rows .skel").count()) > 0);
  await page.waitForFunction(() => document.querySelector("#rows")?.getAttribute("aria-busy") === null, { timeout: 8000 });
  check("search filters to the matching row", (await page.locator("#rows tr[data-id]").count()) === 1);

  slowList = false;
  await page.locator("#f-q").fill("zzzznothing");
  await page.waitForTimeout(900);
  check("honest empty state for no matches", ((await page.locator("#rows .empty").textContent()) ?? "").includes("No requests match this search"));

  listFail = true;
  await page.locator("#filters button[type='submit']").click();
  await page.waitForSelector("#rows [data-act='retry']", { timeout: 5000 });
  check("error row names the failure", ((await page.locator("#rows .empty").textContent()) ?? "").includes("database unreachable"));
  listFail = false;
  await page.locator("#f-q").fill("");
  await page.waitForSelector("#rows tr[data-id]", { timeout: 8000 });
  check("clearing the query restores the list", (await page.locator("#rows tr[data-id]").count()) >= 1);

  // Retry with a query that matches — error path recovers into real rows
  listFail = true;
  await page.locator("#f-q").fill("Career");
  await page.waitForSelector("#rows [data-act='retry']", { timeout: 8000 });
  listFail = false;
  await page.locator("#rows [data-act='retry']").click();
  await page.waitForSelector("#rows tr[data-id]", { timeout: 8000 });
  check("Retry restores the list", (await page.locator("#rows tr[data-id]").count()) >= 1);
}

if (process.env.QA_SCREENSHOT_PATH) await page.screenshot({ path: process.env.QA_SCREENSHOT_PATH });
await browser.close();
console.log(`\nADMIN INBOX E2E: ${pass} pass, ${fail} fail${fail ? `\n  ${failures.join("\n  ")}` : ""}`);
process.exit(fail === 0 ? 0 : 1);
