import AboutClient from "../../components/AboutClient";
import {
  getAwards,
  getCertificates,
  getEducation,
  getExperiences,
  getProfileSetting,
} from "../../lib/portfolioData";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [profile, experiences, education, awards, certificates] = await Promise.all([
    getProfileSetting(),
    getExperiences(),
    getEducation(),
    getAwards(),
    getCertificates(),
  ]);

  return (
    <AboutClient
      profile={profile}
      experiences={experiences}
      education={education}
      awards={awards}
      certificates={certificates}
    />
  );
}
