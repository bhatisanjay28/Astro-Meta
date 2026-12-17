// Shared by the page suites (S13, S14, S16, place-picker): the address of the
// site under test, the step that opens a page, and the report of API calls the
// browser refused.
//
// The address comes from QA_BASE and is the site's dev server on this machine
// by default. Pages under test call the backend from the browser, and the
// deployed backend answers only the site's own origins, so a page on this
// machine needs a backend that allows loopback origins:
//   bun qa/run-suites.mjs                              starts one, and the dev server, then runs the suites
//   QA_BASE=https://vyotish.com bun qa/run-suites.mjs  runs them against the live site, starting nothing

export const BASE = process.env.QA_BASE ?? "http://127.0.0.1:4321";

const HOW_TO_RUN = [
  "  How to run: bun qa/run-suites.mjs starts a local backend and the dev server, then runs the suites.",
  "             QA_BASE=https://vyotish.com bun qa/run-suites.mjs runs them against the live site.",
].join("\n");

// Opens a page and stops the suite at once, with the reason, when the page does
// not answer 200. Without this a suite starts from a 404 page or a refused
// connection and fails later on its first check, with a message that names
// neither the address nor the cause.
export async function gotoPage(page, path) {
  const address = BASE + path;
  let response = null;
  let reason = "";
  try {
    response = await page.goto(address, { waitUntil: "load" });
  } catch (error) {
    reason = String(error?.message ?? error).split("\n")[0].slice(0, 200);
  }
  const status = response ? response.status() : null;
  if (status === 200) return response;
  const lines = [`The suite stopped: ${address} ${status === null ? "could not be opened" : `answered ${status}`}.`];
  if (status === null) {
    lines.push(`  reason: ${reason}`);
    if (/ERR_CONNECTION_REFUSED/.test(reason)) {
      lines.push(`  Nothing is listening on ${new URL(BASE).origin}.`);
    }
  } else if (status === 404) {
    lines.push(
      "  A 404 here usually means the address has no trailing slash: the site is built with",
      '  trailingSlash "always", so the dev server answers 404 for /kundli and serves /kundli/.',
    );
  }
  lines.push(HOW_TO_RUN);
  throw new Error(lines.join("\n"));
}

// Prints, as it happens, every API call the browser did not complete, with the
// browser's own message and what to do about it. Returns the list for a suite
// that wants to count.
export function watchRefusedApiCalls(page) {
  const refused = [];
  // the browser explains a blocked call on the console, naming the address
  const browserMessages = new Map();
  page.on("console", (message) => {
    const blocked = message.text().match(/Access to fetch at '([^']+)'/);
    if (blocked) browserMessages.set(blocked[1], message.text());
  });
  page.on("requestfailed", (request) => {
    const failure = request.failure()?.errorText ?? "";
    if (failure.includes("ABORTED")) return; // a navigation cut the request short: not a refusal
    if (!new URL(request.url()).pathname.startsWith("/api/")) return;
    const browserMessage = browserMessages.get(request.url()) ?? "(no browser message recorded)";
    refused.push({ method: request.method(), url: request.url(), failure, browserMessage });
    console.log(`REFUSED  ${request.method()} ${request.url()} — ${failure}`);
    if (refused.length === 1) {
      console.log(`  the browser's message: ${browserMessage}`);
      console.log(
        [
          `  A page on ${new URL(BASE).origin} may call the backend only if the backend allows that origin.`,
          "  The deployed backend answers the site's own origins only. To run against a backend that allows",
          "  pages on this machine: bun qa/run-suites.mjs",
        ].join("\n"),
      );
    }
  });
  return refused;
}
