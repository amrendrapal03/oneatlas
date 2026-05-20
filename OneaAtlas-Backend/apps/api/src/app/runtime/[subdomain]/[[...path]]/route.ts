// =============================================================================
// apps/api/src/app/runtime/[subdomain]/[[...path]]/route.ts
//
// Public generated-app shell. Subdomain middleware rewrites
// {app}.oneatlas.app/* here so the generated runtime can hydrate from
// /api/v1/runtime/:subdomain without exposing secrets.
// =============================================================================

export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { loadRuntimeConfig, extractSubdomain } from "../../../../lib/runtime";
import { NotFoundError } from "@oneatlas/shared";

interface RouteContext {
  params: Promise<{ subdomain: string; path?: string[] }>;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function GET(req: NextRequest, { params }: RouteContext) {
  const { subdomain } = await params;
  const slug = extractSubdomain(subdomain);
  if (!slug) throw new NotFoundError("Subdomain");

  const config = await loadRuntimeConfig(slug);
  const requestedPath = new URL(req.url).pathname;
  const rendererUrl = process.env.NEXT_PUBLIC_RUNTIME_RENDERER_URL
    ?? `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/runtime-renderer.js`;

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(config.appTitle || config.projectName)}</title>
  <meta name="description" content="${escapeHtml(config.appDescription)}" />
  <script>
    window.__ONEATLAS_RUNTIME__ = ${JSON.stringify(config)};
    window.__ONEATLAS_PATH__ = ${JSON.stringify(requestedPath)};
  </script>
</head>
<body>
  <div id="root"></div>
  <script src="${escapeHtml(rendererUrl)}"></script>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=30",
    },
  });
}
