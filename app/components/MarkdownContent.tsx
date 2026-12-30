import type { ReactNode } from "react";
import { resolveAssetUrl } from "../lib/assets";

interface MarkdownContentProps {
  content: string;
  allowBlobImages?: boolean;
}

function isSafeHref(raw: string): boolean {
  return raw.startsWith("/") || raw.startsWith("https://") || raw.startsWith("http://");
}

function isSafeImageSrc(raw: string, allowBlobImages: boolean): boolean {
  if (isSafeHref(raw)) return true;
  return allowBlobImages && raw.startsWith("blob:");
}

function renderInline(text: string, keyPrefix: string, depth = 0): ReactNode[] {
  if (depth > 4) return [text];

  const nodes: ReactNode[] = [];
  // Matches `code`, [label](url), ***bold italic***, **bold (with nested inline)**, or *italic*
  const pattern =
    /(`[^`]+`|\[[^\]]+\]\([^)]+\)|\*\*\*[^*\n]+?\*\*\*|\*\*([^\n]+?\*?)\*\*(?!\*)|\*[^*\n]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let partIdx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${partIdx++}`;

    if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={key}
          className="border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 px-1.5 py-0.5 font-mono text-[0.85em] text-black dark:text-white"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("***") && token.endsWith("***") && token.length > 6) {
      nodes.push(
        <strong key={key} className="font-semibold text-black dark:text-white">
          <em className="italic">{renderInline(token.slice(3, -3), key, depth + 1)}</em>
        </strong>
      );
    } else if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      nodes.push(
        <strong key={key} className="font-semibold text-black dark:text-white">
          {renderInline(token.slice(2, -2), key, depth + 1)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      nodes.push(
        <em key={key} className="italic">
          {renderInline(token.slice(1, -1), key, depth + 1)}
        </em>
      );
    } else if (token.startsWith("[")) {
      const sep = token.indexOf("](");
      const label = token.slice(1, sep);
      const href = token.slice(sep + 2, -1).trim();
      if (isSafeHref(href)) {
        const isExternal = href.startsWith("http");
        nodes.push(
          <a
            key={key}
            href={href}
            {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="text-black dark:text-white underline underline-offset-4 hover:opacity-70 transition-opacity"
          >
            {renderInline(label, key, depth + 1)}
          </a>
        );
      } else {
        nodes.push(label);
      }
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export default function MarkdownContent({
  content,
  allowBlobImages = false,
}: MarkdownContentProps) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push(
        <div
          key={`block-${blockKey++}`}
          className="my-8 border border-zinc-200 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-950"
        >
          {lang && (
            <div className="border-b border-zinc-200 dark:border-zinc-800 px-4 py-1.5 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              {lang}
            </div>
          )}
          <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-zinc-800 dark:text-zinc-200">
            <code>{codeLines.join("\n")}</code>
          </pre>
        </div>
      );
      continue;
    }

    // Headings (map # and ## to h2 so page keeps a single h1)
    if (trimmed.startsWith("### ")) {
      blocks.push(
        <h3
          key={`block-${blockKey++}`}
          className="pt-4 font-serif text-xl md:text-2xl leading-snug tracking-tight text-black dark:text-white"
        >
          {renderInline(trimmed.slice(4), `h3-${blockKey}`)}
        </h3>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith("## ") || trimmed.startsWith("# ")) {
      const text = trimmed.startsWith("## ") ? trimmed.slice(3) : trimmed.slice(2);
      blocks.push(
        <h2
          key={`block-${blockKey++}`}
          className="pt-6 pb-2 border-b border-zinc-200 dark:border-zinc-800 font-serif text-2xl md:text-3xl leading-snug tracking-tight text-black dark:text-white"
        >
          {renderInline(text, `h2-${blockKey}`)}
        </h2>
      );
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <blockquote
          key={`block-${blockKey++}`}
          className="border-l-2 border-black dark:border-white pl-5 py-1 italic text-zinc-600 dark:text-zinc-400"
        >
          {renderInline(quoteLines.join(" "), `bq-${blockKey}`)}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul
          key={`block-${blockKey++}`}
          className="list-disc pl-6 space-y-2 marker:text-zinc-400 dark:marker:text-zinc-600"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `ul-${blockKey}-${idx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol
          key={`block-${blockKey++}`}
          className="list-decimal pl-6 space-y-2 marker:font-mono marker:text-xs marker:text-zinc-500"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, `ol-${blockKey}-${idx}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // GFM pipe table
    if (
      trimmed.startsWith("|") &&
      trimmed.endsWith("|") &&
      i + 1 < lines.length &&
      /^\|?[\s:-]+\|[\s|:-]+\|?$/.test(lines[i + 1].trim())
    ) {
      const parseRow = (row: string) =>
        row
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((cell) => cell.trim());

      const headers = parseRow(trimmed);
      i += 2; // skip header & separator row
      const bodyRows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|") && lines[i].trim().endsWith("|")) {
        bodyRows.push(parseRow(lines[i].trim()));
        i++;
      }

      const tableKey = blockKey++;
      blocks.push(
        <div
          key={`block-${tableKey}`}
          className="my-8 overflow-x-auto border border-zinc-200 dark:border-zinc-800"
        >
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-zinc-200 dark:border-zinc-800 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              <tr>
                {headers.map((cell, ci) => (
                  <th key={ci} className="px-4 py-3 font-semibold whitespace-nowrap">
                    {renderInline(cell, `th-${tableKey}-${ci}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {bodyRows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-4 py-3 align-top">
                      {renderInline(cell, `td-${tableKey}-${ri}-${ci}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Standalone image: ![alt](url)
    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (imgMatch) {
      const alt = imgMatch[1].trim() || "Article image";
      const rawSrc = imgMatch[2].trim();
      const src = resolveAssetUrl(rawSrc);
      if (src && isSafeImageSrc(src, allowBlobImages)) {
        const key = blockKey++;
        const isBlob = src.startsWith("blob:");
        const imgNode = (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={src}
            alt={alt}
            loading="lazy"
            className="mx-auto max-h-[600px] w-auto max-w-full object-contain"
          />
        );
        blocks.push(
          <figure key={`block-${key}`} className="my-8 space-y-2">
            {isBlob ? (
              <div className="block overflow-hidden border border-dashed border-zinc-400 bg-zinc-100 dark:border-zinc-600 dark:bg-zinc-950">
                {imgNode}
              </div>
            ) : (
              <a
                href={src}
                target="_blank"
                rel="noopener noreferrer"
                className="block overflow-hidden border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950"
              >
                {imgNode}
              </a>
            )}
            {(imgMatch[1].trim() || isBlob) && (
              <figcaption className="text-center font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                {imgMatch[1].trim()}
                {isBlob ? (imgMatch[1].trim() ? " · pending upload" : "Pending upload (uploads on save)") : ""}
              </figcaption>
            )}
          </figure>
        );
      }
      i++;
      continue;
    }

    // Paragraph (join consecutive plain lines until blank line or block marker)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith("> ") &&
      !/^!\[[^\]]*\]\([^)\s]+\)$/.test(lines[i].trim()) &&
      !(lines[i].trim().startsWith("|") && lines[i].trim().endsWith("|")) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push(
      <p key={`block-${blockKey++}`}>{renderInline(paraLines.join(" "), `p-${blockKey}`)}</p>
    );
  }

  return (
    <article className="space-y-6 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
      {blocks}
    </article>
  );
}
