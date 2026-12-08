/**
 * Minimal static preview for frontend/dist — local-E2E fallback for when the
 * wrangler pages-dev preview hangs on this workstation (S23/AUD-batch2:
 * wrangler-dev-under-Bun serves "Ready" but never answers requests).
 * Serves only what the prerendered suites need: directory index.html,
 * trailing-slash redirects (Pages trailingSlash:force parity), and static
 * assets. Server-rendered routes are NOT served here — those suites run
 * against the live site after push, as in S22/S24.
 * Run: bun qa/dev-static-server.ts   (ROOT/PORT env override, default
 * ../frontend/dist on 127.0.0.1:4321)
 */
import { join, normalize, resolve, sep } from "node:path";

const ROOT = resolve(process.env.ROOT ?? join(import.meta.dir, "..", "frontend", "dist"));
const ROOT_PREFIX = ROOT.endsWith(sep) ? ROOT : ROOT + sep;
const PORT = Number(process.env.PORT ?? 4321);
const HOST = process.env.HOST ?? "127.0.0.1";

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".map": "application/json",
};

const resolveUrlPath = (raw: string): string => {
  let pathname = raw;
  try {
    pathname = decodeURIComponent(raw);
  } catch {
    throw new Error("bad-encoding");
  }
  pathname = normalize(pathname).replace(/\\/g, "/");
  if (pathname.includes("..")) throw new Error("bad-path");
  return pathname;
};

Bun.serve({
  hostname: HOST,
  port: PORT,
  async fetch(req) {
    let pathname: string;
    try {
      pathname = resolveUrlPath(new URL(req.url).pathname);
    } catch (err) {
      return new Response(String(err), { status: 400 });
    }

    const rel = pathname.replace(/^\/+/, "").replace(/\/+$/, "");
    const direct = rel ? join(ROOT, ...rel.split("/")) : join(ROOT, "index.html");

    // Bare URL that resolves to a directory → redirect to the trailing slash
    // (Pages trailingSlash:force parity).
    if (!pathname.endsWith("/") && pathname !== "/") {
      const dirIndex = Bun.file(join(direct, "index.html"));
      if (await dirIndex.exists()) {
        return new Response(null, { status: 308, headers: { Location: `/${rel}/` } });
      }
    }

    const candidates = [direct, join(direct, "index.html")];
    for (const candidate of candidates) {
      const resolved = resolve(candidate);
      if (resolved !== ROOT && !resolved.startsWith(ROOT_PREFIX)) continue;
      const file = Bun.file(resolved);
      if (await file.exists()) {
        const ext = candidate.slice(candidate.lastIndexOf("."));
        return new Response(file, {
          headers: {
            "Content-Type": MIME[ext] ?? "application/octet-stream",
            "X-Static-Preview": "1",
          },
        });
      }
    }

    const notFound = Bun.file(join(ROOT, "404.html"));
    return new Response((await notFound.exists()) ? notFound : "Not found", {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  },
});

console.log(`static preview: ${ROOT} on http://${HOST}:${PORT} (sep=${sep})`);
