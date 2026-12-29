export type AssetFolder = "projects" | "certificates" | "blog";

export const R2_ASSET_ROUTE_PREFIX = "/api/assets/";
export const R2_PORTFOLIO_PREFIX = "portfolio";

const SAFE_FILENAME_RE = /^[a-zA-Z0-9._-]+$/;

/**
 * Normalizes a stored asset path into a browser-safe src/href URL.
 * Supports absolute URLs (https://...), root-relative routes (/api/assets/...),
 * and legacy public/ relative paths (certificates/BIA.png, trashily.png).
 */
export function resolveAssetUrl(raw: string | null | undefined): string {
  const value = (raw ?? "").trim();
  if (!value) return "";
  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("/")
  ) {
    return value;
  }
  return `/${value}`;
}

export function isProxiedAssetUrl(url: string): boolean {
  return url.startsWith(R2_ASSET_ROUTE_PREFIX);
}

export function sanitizeAssetFilename(filename: string): string {
  const base = filename.split(/[\\/]/).pop() ?? "file";
  const cleaned = base.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
  return cleaned || "file";
}

/**
 * Strictly restricts proxied R2 keys to portfolio/(projects|certificates|blog)/<file>
 * so other private files on the R2 endpoint (e.g. backups) can never be accessed through this app.
 */
export function validatePortfolioAssetSegments(segments: string[]): string | null {
  if (segments.length !== 3) return null;
  const [root, folder, filename] = segments;
  if (root !== R2_PORTFOLIO_PREFIX) return null;
  if (folder !== "projects" && folder !== "certificates" && folder !== "blog") return null;
  if (!filename || filename === "." || filename === ".." || filename.length > 180) return null;
  if (!SAFE_FILENAME_RE.test(filename)) return null;
  return `${root}/${folder}/${filename}`;
}
