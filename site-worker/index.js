import { handleSamanthaPayments } from './samantha/payments.js';
export { SamanthaPaymentsLedger } from './samantha/payments.js';

const APP_SHELL_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Bring one thing you are stuck on. Active Mirror reflects it into a better question, one next move, and memory you control." />
    <meta property="og:title" content="Active Mirror - start with one thing" />
    <meta property="og:description" content="Bring one thing you want to move. Active Mirror helps make it useful without taking over your private context." />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://activemirror.ai/app/" />
    <meta property="og:image" content="https://activemirror.ai/app/assets/active-mirror-trust-poster.jpg" />
    <meta property="og:image:width" content="1024" />
    <meta property="og:image:height" content="1144" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="Active Mirror - start with one thing" />
    <meta name="twitter:description" content="Bring one thing you want to move. Active Mirror helps make it useful without taking over your private context." />
    <meta name="twitter:image" content="https://activemirror.ai/app/assets/active-mirror-trust-poster.jpg" />
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; base-uri 'self'; object-src 'none'; form-action 'self'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://gateway.activemirror.ai; connect-src 'self' https://gateway.activemirror.ai https://cloudflareinsights.com https://static.cloudflareinsights.com https://storage.googleapis.com https://huggingface.co https://*.hf.co; font-src 'self' data:; media-src 'self' blob: data:; worker-src 'self' blob:; manifest-src 'self'; upgrade-insecure-requests" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />
    <meta name="theme-color" content="#0b110e" />
    <link rel="manifest" href="/manifest.json" />
    <link rel="alternate" type="text/plain" href="https://activemirror.ai/llms.txt" title="Active Mirror AI instructions" />
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%230b110e'/%3E%3Cpath d='M32 10 50 20.5v21L32 54 14 41.5v-21L32 10Z' fill='none' stroke='%235db8a5' stroke-width='4'/%3E%3Cpath d='M32 21 42 27v10L32 43 22 37V27L32 21Z' fill='none' stroke='%2370b7e6' stroke-width='4'/%3E%3C/svg%3E" />
    <title>Active Mirror - start with one thing</title>
    <script type="module" crossorigin src="/app/assets/index-DBQBEMMI.js"></script>
    <link rel="stylesheet" crossorigin href="/app/assets/index-CXC4OZXP.css">
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>
`;

function isAppShellRoute(pathname) {
  if (pathname === "/app" || pathname === "/app/") return true;
  if (!pathname.startsWith("/app/")) return false;
  if (pathname === "/app/service-worker.js") return false;
  return !pathname.startsWith("/app/assets/");
}

const APP_CSP = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https://gateway.activemirror.ai https://*.activemirror.ai",
  "connect-src 'self' https://gateway.activemirror.ai https://*.activemirror.ai https://cloudflareinsights.com https://static.cloudflareinsights.com https://storage.googleapis.com https://huggingface.co https://*.hf.co",
  "font-src 'self' data: https://fonts.gstatic.com",
  "media-src 'self' blob: data: https://*.activemirror.ai",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "upgrade-insecure-requests",
].join("; ");

const STATIC_HTML_CSP = APP_CSP.replace(
  "script-src 'self' https://static.cloudflareinsights.com",
  "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
);

function withSecurityHeaders(response, { isAppShell = false } = {}) {
  const headers = new Headers(response.headers);
  headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(self), geolocation=(), payment=(), usb=()");
  headers.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  const ctype = (headers.get("Content-Type") || "").toLowerCase();
  if (isAppShell || ctype.includes("text/html")) {
    headers.set("Content-Security-Policy", isAppShell ? APP_CSP : STATIC_HTML_CSP);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.hostname === "www.activemirror.ai") {
      url.hostname = "activemirror.ai";
      return withSecurityHeaders(Response.redirect(url.toString(), 308));
    }

    if (url.pathname === "/samantha") {
      url.pathname = "/samantha/";
      return withSecurityHeaders(Response.redirect(url.toString(), 308));
    }

    if (url.pathname === "/samantha/api/payments" || url.pathname.startsWith("/samantha/api/payments/")) {
      return withSecurityHeaders(await handleSamanthaPayments(request, env));
    }

    if (isAppShellRoute(url.pathname)) {
      return withSecurityHeaders(
        new Response(APP_SHELL_HTML, {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store, max-age=0, must-revalidate",
          },
        }),
        { isAppShell: true },
      );
    }

    const assetResp = await env.ASSETS.fetch(request);
    return withSecurityHeaders(assetResp, { isAppShell: false });
  },
};
