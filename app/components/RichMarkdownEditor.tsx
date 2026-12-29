"use client";

import { useRef, useState } from "react";
import MarkdownContent from "./MarkdownContent";

interface RichMarkdownEditorProps {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  required?: boolean;
  rows?: number;
}

export default function RichMarkdownEditor({
  value,
  onChange,
  placeholder = "Write your article using Markdown or the toolbar above...",
  required = false,
  rows = 12,
}: RichMarkdownEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [mode, setMode] = useState<"write" | "preview">("write");

  const applyEdit = (
    transform: (
      selected: string,
      before: string,
      after: string
    ) => { replacement: string; selectStartOffset: number; selectEndOffset: number }
  ) => {
    const el = textareaRef.current;
    if (!el) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const before = value.slice(0, start);
    const selected = value.slice(start, end);
    const after = value.slice(end);

    const { replacement, selectStartOffset, selectEndOffset } = transform(
      selected,
      before,
      after
    );

    const next = before + replacement + after;
    onChange(next);

    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + selectStartOffset, start + selectEndOffset);
    });
  };

  const wrapInline = (prefix: string, suffix: string, fallback: string) => {
    applyEdit((selected) => {
      const content = selected || fallback;
      const replacement = `${prefix}${content}${suffix}`;
      return {
        replacement,
        selectStartOffset: prefix.length,
        selectEndOffset: prefix.length + content.length,
      };
    });
  };

  const prefixLines = (prefix: string, fallback: string, numbered = false) => {
    applyEdit((selected, before) => {
      const needsLeadingNewline = before.length > 0 && !before.endsWith("\n");
      const lead = needsLeadingNewline ? "\n" : "";
      const raw = selected || fallback;
      const lines = raw.split("\n");
      const formatted = lines
        .map((line, idx) => (numbered ? `${idx + 1}. ${line}` : `${prefix}${line}`))
        .join("\n");
      const replacement = `${lead}${formatted}`;
      return {
        replacement,
        selectStartOffset: lead.length,
        selectEndOffset: replacement.length,
      };
    });
  };

  const insertHeading = (level: 2 | 3) => {
    const hashes = level === 2 ? "## " : "### ";
    const fallback = level === 2 ? "Section Heading" : "Subheading";
    applyEdit((selected, before) => {
      const lead = before.length === 0 ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
      const content = (selected || fallback).replace(/^#+\s*/, "");
      const replacement = `${lead}${hashes}${content}`;
      return {
        replacement,
        selectStartOffset: lead.length + hashes.length,
        selectEndOffset: replacement.length,
      };
    });
  };

  const insertCodeBlock = () => {
    applyEdit((selected, before) => {
      const lead = before.length === 0 ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
      const body = selected || "// code here";
      const header = "```ts\n";
      const footer = "\n```";
      const replacement = `${lead}${header}${body}${footer}`;
      return {
        replacement,
        selectStartOffset: lead.length + header.length,
        selectEndOffset: lead.length + header.length + body.length,
      };
    });
  };

  const insertLink = () => {
    applyEdit((selected) => {
      const label = selected || "link text";
      const url = "https://";
      const replacement = `[${label}](${url})`;
      return {
        replacement,
        selectStartOffset: label.length + 3,
        selectEndOffset: label.length + 3 + url.length,
      };
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const key = e.key.toLowerCase();
    if (key === "b") {
      e.preventDefault();
      wrapInline("**", "**", "bold text");
    } else if (key === "i") {
      e.preventDefault();
      wrapInline("*", "*", "italic text");
    } else if (key === "k") {
      e.preventDefault();
      insertLink();
    }
  };

  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;
  const estMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const toolbarBtnClass =
    "border border-zinc-300 dark:border-zinc-700 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-700 dark:text-zinc-300 hover:border-black hover:text-black dark:hover:border-white dark:hover:text-white transition-colors cursor-pointer shrink-0";

  return (
    <div className="w-full min-w-0 border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black focus-within:border-black dark:focus-within:border-white transition-colors">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={mode === "preview"}
            onClick={() => insertHeading(2)}
            title="Heading 2"
            className={`${toolbarBtnClass} disabled:opacity-40`}
          >
            H2
          </button>
          <button
            type="button"
            disabled={mode === "preview"}
            onClick={() => insertHeading(3)}
            title="Heading 3"
            className={`${toolbarBtnClass} disabled:opacity-40`}
          >
            H3
          </button>
          <button
            type="button"
            disabled={mode === "preview"}
            onClick={() => wrapInline("**", "**", "bold text")}
            title="Bold (Ctrl+B)"
            className={`${toolbarBtnClass} font-bold disabled:opacity-40`}
          >
            B
          </button>
          <button
            type="button"
            disabled={mode === "preview"}
            onClick={() => wrapInline("*", "*", "italic text")}
            title="Italic (Ctrl+I)"
            className={`${toolbarBtnClass} italic disabled:opacity-40`}
          >
            I
          </button>
          <button
            type="button"
            disabled={mode === "preview"}
            onClick={() => wrapInline("`", "`", "code")}
            title="Inline code"
            className={`${toolbarBtnClass} disabled:opacity-40`}
          >
            {"`code`"}
          </button>
          <button
            type="button"
            disabled={mode === "preview"}
            onClick={insertCodeBlock}
            title="Code block"
            className={`${toolbarBtnClass} disabled:opacity-40`}
          >
            {"</>"}
          </button>
          <button
            type="button"
            disabled={mode === "preview"}
            onClick={() => prefixLines("> ", "Quote text")}
            title="Blockquote"
            className={`${toolbarBtnClass} disabled:opacity-40`}
          >
            Quote
          </button>
          <button
            type="button"
            disabled={mode === "preview"}
            onClick={() => prefixLines("- ", "List item")}
            title="Bullet list"
            className={`${toolbarBtnClass} disabled:opacity-40`}
          >
            List
          </button>
          <button
            type="button"
            disabled={mode === "preview"}
            onClick={() => prefixLines("", "First item", true)}
            title="Numbered list"
            className={`${toolbarBtnClass} disabled:opacity-40`}
          >
            1.
          </button>
          <button
            type="button"
            disabled={mode === "preview"}
            onClick={insertLink}
            title="Link (Ctrl+K)"
            className={`${toolbarBtnClass} disabled:opacity-40`}
          >
            Link
          </button>
        </div>

        <div className="inline-flex border border-zinc-300 dark:border-zinc-700 shrink-0" role="group" aria-label="Editor mode">
          <button
            type="button"
            aria-pressed={mode === "write"}
            onClick={() => setMode("write")}
            className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest cursor-pointer transition-colors ${
              mode === "write"
                ? "bg-black text-white dark:bg-white dark:text-black"
                : "text-zinc-500 hover:text-black dark:hover:text-white"
            }`}
          >
            Write
          </button>
          <button
            type="button"
            aria-pressed={mode === "preview"}
            onClick={() => setMode("preview")}
            className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest cursor-pointer transition-colors ${
              mode === "preview"
                ? "bg-black text-white dark:bg-white dark:text-black"
                : "text-zinc-500 hover:text-black dark:hover:text-white"
            }`}
          >
            Preview
          </button>
        </div>
      </div>

      {/* Body */}
      {mode === "write" ? (
        <textarea
          ref={textareaRef}
          data-rich-editor="true"
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={rows}
          className="w-full min-w-0 resize-y bg-transparent px-4 py-3 font-mono text-xs md:text-sm leading-relaxed text-black dark:text-white placeholder:text-zinc-400 focus:outline-none"
        />
      ) : (
        <div className="min-h-[240px] max-h-[520px] overflow-y-auto px-5 py-4 bg-zinc-50 dark:bg-black">
          {value.trim() ? (
            <MarkdownContent content={value} />
          ) : (
            <p className="font-mono text-xs uppercase tracking-widest text-zinc-400">
              Nothing to preview yet.
            </p>
          )}
        </div>
      )}

      {/* Footer metadata bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 dark:border-zinc-800 px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
        <span>Markdown · Ctrl+B / Ctrl+I / Ctrl+K</span>
        <span className="tabular-nums">
          {wordCount} words · ~{estMinutes} min read
        </span>
      </div>
    </div>
  );
}
