"use client";

import { useCallback, useEffect, useRef } from "react";
import { isProxiedAssetUrl, type AssetFolder } from "../../lib/assets";

export async function uploadAssetToR2(
  file: File,
  folder: AssetFolder
): Promise<{ url: string | null; error: string | null }> {
  const formData = new FormData();
  formData.set("file", file);
  formData.set("folder", folder);

  try {
    const res = await fetch("/api/assets/upload", {
      method: "POST",
      body: formData,
    });
    const payload = (await res.json().catch(() => ({}))) as {
      url?: string;
      error?: string;
    };
    if (!res.ok || !payload.url) {
      return {
        url: null,
        error: payload.error || `Upload failed (HTTP ${res.status}).`,
      };
    }
    return { url: payload.url, error: null };
  } catch {
    return {
      url: null,
      error: "Upload failed. Please check your connection and try again.",
    };
  }
}

export async function deleteStoredAssetIfManaged(
  assetUrl: string | null | undefined
): Promise<string | null> {
  if (!assetUrl || !isProxiedAssetUrl(assetUrl)) return null;
  try {
    const res = await fetch(assetUrl, { method: "DELETE" });
    if (!res.ok) {
      return `Record deleted, but storage file cleanup returned HTTP ${res.status}.`;
    }
    return null;
  } catch {
    return "Record deleted, but storage file cleanup failed.";
  }
}

export function applyUploadedUrls(
  text: string,
  replacements: Map<string, string>
): string {
  let next = text;
  for (const [blobUrl, realUrl] of replacements) {
    next = next.split(blobUrl).join(realUrl);
  }
  return next;
}

export function usePendingUploads() {
  const pendingRef = useRef<Map<string, { file: File; folder: AssetFolder }>>(
    new Map()
  );

  const clear = useCallback(() => {
    for (const blobUrl of pendingRef.current.keys()) {
      URL.revokeObjectURL(blobUrl);
    }
    pendingRef.current.clear();
  }, []);

  useEffect(() => {
    const map = pendingRef.current;
    return () => {
      for (const blobUrl of map.keys()) {
        URL.revokeObjectURL(blobUrl);
      }
      map.clear();
    };
  }, []);

  const stage = useCallback((file: File, folder: AssetFolder): string => {
    const blobUrl = URL.createObjectURL(file);
    pendingRef.current.set(blobUrl, { file, folder });
    return blobUrl;
  }, []);

  const flush = useCallback(
    async (
      texts: string[],
      onError: (msg: string) => void
    ): Promise<Map<string, string> | null> => {
      const joined = texts.join("\n");
      const replacements = new Map<string, string>();
      const entries = Array.from(pendingRef.current.entries());

      for (const [blobUrl, entry] of entries) {
        if (!joined.includes(blobUrl)) continue;
        const { url, error } = await uploadAssetToR2(entry.file, entry.folder);
        if (!url) {
          onError(error || "Image upload failed.");
          return null;
        }
        replacements.set(blobUrl, url);
      }
      return replacements;
    },
    []
  );

  return { stage, flush, clear };
}
