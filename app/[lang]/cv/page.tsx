import type { Metadata } from "next";
import CvClient from "../../components/CvClient";
import {
  getAwards,
  getCertificates,
  getEducation,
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
      ? "Curriculum Vitae ATS-friendly terbaru Ammar Abdul Malik. Unduh PDF asli berisi pengalaman, pendidikan, proyek pilihan, penghargaan, dan sertifikat."
      : "ATS-friendly Curriculum Vitae of Ammar Abdul Malik. Download native PDF covering experience, education, projects, awards, and certificates.",
    type: "profile",
    ogLabel: "Curriculum Vitae",
    ogSubtitle: "Ammar Abdul Malik · Software Engineer",
  });
}

export default async function CvPage() {
  const [profile, experiences, education, projects, awards, certificates] =
    await Promise.all([
      getProfileSetting(),
      getExperiences(),
      getEducation(),
      getProjects(),
      getAwards(),
      getCertificates(),
    ]);

  return (
    <CvClient
      profile={profile}
      experiences={experiences}
      education={education}
      projects={projects}
      awards={awards}
      certificates={certificates}
    />
  );
}
