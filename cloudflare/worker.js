// Cloudflare Worker that serves Neelu Kanwaria's site.
// Files come from the "site" branch of the GitHub repo (the built dist/ folder),
// are cached at Cloudflare's edge, and get the right content types + security headers.
// Unknown paths (e.g. /art/123, her studio path) return index.html so the app can route them.

const ORIGIN = "https://raw.githubusercontent.com/tusharkanwaria/neelu-s-art-studio/site";

const TYPES = {
  html: "text/html; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  css: "text/css; charset=utf-8",
  svg: "image/svg+xml",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  ico: "image/x-icon",
  txt: "text/plain; charset=utf-8",
  json: "application/json",
  xml: "application/xml; charset=utf-8",
  pdf: "application/pdf",
  woff2: "font/woff2",
};

const SECURITY = {
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https://*.supabase.co https://*.cdninstagram.com https://*.fbcdn.net; connect-src 'self' https://*.supabase.co; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(self), microphone=(), geolocation=(), payment=(), usb=()",
  "Cross-Origin-Opener-Policy": "same-origin",
};

// Files that must never be served even if someone asks for them.
const HIDDEN = new Set(["/_headers", "/_redirects"]);

const fetchFile = (path, ttl) =>
  fetch(ORIGIN + path, { cf: { cacheEverything: true, cacheTtl: ttl } });

export default {
  async fetch(request) {
    const url = new URL(request.url);

    // One address only: send www and workers.dev visitors to kanwaria.in once it is live.
    if (url.hostname === "www.kanwaria.in") {
      url.hostname = "kanwaria.in";
      return Response.redirect(url.toString(), 301);
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
    }

    let path;
    try {
      path = decodeURIComponent(url.pathname);
    } catch {
      path = "/index.html"; // malformed %-escape: just show the site
    }
    if (path.includes("..") || HIDDEN.has(path)) path = "/index.html";
    if (path === "/") path = "/index.html";

    const isAsset = path.startsWith("/assets/");
    const ext = (path.split("/").pop().split(".")[1] || "").toLowerCase();

    let res = ext ? await fetchFile(path, isAsset ? 31536000 : 300) : null;
    let served = path;
    if (!res || res.status === 404) {
      // App route (or missing file): let the single-page app handle it.
      if (isAsset) return new Response("Not found", { status: 404 });
      res = await fetchFile("/index.html", 300);
      served = "/index.html";
    }
    if (!res.ok) return new Response("The site is temporarily unavailable. Please try again in a minute.", { status: 502 });

    const servedExt = served.split(".").pop().toLowerCase();
    const headers = new Headers(SECURITY);
    headers.set("Content-Type", TYPES[servedExt] || "application/octet-stream");
    // Browsers' built-in PDF viewer is refused by object-src 'none', so the CV gets no CSP.
    if (servedExt === "pdf") {
      headers.delete("Content-Security-Policy");
      headers.set("Content-Disposition", 'inline; filename="' + served.split("/").pop() + '"');
    }
    headers.set(
      "Cache-Control",
      served.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "public, max-age=0, must-revalidate",
    );
    return new Response(request.method === "HEAD" ? null : res.body, { status: 200, headers });
  },
};
