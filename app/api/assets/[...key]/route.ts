import { NextResponse } from "next/server";
import { validatePortfolioAssetSegments } from "../../../lib/assets";
import {
  R2_DELETE_TIMEOUT_MS,
  R2_FETCH_TIMEOUT_MS,
  buildR2PrivateUrl,
  getR2Config,
  resolveSafeServedMime,
} from "../../../lib/r2";
import { getVerifiedClaims } from "../../../lib/supabase/server";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ key: string[] }>;
}

export async function GET(request: Request, context: RouteContext) {
  const { key: segments } = await context.params;
  const key = validatePortfolioAssetSegments(segments);
  if (!key) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const r2 = getR2Config();
  if (!r2) {
    return NextResponse.json(
      { error: "R2 storage is not configured." },
      { status: 503 }
    );
  }

  const headers: HeadersInit = {
    Authorization: `Bearer ${r2.token}`,
  };
  const range = request.headers.get("range");
  if (range) headers.Range = range;
  const ifNoneMatch = request.headers.get("if-none-match");
  if (ifNoneMatch) headers["If-None-Match"] = ifNoneMatch;

  try {
    const upstream = await fetch(buildR2PrivateUrl(r2.baseUrl, key), {
      method: "GET",
      headers,
      signal: AbortSignal.timeout(R2_FETCH_TIMEOUT_MS),
      cache: "no-store",
    });

    if (upstream.status === 304) {
      return new Response(null, { status: 304 });
    }
    if (upstream.status === 404) {
      return NextResponse.json({ error: "Asset not found." }, { status: 404 });
    }
    if (!upstream.ok) {
      console.error("[assets/get] R2 GET failed:", upstream.status, key);
      return NextResponse.json({ error: "Unable to load asset." }, { status: 502 });
    }

    const contentType = resolveSafeServedMime(key, upstream.headers.get("content-type"));
    const filename = key.split("/").pop() ?? "file";
    const responseHeaders = new Headers({
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": `inline; filename="${filename}"`,
    });

    for (const headerName of ["content-length", "content-range", "accept-ranges", "etag"]) {
      const value = upstream.headers.get(headerName);
      if (value) responseHeaders.set(headerName, value);
    }

    return new Response(upstream.body, {
      status: upstream.status === 206 ? 206 : 200,
      headers: responseHeaders,
    });
  } catch (err) {
    console.error("[assets/get] R2 GET unexpected error:", err);
    return NextResponse.json({ error: "Unable to reach storage service." }, { status: 502 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const claims = await getVerifiedClaims();
  if (!claims) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!claims.isAdmin) {
    return NextResponse.json({ error: "Admin privileges required." }, { status: 403 });
  }

  const { key: segments } = await context.params;
  const key = validatePortfolioAssetSegments(segments);
  if (!key) {
    return NextResponse.json({ error: "Invalid asset key." }, { status: 400 });
  }

  const r2 = getR2Config();
  if (!r2) {
    return NextResponse.json(
      { error: "R2 storage is not configured." },
      { status: 503 }
    );
  }

  try {
    const upstream = await fetch(buildR2PrivateUrl(r2.baseUrl, key), {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${r2.token}`,
      },
      signal: AbortSignal.timeout(R2_DELETE_TIMEOUT_MS),
    });

    if (upstream.status === 404 || upstream.ok) {
      return NextResponse.json({ ok: true });
    }

    console.warn("[assets/delete] R2 DELETE returned status:", upstream.status, key);
    return NextResponse.json(
      { error: `Storage delete returned HTTP ${upstream.status}.` },
      { status: upstream.status === 405 ? 405 : 502 }
    );
  } catch (err) {
    console.error("[assets/delete] R2 DELETE unexpected error:", err);
    return NextResponse.json({ error: "Unable to delete from storage." }, { status: 502 });
  }
}
