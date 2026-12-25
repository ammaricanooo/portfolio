import WorkClient from "../../components/WorkClient";
import { getProfileSetting, getProjects } from "../../lib/portfolioData";

export const dynamic = "force-dynamic";

export default async function WorkPage() {
  const [projects, profile] = await Promise.all([
    getProjects(),
    getProfileSetting(),
  ]);

  return <WorkClient projects={projects} contactEmail={profile.email} />;
}
