import { NextResponse } from "next/server";
import { generateAtsCvPdf } from "../../../lib/atsPdf";
import {
  getAwards,
  getCertificates,
  getEducation,
  getExperiences,
  getProfileSetting,
  getProjects,
} from "../../../lib/portfolioData";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang") === "id" ? "id" : "en";
  const download = searchParams.get("download") === "1";

  try {
    const [profile, experiences, education, projects, awards, certificates] =
      await Promise.all([
        getProfileSetting(),
        getExperiences(),
        getEducation(),
        getProjects(),
        getAwards(),
        getCertificates(),
      ]);

    const pdfBytes = await generateAtsCvPdf({
      lang,
      profile,
      experiences,
      education,
      projects,
      awards,
      certificates,
    });

    const filename = `CV-Ammar-Abdul-Malik-${lang.toUpperCase()}.pdf`;
    const disposition = download ? "attachment" : "inline";

    return new Response(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${disposition}; filename="${filename}"`,
        "Cache-Control": "no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("[cv/pdf] Failed to generate ATS CV PDF:", err);
    return NextResponse.json(
      { error: "Unable to generate CV PDF right now." },
      { status: 500 }
    );
  }
}
