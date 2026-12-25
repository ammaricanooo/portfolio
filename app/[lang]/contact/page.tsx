import type { Metadata } from "next";
import ContactClient from "../../components/ContactClient";
import { getProfileSetting } from "../../lib/portfolioData";
import { buildPageMetadata } from "../../lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const isId = lang === "id";

  return buildPageMetadata({
    lang,
    path: "/contact",
    title: isId ? "Kontak" : "Contact",
    description: isId
      ? "Hubungi Ammar Abdul Malik untuk kolaborasi proyek web, freelance, magang, atau pertanyaan teknis."
      : "Get in touch with Ammar Abdul Malik for web engineering collaborations, freelance builds, or technical inquiries.",
    ogLabel: "Contact",
    ogSubtitle: isId ? "Kolaborasi & Diskusi Proyek" : "Project Inquiries & Collaboration",
  });
}

export default async function ContactPage() {
  const profile = await getProfileSetting();
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

  return <ContactClient profile={profile} turnstileSiteKey={turnstileSiteKey} />;
}
