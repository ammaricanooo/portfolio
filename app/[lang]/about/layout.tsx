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
    path: "/about",
    title: isId ? "Tentang" : "About",
    description: isId
      ? "Mengenal Ammar Abdul Malik — Software Engineer asal Bogor, Indonesia dengan keahlian pengembangan web full-stack, Laravel, Next.js, dan arsitektur backend."
      : "Learn about Ammar Abdul Malik — Software Engineer based in Bogor, Indonesia specializing in full-stack web development, Laravel, Next.js, and backend architecture.",
    type: "profile",
    ogLabel: isId ? "Profil" : "About",
    ogSubtitle: isId
      ? "Software Engineer · Pengalaman, Pendidikan, Sertifikat & Skill"
      : "Software Engineer · Experience, Education, Certificates & Stack",
  });
}

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
