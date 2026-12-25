import type { Metadata } from "next";
import CvClient from "../../components/CvClient";
import {
  getCertificates,
  getExperiences,
  getProfileSetting,
  getProjects,
} from "../../lib/portfolioData";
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
    path: "/cv",
    title: "CV / Resume",
    description: isId
      ? "Curriculum Vitae terbaru Ammar Abdul Malik — pengalaman, kepemimpinan, proyek pilihan, dan sertifikat."
      : "Printable Curriculum Vitae of Ammar Abdul Malik — experience, leadership, selected projects, and certificates.",
    type: "profile",
    ogLabel: "Curriculum Vitae",
    ogSubtitle: "Ammar Abdul Malik · Software Engineer",
  });
}

export default async function CvPage() {
  const [profile, experiences, projects, certificates] = await Promise.all([
    getProfileSetting(),
    getExperiences(),
    getProjects(),
    getCertificates(),
  ]);

  return (
    <CvClient
      profile={profile}
      experiences={experiences}
      projects={projects}
      certificates={certificates}
    />
  );
}
