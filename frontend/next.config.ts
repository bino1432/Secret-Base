import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// A API pode estar em outra origem (dev: http://localhost:8080) ou na mesma, atrás do proxy (prod: /api).
const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
let apiOrigin = "";
try {
  apiOrigin = new URL(apiUrl).origin;
} catch {
  // URL relativa (/api): mesma origem, já coberta por 'self'.
}

// Sem nonces: o script inline que aplica o tema antes da pintura precisa de 'unsafe-inline'.
// Mesmo assim o CSP bloqueia scripts de outros domínios, plugins, iframes e envio de formulários para fora.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  `connect-src 'self'${apiOrigin ? ` ${apiOrigin}` : ""}${isDev ? " ws: wss:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Sem upgrade-insecure-requests: em produção o Caddy já força HTTPS (HSTS), e localmente a API é http.
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  // Gera .next/standalone com um server.js enxuto, usado pela imagem Docker.
  output: "standalone",
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
