"use client";

import Link from "next/link";
import { AdminPageHeader } from "./AdminFormUi";
import { useCurrentLang } from "../../lib/useCurrentLang";

export interface AdminStats {
  unreadMessages: number;
  totalMessages: number;
  projects: number;
  publishedPosts: number;
  draftPosts: number;
  certificates: number;
  experiences: number;
  education: number;
  awards: number;
  changelog: number;
  guestbook: number;
}

export default function AdminOverview({ stats }: { stats: AdminStats }) {
  const lang = useCurrentLang();
  const base = `/${lang}/admin`;
  const isId = lang === "id";

  const cards = [
    {
      label: isId ? "Pesan Belum Dibaca" : "Unread Inbox",
      value: stats.unreadMessages,
      meta: `${stats.totalMessages} total`,
      href: `${base}/messages`,
    },
    {
      label: isId ? "Proyek" : "Projects",
      value: stats.projects,
      meta: isId ? "Kelola katalog & detail" : "Portfolio & case studies",
      href: `${base}/projects`,
    },
    {
      label: "Blog",
      value: stats.publishedPosts,
      meta: `${stats.draftPosts} ${isId ? "draf" : "drafts"}`,
      href: `${base}/blog`,
    },
    {
      label: isId ? "Sertifikat" : "Certificates",
      value: stats.certificates,
      meta: "PDF / PNG / R2",
      href: `${base}/certificates`,
    },
    {
      label: isId ? "Linimasa" : "Timeline",
      value: stats.experiences,
      meta: isId ? "Pengalaman & pelatihan" : "Experience & leadership",
      href: `${base}/experiences`,
    },
    {
      label: isId ? "Pendidikan" : "Education",
      value: stats.education,
      meta: isId ? "Riwayat studi" : "Academic records",
      href: `${base}/education`,
    },
    {
      label: isId ? "Penghargaan" : "Awards",
      value: stats.awards,
      meta: isId ? "Prestasi & speaker" : "Honors & recognition",
      href: `${base}/awards`,
    },
    {
      label: isId ? "Buku Tamu" : "Guestbook",
      value: stats.guestbook,
      meta: isId ? "Moderasi komentar" : "Moderation & pins",
      href: `${base}/guestbook`,
    },
    {
      label: "Changelog",
      value: stats.changelog,
      meta: isId ? "Catatan rilis" : "Patch notes",
      href: `${base}/changelog`,
    },
  ];

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="/Admin · Overview"
        title={isId ? "Ringkasan" : "Overview"}
        description={
          isId
            ? "Pilih modul dari sidebar untuk mengelola konten, moderasi, atau pengaturan profil."
            : "Select a section from the sidebar to manage content, moderation, or profile settings."
        }
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              href={`${base}/blog`}
              className="border border-black bg-black px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-white transition-opacity hover:opacity-85 dark:border-white dark:bg-white dark:text-black"
            >
              {isId ? "Tulis Artikel" : "Write Post"}
            </Link>
            <Link
              href={`${base}/projects`}
              className="border border-zinc-300 px-4 py-2 font-mono text-[10px] uppercase tracking-widest transition-colors hover:border-black dark:border-zinc-700 dark:hover:border-white"
            >
              {isId ? "Kelola Proyek" : "Manage Projects"}
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="group border border-zinc-200 bg-zinc-50 p-6 transition-colors hover:border-black dark:border-zinc-800 dark:bg-black dark:hover:border-white"
          >
            <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              {card.label}
            </p>
            <p className="mt-3 font-serif text-4xl leading-none tabular-nums">
              {card.value}
            </p>
            <p className="mt-3 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
              {card.meta}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
