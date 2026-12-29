import fs from "fs";
import path from "path";

const MIME_BY_EXT = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
};

const PROJECT_ASSETS = [
  { id: 1, localPath: "public/trashily.png", folder: "projects" },
  { id: 2, localPath: "public/diskominfo.png", folder: "projects" },
  { id: 3, localPath: "public/arsana.png", folder: "projects" },
  { id: 4, localPath: "public/alquranku.png", folder: "projects" },
  { id: 5, localPath: "public/biforppdb.png", folder: "projects" },
];

const CERTIFICATE_ASSETS = [
  { id: 1, localPath: "public/certificates/Narasumber.png", folder: "certificates" },
  { id: 2, localPath: "public/certificates/KursusIOT.pdf", folder: "certificates" },
  { id: 3, localPath: "public/certificates/MTE.pdf", folder: "certificates" },
  { id: 4, localPath: "public/certificates/FOSJABAR.png", folder: "certificates" },
  { id: 5, localPath: "public/certificates/CrowdIT.pdf", folder: "certificates" },
  { id: 6, localPath: "public/certificates/BIA.png", folder: "certificates" },
  { id: 7, localPath: "public/certificates/AMSAT-ID-YH1ATJ-AMMAR-ABDUL-MALIK.jpg.jpeg", folder: "certificates" },
];

function loadEnvFile(filename) {
  const fullPath = path.join(process.cwd(), filename);
  if (!fs.existsSync(fullPath)) return;
  const lines = fs.readFileSync(fullPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    if (process.env[key]) continue;
    let value = trimmed.slice(eqIdx + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

function sanitizeFilename(name) {
  return name.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "file";
}

async function main() {
  loadEnvFile(".env.local");
  loadEnvFile(".env");

  const dryRun = process.argv.includes("--dry-run");
  const baseUrl = (process.env.R2_BASE_URL || "https://r1.ammaricano.id").replace(/\/+$/, "");
  const token = (process.env.R2_TOKEN || "").trim();

  if (!dryRun && !token) {
    console.error("Missing R2_TOKEN in environment or .env/.env.local. Pass --dry-run to preview.");
    process.exit(1);
  }

  const assets = [...PROJECT_ASSETS, ...CERTIFICATE_ASSETS];
  const sqlStatements = [];

  for (const item of assets) {
    const fullPath = path.join(process.cwd(), item.localPath);
    if (!fs.existsSync(fullPath)) {
      console.warn(`SKIP (missing file): ${item.localPath}`);
      continue;
    }

    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME_BY_EXT[ext] || "application/octet-stream";
    const safeName = sanitizeFilename(path.basename(fullPath));
    const key = `portfolio/${item.folder}/${safeName}`;
    const r2Url = `${baseUrl}/private/${key}`;
    const proxyUrl = `/api/assets/${key}`;

    if (dryRun) {
      const sizeMb = (fs.statSync(fullPath).size / (1024 * 1024)).toFixed(2);
      console.log(`[DRY RUN] ${item.localPath} (${sizeMb} MB, ${contentType}) -> ${r2Url}`);
    } else {
      const body = fs.readFileSync(fullPath);
      const res = await fetch(r2Url, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": contentType,
        },
        body,
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => "");
        console.error(
          `FAILED (${res.status}): ${item.localPath} -> ${r2Url}${errBody ? ` | body: ${errBody.slice(0, 300)}` : ""}`
        );
        process.exit(1);
      }
      console.log(`UPLOADED (${res.status}): ${item.localPath} -> ${proxyUrl}`);
    }

    if (item.folder === "projects") {
      sqlStatements.push(`UPDATE public.projects SET img = '${proxyUrl}' WHERE id = ${item.id};`);
    } else {
      sqlStatements.push(`UPDATE public.certificates SET file_path = '${proxyUrl}' WHERE id = ${item.id};`);
    }
  }

  console.log("\n-- Run this SQL in Supabase after verifying uploads:");
  console.log("BEGIN;");
  for (const stmt of sqlStatements) console.log(stmt);
  console.log("COMMIT;");
}

main().catch((err) => {
  console.error("Migration script failed:", err);
  process.exit(1);
});
