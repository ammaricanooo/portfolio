import { NextResponse } from "next/server";
import {
  R2_PORTFOLIO_PREFIX,
  sanitizeAssetFilename,
  type AssetFolder,
} from "../../../lib/assets";
import {
  MAX_ASSET_SIZE_BYTES,
  R2_UPLOAD_TIMEOUT_MS,
  buildPublicAssetProxyUrl,
  buildR2PrivateUrl,
  getR2Config,
  resolveAllowedUploadMime,
} from "../../../lib/r2";
import { getVerifiedClaims } from "../../../lib/supabase/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const claims = await getVerifiedClaims();
  if (!claims) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!claims.isAdmin) {
    return NextResponse.json({ error: "Admin privileges required." }, { status: 403 });
  }

  const r2 = getR2Config();
  if (!r2) {
    return NextResponse.json(
      { error: "R2 storage is not configured (missing R2_TOKEN)." },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart form data." }, { status: 400 });
  }

  const rawFolder = formData.get("folder");
  if (rawFolder !== "projects" && rawFolder !== "certificates" && rawFolder !== "blog") {
    return NextResponse.json(
      { error: "Invalid upload folder. Expected 'projects', 'certificates', or 'blog'." },
      { status: 400 }
    );
  }
  const folder: AssetFolder = rawFolder;

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }
  if (file.size > MAX_ASSET_SIZE_BYTES) {
    return NextResponse.json(
      { error: "File exceeds maximum size of 25 MB." },
      { status: 413 }
    );
  }

  const contentType = resolveAllowedUploadMime(file.name, file.type, folder);
  if (!contentType) {
    return NextResponse.json(
      {
        error:
          folder === "certificates"
            ? "Unsupported file type. Allowed: PDF, PNG, JPG, WEBP, AVIF, GIF."
            : "Unsupported file type. Allowed: PNG, JPG, WEBP, AVIF, GIF.",
      },
      { status: 415 }
    );
  }

  const safeName = sanitizeAssetFilename(file.name);
  const key = `${R2_PORTFOLIO_PREFIX}/${folder}/${Date.now()}-${safeName}`;
  const targetUrl = buildR2PrivateUrl(r2.baseUrl, key);

  try {
    const body = await file.arrayBuffer();
    const upstream = await fetch(targetUrl, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${r2.token}`,
        "Content-Type": contentType,
      },
      body,
      signal: AbortSignal.timeout(R2_UPLOAD_TIMEOUT_MS),
    });

    if (!upstream.ok) {
      console.error("[assets/upload] R2 PUT failed:", upstream.status, key);
      return NextResponse.json(
        { error: `Storage upload failed (HTTP ${upstream.status}).` },
        { status: 502 }
      );
    }

    return NextResponse.json({
      key,
      url: buildPublicAssetProxyUrl(key),
    });
  } catch (err) {
    console.error("[assets/upload] R2 PUT unexpected error:", err);
    return NextResponse.json(
      { error: "Unable to reach storage service right now." },
      { status: 502 }
    );
  }
}
