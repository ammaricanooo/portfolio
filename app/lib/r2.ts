import { R2_ASSET_ROUTE_PREFIX, type AssetFolder } from "./assets";

export const R2_UPLOAD_TIMEOUT_MS = 30_000;
export const R2_FETCH_TIMEOUT_MS = 30_000;
export const R2_DELETE_TIMEOUT_MS = 15_000;
export const MAX_ASSET_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

const IMAGE_MIME_TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  avif: "image/avif",
  gif: "image/gif",
};

const CERT_MIME_TYPES: Record<string, string> = {
  ...IMAGE_MIME_TYPES,
  pdf: "application/pdf",
};

export interface R2Config {
  baseUrl: string;
  token: string;
}

export function getR2Config(): R2Config | null {
  const rawBase = (process.env.R2_BASE_URL?.trim() || "https://r1.ammaricano.id").replace(/\/+$/, "");
  const token = process.env.R2_TOKEN?.trim() || "";
  if (!token) return null;
  if (!rawBase.startsWith("https://") && process.env.NODE_ENV !== "development") {
    return null;
  }
  return { baseUrl: rawBase, token };
}

export function buildR2PrivateUrl(baseUrl: string, key: string): string {
  const encodedKey = key
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  return `${baseUrl}/private/${encodedKey}`;
}

export function buildPublicAssetProxyUrl(key: string): string {
  return `${R2_ASSET_ROUTE_PREFIX}${key}`;
}

export function resolveAllowedUploadMime(
  filename: string,
  claimedType: string,
  folder: AssetFolder
): string | null {
  const allowedMap = folder === "certificates" ? CERT_MIME_TYPES : IMAGE_MIME_TYPES;
  const allowedSet = new Set(Object.values(allowedMap));

  const normalizedType = claimedType.trim().toLowerCase().split(";")[0];
  if (allowedSet.has(normalizedType)) {
    return normalizedType;
  }

  const ext = filename.includes(".") ? filename.split(".").pop()!.toLowerCase() : "";
  return allowedMap[ext] ?? null;
}

export function resolveSafeServedMime(key: string, upstreamType: string | null): string {
  const ext = key.includes(".") ? key.split(".").pop()!.toLowerCase() : "";
  const extMime = CERT_MIME_TYPES[ext];
  if (extMime) return extMime;

  const normalized = (upstreamType ?? "").trim().toLowerCase().split(";")[0];
  if (Object.values(CERT_MIME_TYPES).includes(normalized)) {
    return normalized;
  }

  return "application/octet-stream";
}
