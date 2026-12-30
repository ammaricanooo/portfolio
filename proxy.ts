import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "./app/lib/supabase/proxy";

const MARKDOWN_TWIN_RE =
  /^\/(en|id)(?:\/(about|cv|work|blog|work\/[a-zA-Z0-9_-]+|blog\/[a-zA-Z0-9_-]+))?\/?$/;

function prefersMarkdown(request: NextRequest): boolean {
  const accept = request.headers.get("accept") || "";
  return accept.toLowerCase().includes("text/markdown");
}

function appendVaryAccept(response: NextResponse): NextResponse {
  const existing = response.headers.get("Vary");
  if (!existing) {
    response.headers.set("Vary", "Accept");
  } else if (!existing.toLowerCase().includes("accept")) {
    response.headers.set("Vary", `${existing}, Accept`);
  }
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isReadMethod = request.method === "GET" || request.method === "HEAD";
  const match = isReadMethod ? pathname.match(MARKDOWN_TWIN_RE) : null;

  if (match && prefersMarkdown(request)) {
    const lang = match[1];
    const subPath = match[2] || "home";
    const url = request.nextUrl.clone();
    url.pathname = "/api/markdown";
    url.search = "";
    url.searchParams.set("path", subPath);
    url.searchParams.set("lang", lang);
    url.searchParams.set("negotiated", "1");
    return appendVaryAccept(NextResponse.rewrite(url));
  }

  const response = await updateSession(request);
  if (match) {
    return appendVaryAccept(response);
  }
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|pdf|mjs|ico)$).*)",
  ],
};
