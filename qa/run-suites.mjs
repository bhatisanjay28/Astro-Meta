// Runs the page suites against the site under test, end to end.
//   bun qa/run-suites.mjs                 the four suites below, on a local backend and a local dev server
//   bun qa/run-suites.mjs s13 s16         only the named suites
//   QA_BASE=https://vyotish.com bun qa/run-suites.mjs
//                                          against the live site; nothing is started here
//
// Why a local backend: the pages call the API from the browser, and the deployed
// backend answers only the site's own origins (backend/src/app.ts, CORS). A page
// on http://127.0.0.1:4321 therefore gets no API answer unless the API is the
// backend's own local server (backend/scripts/dev-local.ts, its `dev` script),
// which allows loopback origins.
// The local server reads SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from the
// backend's .env file or from the file named by VYOTISH_BACKEND_DEV_VARS. The
// key is passed to that process only; it is never read, printed or written here.
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const suites = {
  s13: "qa/e2e-s13-calculators.mjs",
  s14: "qa/e2e-s14-calculators.mjs",
  s16: "qa/e2e-s16-datetime.mjs",
  "place-picker": "qa/e2e-place-picker.mjs",
};
const names = process.argv.slice(2);
const unknown = names.filter((name) => !Object.hasOwn(suites, name));
if (unknown.length) {
  console.error(`Unknown suite: ${unknown.join(", ")}. Known: ${Object.keys(suites).join(", ")}.`);
  process.exit(2);
}
const selected = names.length ? names : Object.keys(suites);
const suiteTimeout = Number(process.env.QA_SUITE_TIMEOUT_MS ?? 15 * 60_000);
const root = resolve(import.meta.dirname, "..");

const live = process.env.QA_BASE;
const base = live ?? "http://127.0.0.1:4321";
const backendPort = Number(process.env.QA_BACKEND_PORT ?? 8787);
const backend = `http://127.0.0.1:${backendPort}`;
const devVars = process.env.VYOTISH_BACKEND_DEV_VARS;
const backendEnv = resolve(root, "backend/.env");

const started = [];
const stop = (child) => {
  if (!child || child.exitCode !== null) return;
  // A dev server and the backend start helper processes; end the whole tree.
  if (process.platform === "win32") Bun.spawnSync(["taskkill", "/PID", String(child.pid), "/T", "/F"]);
  else child.kill();
};
const stopAll = () => {
  for (const child of started.reverse()) stop(child);
  started.length = 0;
};
process.on("SIGINT", () => {
  stopAll();
  process.exit(130);
});
process.on("exit", stopAll);

async function waitFor(address, isReady, label, milliseconds) {
  const end = Date.now() + milliseconds;
  let last = "no answer";
  while (Date.now() < end) {
    try {
      const response = await fetch(address, { signal: AbortSignal.timeout(5_000) });
      if (isReady(response)) return;
      last = `HTTP ${response.status}`;
    } catch (error) {
      last = String(error).split("\n")[0].slice(0, 80);
    }
    await Bun.sleep(1_000);
  }
  throw new Error(`${label} did not become ready in ${Math.round(milliseconds / 1000)} s (${last}).`);
}

if (!live) {
  if (!devVars && !existsSync(backendEnv)) {
    console.error("No backend settings found. Set VYOTISH_BACKEND_DEV_VARS to the file that holds SUPABASE_URL and");
    console.error("SUPABASE_SERVICE_ROLE_KEY (outside both repositories), or run against the live site: QA_BASE=https://vyotish.com");
    process.exit(2);
  }
  const busy = async (address) => {
    try {
      await fetch(address, { signal: AbortSignal.timeout(2_000) });
      return true;
    } catch {
      return false;
    }
  };
  if (await busy(`${backend}/health`)) {
    console.error(`Something already answers on ${backend}. Stop it, or choose another port with QA_BACKEND_PORT.`);
    process.exit(2);
  }
  if (await busy(base)) {
    console.error(`Something already answers on ${base}. Stop it before starting a second dev server.`);
    process.exit(2);
  }

  // Same command as the backend's `dev` script. It runs scripts/dev-local.ts,
  // which has no default export: Bun 1.4.4 starts a server of its own from a
  // default export that has a fetch function, and under --hot that second
  // server would own the port without the loopback allowance.
  started.push(Bun.spawn({
    cmd: [process.execPath, ...(devVars ? ["--env-file", devVars] : []), "--hot", "scripts/dev-local.ts"],
    cwd: resolve(root, "backend"),
    env: { ...process.env, PORT: String(backendPort) },
    stdout: "inherit",
    stderr: "inherit",
  }));
  await waitFor(`${backend}/health`, (response) => response.ok, "the local backend", 60_000);
  console.log(`local backend ready on ${backend}`);

  started.push(Bun.spawn({
    cmd: [process.execPath, "node_modules/astro/astro.js", "dev", "--host", "127.0.0.1", "--port", "4321"],
    cwd: resolve(root, "frontend"),
    env: { ...process.env, PUBLIC_API_BASE_URL: backend },
    stdout: "inherit",
    stderr: "inherit",
  }));
  await waitFor(`${base}/kundli/`, (response) => response.ok, "the dev server", 180_000);
  const page = await (await fetch(`${base}/kundli/`)).text();
  if (!page.includes(backend)) {
    throw new Error("The dev server's pages do not point at the local backend (PUBLIC_API_BASE_URL was not picked up).");
  }
  console.log(`dev server ready on ${base}, pages call ${backend}`);
}

const summary = [];
for (const name of selected) {
  const began = Date.now();
  process.stdout.write(`\n===== ${name}: ${suites[name]} =====\n`);
  const child = Bun.spawn({
    cmd: [process.execPath, suites[name]],
    cwd: root,
    env: { ...process.env, QA_BASE: base },
    stdout: "inherit",
    stderr: "inherit",
  });
  const timer = setTimeout(() => stop(child), suiteTimeout);
  const code = await child.exited;
  clearTimeout(timer);
  const seconds = Math.round((Date.now() - began) / 1000);
  summary.push({ name, code, seconds });
}

console.log(`\n===== summary (${live ? `live site ${base}` : "local backend and dev server"}) =====`);
for (const { name, code, seconds } of summary) console.log(`${code === 0 ? "PASS" : "FAIL"} ${name} — exit ${code}, ${seconds} s`);
stopAll();
process.exitCode = summary.some(({ code }) => code !== 0) ? 1 : 0;
