import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getCertificates } from "../../lib/portfolioData";
import type { CertificateItem } from "../../lib/data";

const SUPPORTED_EXTS = new Set([".pdf", ".png", ".jpg", ".jpeg", ".webp", ".avif"]);

function formatTitleFromFilename(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, "");
  return base
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function GET() {
  const dbCerts = await getCertificates();
  const certDir = path.join(process.cwd(), "public", "certificates");
  let diskFiles: string[] = [];

  try {
    if (fs.existsSync(certDir)) {
      diskFiles = fs
        .readdirSync(certDir)
        .filter((name) => SUPPORTED_EXTS.has(path.extname(name).toLowerCase()))
        .sort((a, b) => a.localeCompare(b));
    }
  } catch {
    diskFiles = [];
  }

  const normalizedConfigured = new Set(
    dbCerts.map((c) => c.file.replace(/^\/+/, "").toLowerCase())
  );

  const merged: CertificateItem[] = [...dbCerts];

  diskFiles.forEach((filename) => {
    const relPath = `certificates/${filename}`;
    if (!normalizedConfigured.has(relPath.toLowerCase())) {
      merged.push({
        id: String(merged.length + 1).padStart(2, "0"),
        title: formatTitleFromFilename(filename),
        issuer: "Certificate",
        year: String(new Date().getFullYear()),
        file: relPath,
      });
    }
  });

  return NextResponse.json({ certificates: merged });
}
