import {
  PDFDocument,
  PDFName,
  PDFString,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import { getDictionary, type Locale } from "./dictionary";
import type { CertificateItem } from "./data";
import type {
  AwardItem,
  EducationItem,
  ExperienceItem,
  Project,
  SiteProfileSetting,
} from "./types";

export interface AtsCvPayload {
  lang: Locale;
  profile: SiteProfileSetting;
  experiences: ExperienceItem[];
  education: EducationItem[];
  projects: Project[];
  awards: AwardItem[];
  certificates: CertificateItem[];
}

// Standard A4 in PDF points (72 pt = 1 inch)
const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN_X = 46;
const MARGIN_TOP = 44;
const MARGIN_BOTTOM = 44;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;

const COLOR_BLACK = rgb(0.05, 0.05, 0.05);
const COLOR_DARK = rgb(0.18, 0.18, 0.2);
const COLOR_MUTED = rgb(0.36, 0.36, 0.4);
const COLOR_RULE = rgb(0.75, 0.75, 0.78);

/**
 * Normalizes text so pdf-lib's Standard Type 1 WinAnsi encoding never throws
 * on unsupported Unicode glyphs added later through the admin dashboard.
 */
function sanitizePdfText(raw: string): string {
  const normalized = raw
    .replace(/\r\n|\r/g, " ")
    .replace(/\n+/g, " ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2013/g, "-")
    .replace(/\u2014/g, " - ")
    .replace(/\u2026/g, "...")
    .replace(/\u2192/g, "->")
    .replace(/\u2022/g, "-")
    .replace(/\u00B7/g, "|")
    .replace(/\s+/g, " ")
    .trim();

  // Keep printable ASCII + safe Latin-1 range supported by WinAnsiEncoding
  let out = "";
  for (let i = 0; i < normalized.length; i++) {
    const code = normalized.charCodeAt(i);
    if ((code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff)) {
      out += normalized[i];
    }
  }
  return out;
}

function wrapText(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number
): string[] {
  const clean = sanitizePdfText(text);
  if (!clean) return [];

  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      // Break extraordinarily long tokens (e.g. URLs) safely
      if (font.widthOfTextAtSize(word, size) > maxWidth) {
        let chunk = "";
        for (const ch of word) {
          if (font.widthOfTextAtSize(chunk + ch, size) <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

function addLinkAnnotation(
  doc: PDFDocument,
  page: PDFPage,
  x: number,
  y: number,
  width: number,
  height: number,
  uri: string
) {
  const linkAnnot = doc.context.obj({
    Type: "Annot",
    Subtype: "Link",
    Rect: [x, y, x + width, y + height],
    Border: [0, 0, 0],
    A: {
      Type: "Action",
      S: "URI",
      URI: PDFString.of(uri),
    },
  });
  const ref = doc.context.register(linkAnnot);
  const existing = page.node.lookup(PDFName.of("Annots"));
  if (existing && "push" in existing && typeof existing.push === "function") {
    existing.push(ref);
  } else {
    page.node.set(PDFName.of("Annots"), doc.context.obj([ref]));
  }
}

export async function generateAtsCvPdf(payload: AtsCvPayload): Promise<Uint8Array> {
  const { lang, profile, experiences, education, projects, awards, certificates } = payload;
  const isId = lang === "id";
  const dict = getDictionary(lang);

  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontItalic = await doc.embedFont(StandardFonts.HelveticaOblique);

  const safeName = sanitizePdfText(profile.name);
  const safeRole = sanitizePdfText(isId ? profile.role_id : profile.role_en);

  doc.setTitle(`${safeName} - Curriculum Vitae (${lang.toUpperCase()})`);
  doc.setAuthor(safeName);
  doc.setSubject(`${safeRole} ATS-Friendly Resume`);
  doc.setKeywords([
    safeName,
    profile.handle,
    "Software Engineer",
    "Full-Stack Developer",
    "Next.js",
    "Laravel",
    "Node.js",
    "TypeScript",
    "Go",
    "PostgreSQL",
    "MySQL",
    "IoT",
    "Resume",
    "CV",
  ]);
  doc.setCreator("ammaricano.id");
  doc.setProducer("pdf-lib");
  const now = new Date();
  doc.setCreationDate(now);
  doc.setModificationDate(now);

  let page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN_TOP;

  const newPage = () => {
    page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    y = PAGE_HEIGHT - MARGIN_TOP;
  };

  const ensureSpace = (needed: number) => {
    if (y - needed < MARGIN_BOTTOM) {
      newPage();
    }
  };

  const drawTextLine = (
    text: string,
    x: number,
    baselineY: number,
    font: PDFFont,
    size: number,
    color = COLOR_BLACK
  ) => {
    page.drawText(sanitizePdfText(text), { x, y: baselineY, size, font, color });
  };

  const drawWrapped = (
    text: string,
    opts?: {
      x?: number;
      maxWidth?: number;
      font?: PDFFont;
      size?: number;
      lineHeight?: number;
      color?: ReturnType<typeof rgb>;
      bullet?: boolean;
    }
  ) => {
    const x = opts?.x ?? MARGIN_X;
    const maxWidth = opts?.maxWidth ?? PAGE_WIDTH - MARGIN_X - x;
    const font = opts?.font ?? fontRegular;
    const size = opts?.size ?? 9;
    const lineHeight = opts?.lineHeight ?? 12.6;
    const color = opts?.color ?? COLOR_DARK;
    const bullet = opts?.bullet ?? false;

    const indent = bullet ? 10 : 0;
    const lines = wrapText(text, font, size, maxWidth - indent);

    lines.forEach((line, idx) => {
      ensureSpace(lineHeight);
      if (bullet && idx === 0) {
        drawTextLine("-", x, y, font, size, color);
      }
      drawTextLine(line, x + indent, y, font, size, color);
      y -= lineHeight;
    });
  };

  const drawSectionHeader = (title: string) => {
    ensureSpace(44);
    y -= 6;
    drawTextLine(title.toUpperCase(), MARGIN_X, y, fontBold, 9.5, COLOR_BLACK);
    y -= 4.5;
    page.drawLine({
      start: { x: MARGIN_X, y },
      end: { x: PAGE_WIDTH - MARGIN_X, y },
      thickness: 0.75,
      color: COLOR_BLACK,
    });
    y -= 13;
  };

  const drawEntryHeader = (leftText: string, rightText: string, size = 9.5) => {
    const cleanLeft = sanitizePdfText(leftText);
    const cleanRight = sanitizePdfText(rightText);
    const rightWidth = cleanRight ? fontRegular.widthOfTextAtSize(cleanRight, 8.5) : 0;
    const maxLeftWidth = CONTENT_WIDTH - rightWidth - (cleanRight ? 12 : 0);

    const leftLines = wrapText(cleanLeft, fontBold, size, maxLeftWidth);
    ensureSpace(Math.max(1, leftLines.length) * 12.5 + 10);

    leftLines.forEach((line, idx) => {
      drawTextLine(line, MARGIN_X, y, fontBold, size, COLOR_BLACK);
      if (idx === 0 && cleanRight) {
        drawTextLine(
          cleanRight,
          PAGE_WIDTH - MARGIN_X - rightWidth,
          y,
          fontRegular,
          8.5,
          COLOR_MUTED
        );
      }
      y -= 12.2;
    });
  };

  // ── 1. HEADER (single-column centered/left ATS standard) ─────────────────
  drawTextLine(safeName.toUpperCase(), MARGIN_X, y, fontBold, 19, COLOR_BLACK);
  y -= 16;

  drawTextLine(
    `${safeRole}  |  ${sanitizePdfText(profile.location)}`,
    MARGIN_X,
    y,
    fontRegular,
    10,
    COLOR_DARK
  );
  y -= 13.5;

  const contactItems: Array<{ label: string; url: string }> = [
    { label: profile.email, url: `mailto:${profile.email}` },
    { label: "ammaricano.id", url: "https://ammaricano.id" },
    {
      label: `github.com/${profile.github_username}`,
      url: `https://github.com/${profile.github_username}`,
    },
    { label: "linkedin.com/in/ammaricano", url: "https://linkedin.com/in/ammaricano" },
  ];

  let contactX = MARGIN_X;
  const contactSize = 8.4;
  const sepGap = 6.5;
  const sepCharWidth = fontRegular.widthOfTextAtSize("|", contactSize);

  contactItems.forEach((item, idx) => {
    const label = sanitizePdfText(item.label);
    const w = fontRegular.widthOfTextAtSize(label, contactSize);
    if (contactX + w > PAGE_WIDTH - MARGIN_X && contactX > MARGIN_X) {
      y -= 11;
      contactX = MARGIN_X;
    }
    drawTextLine(label, contactX, y, fontRegular, contactSize, COLOR_MUTED);
    addLinkAnnotation(doc, page, contactX, y - 2, w, contactSize + 3, item.url);
    contactX += w;
    if (idx < contactItems.length - 1) {
      if (contactX + sepGap * 2 + sepCharWidth <= PAGE_WIDTH - MARGIN_X) {
        contactX += sepGap;
        drawTextLine("|", contactX, y, fontRegular, contactSize, COLOR_RULE);
        contactX += sepCharWidth + sepGap;
      }
    }
  });

  y -= 10;
  page.drawLine({
    start: { x: MARGIN_X, y },
    end: { x: PAGE_WIDTH - MARGIN_X, y },
    thickness: 1.1,
    color: COLOR_BLACK,
  });
  y -= 14;

  // ── 2. SUMMARY ───────────────────────────────────────────────────────────
  drawSectionHeader(isId ? "Ringkasan Profil" : "Summary");
  drawWrapped(dict.home.aboutText, { size: 9, lineHeight: 12.6, color: COLOR_DARK });
  y -= 4;

  // ── 3. EXPERIENCE & LEADERSHIP ───────────────────────────────────────────
  if (experiences.length > 0) {
    drawSectionHeader(dict.cv.experienceHeading);
    experiences.forEach((exp, idx) => {
      const role = isId ? exp.role_id : exp.role_en;
      const summary = isId ? exp.summary_id : exp.summary_en;
      const descLines = summary ? wrapText(summary, fontRegular, 8.8, CONTENT_WIDTH - 10) : [];
      ensureSpace(12.2 + 11.8 + descLines.length * 12.2 + 4);

      drawEntryHeader(role, exp.period);

      const meta = [exp.organization, exp.location].filter(Boolean).join(" | ");
      if (meta) {
        drawTextLine(meta, MARGIN_X, y, fontItalic, 8.6, COLOR_MUTED);
        y -= 11.8;
      }
      if (summary) {
        drawWrapped(summary, { size: 8.8, lineHeight: 12.2, bullet: true, color: COLOR_DARK });
      }
      if (idx < experiences.length - 1) y -= 5.5;
    });
    y -= 2;
  }

  // ── 4. EDUCATION ─────────────────────────────────────────────────────────
  if (education.length > 0) {
    drawSectionHeader(isId ? "Pendidikan" : "Education");
    education.forEach((edu, idx) => {
      const degree = isId ? edu.degree_id : edu.degree_en;
      const notes = isId ? edu.notes_id : edu.notes_en;
      const noteLines = notes ? wrapText(notes, fontRegular, 8.6, CONTENT_WIDTH) : [];
      ensureSpace(12.2 + 11.5 + noteLines.length * 12 + 4);

      drawEntryHeader(edu.school, edu.period);

      const meta = [degree, edu.location].filter(Boolean).join(" | ");
      if (meta) {
        drawTextLine(meta, MARGIN_X, y, fontItalic, 8.6, COLOR_MUTED);
        y -= 11.5;
      }
      if (notes) {
        drawWrapped(notes, { size: 8.6, lineHeight: 12, color: COLOR_DARK });
      }
      if (idx < education.length - 1) y -= 5;
    });
    y -= 2;
  }

  // ── 5. TECHNICAL SKILLS ──────────────────────────────────────────────────
  drawSectionHeader(dict.cv.skillsHeading);
  dict.about.techCategories.forEach((cat) => {
    const label = sanitizePdfText(`${cat.label}:`);
    const values = sanitizePdfText(cat.items.join(", "));
    const labelGap = 4;
    const labelWidth = fontBold.widthOfTextAtSize(label, 8.8) + labelGap;
    const wrappedLines = wrapText(values, fontRegular, 8.8, CONTENT_WIDTH - labelWidth);

    ensureSpace(Math.max(1, wrappedLines.length) * 12);
    drawTextLine(label, MARGIN_X, y, fontBold, 8.8, COLOR_BLACK);
    if (wrappedLines[0]) {
      drawTextLine(wrappedLines[0], MARGIN_X + labelWidth, y, fontRegular, 8.8, COLOR_DARK);
    }
    y -= 12;

    for (let i = 1; i < wrappedLines.length; i++) {
      ensureSpace(12);
      drawTextLine(wrappedLines[i], MARGIN_X + labelWidth, y, fontRegular, 8.8, COLOR_DARK);
      y -= 12;
    }
  });
  y -= 2;

  // ── 6. SELECTED PROJECTS ─────────────────────────────────────────────────
  const selectedProjects = projects.slice(0, 6);
  if (selectedProjects.length > 0) {
    drawSectionHeader(dict.cv.projectsHeading);
    selectedProjects.forEach((proj, idx) => {
      const desc = isId ? proj.desc_id || proj.desc : proj.desc_en || proj.desc;
      const linkUrl = proj.url && proj.url !== "#" ? proj.url : proj.repoUrl || "";
      const descLines = desc ? wrapText(desc, fontRegular, 8.6, CONTENT_WIDTH - 10) : [];
      const blockHeight = 12.2 + (linkUrl ? 11 : 0) + descLines.length * 11.9 + 4;
      ensureSpace(blockHeight);

      drawEntryHeader(`${proj.title} (${proj.tech})`, proj.year, 9.2);

      if (linkUrl) {
        const cleanUrl = sanitizePdfText(linkUrl);
        const w = fontRegular.widthOfTextAtSize(cleanUrl, 8.1);
        drawTextLine(cleanUrl, MARGIN_X, y, fontRegular, 8.1, COLOR_MUTED);
        if (linkUrl.startsWith("https://") || linkUrl.startsWith("http://")) {
          addLinkAnnotation(doc, page, MARGIN_X, y - 1.5, Math.min(w, CONTENT_WIDTH), 10.5, linkUrl);
        }
        y -= 11;
      }

      if (desc) {
        drawWrapped(desc, { size: 8.6, lineHeight: 11.9, bullet: true, color: COLOR_DARK });
      }
      if (idx < selectedProjects.length - 1) y -= 5;
    });
    y -= 2;
  }

  // ── 7. HONORS & AWARDS ───────────────────────────────────────────────────
  if (awards.length > 0) {
    drawSectionHeader(isId ? "Penghargaan & Pencapaian" : "Honors & Awards");
    awards.forEach((aw, idx) => {
      const title = isId ? aw.title_id : aw.title_en;
      const summary = isId ? aw.summary_id : aw.summary_en;
      const summaryLines = summary ? wrapText(summary, fontRegular, 8.4, CONTENT_WIDTH) : [];
      ensureSpace(12.2 + 11 + summaryLines.length * 11.6 + 4);

      drawEntryHeader(title, aw.year, 9);

      const meta = [aw.issuer, aw.level].filter(Boolean).join(" | ");
      if (meta) {
        drawTextLine(meta, MARGIN_X, y, fontItalic, 8.4, COLOR_MUTED);
        y -= 11;
      }
      if (summary) {
        drawWrapped(summary, { size: 8.4, lineHeight: 11.6, color: COLOR_DARK });
      }
      if (idx < awards.length - 1) y -= 4.5;
    });
    y -= 2;
  }

  // ── 8. CERTIFICATIONS ────────────────────────────────────────────────────
  if (certificates.length > 0) {
    drawSectionHeader(dict.cv.certificatesHeading);
    certificates.forEach((cert, idx) => {
      const title = isId ? cert.title_id || cert.title : cert.title_en || cert.title;
      const leftText = `${sanitizePdfText(title)} - ${sanitizePdfText(cert.issuer)}`;
      const rightText = sanitizePdfText(cert.year);
      const rightWidth = fontRegular.widthOfTextAtSize(rightText, 8.3);
      const lines = wrapText(leftText, fontRegular, 8.5, CONTENT_WIDTH - rightWidth - 10);

      ensureSpace(Math.max(1, lines.length) * 11.6);
      lines.forEach((line, li) => {
        drawTextLine(line, MARGIN_X, y, fontRegular, 8.5, COLOR_DARK);
        if (li === 0) {
          drawTextLine(rightText, PAGE_WIDTH - MARGIN_X - rightWidth, y, fontRegular, 8.3, COLOR_MUTED);
        }
        y -= 11.5;
      });
      if (idx < certificates.length - 1) y -= 1.5;
    });
  }

  // ── Running footer on every page ─────────────────────────────────────────
  const pages = doc.getPages();
  pages.forEach((p, idx) => {
    const footerText = sanitizePdfText(
      pages.length > 1
        ? `${profile.name} | ammaricano.id | Page ${idx + 1} of ${pages.length}`
        : `${profile.name} | ammaricano.id`
    );
    const w = fontRegular.widthOfTextAtSize(footerText, 7.6);
    p.drawText(footerText, {
      x: (PAGE_WIDTH - w) / 2,
      y: 22,
      size: 7.6,
      font: fontRegular,
      color: COLOR_MUTED,
    });
  });

  return doc.save();
}
