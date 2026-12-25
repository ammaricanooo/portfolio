import type { Metadata } from "next";
import { buildPageMetadata } from "../../lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const isId = lang === "id";

  return buildPageMetadata({
    lang,
    path: "/work",
    title: isId ? "Karya & Proyek" : "Work & Projects",
    description: isId
      ? "Daftar proyek dan karya pilihan Ammar Abdul Malik — sistem web full-stack, arsitektur backend, dan aplikasi digital modern."
      : "Selected projects by Ammar Abdul Malik — full-stack web applications, backend architectures, and modern digital products.",
    ogLabel: isId ? "Proyek" : "Work Index",
    ogSubtitle: isId
      ? "Kumpulan Aplikasi Web, Backend & Open Source"
      : "Selected Web Systems, Backends & Open Source",
  });
}

export default function WorkLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
