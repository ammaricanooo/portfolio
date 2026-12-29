import type { Metadata } from "next";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import TransitionLink from "../../components/TransitionLink";
import Arrow from "../../components/Arrow";
import PageReveal from "../../components/PageReveal";
import SplitText from "../../components/SplitText";
import ScrambleText from "../../components/ScrambleText";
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
    path: "/openhire",
    title: isId ? "Terbuka Untuk Peluang" : "Open for Hire",
    description: isId
      ? "Ketersediaan kerja, peran pilihan, dan stack utama Ammar Abdul Malik untuk proyek freelance, remote, maupun posisi Full-Stack / Backend Engineer."
      : "Availability, target roles, and core stack of Ammar Abdul Malik for freelance builds, remote work, and Full-Stack / Backend Engineer roles.",
    ogLabel: "OpenHire",
    ogSubtitle: "Full-Stack · Backend · Next.js · Laravel",
  });
}

export default async function OpenHirePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const isId = lang === "id";
  const profile = await getProfileSetting();

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white">
      <Header activePage="openhire" />
      <main className="mx-auto max-w-5xl px-6 pt-28 pb-24 md:px-16 md:pt-[clamp(7.5rem,17vh,11.5rem)]">
        <PageReveal>
        <p data-reveal="fade" className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-6">
          <ScrambleText text="/OpenHire" playOnMount playOnHover={false} />
        </p>
        <SplitText
          as="h1"
          text={isId ? "Terbuka Untuk Peluang" : "Open for Hire"}
          className="font-serif text-[clamp(2.75rem,8vw,6rem)] uppercase leading-none tracking-tight"
        />
        <p data-reveal="blur" className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
          {isId
            ? "Saat ini terbuka untuk kolaborasi proyek, freelance, magang lanjutan, maupun posisi Junior Full-Stack / Backend Software Engineer."
            : "Currently open to project collaborations, freelance builds, internships, and Junior Full-Stack / Backend Software Engineer roles."}
        </p>

        <div data-reveal-group className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              label: isId ? "Peran Pilihan" : "Target Roles",
              items: ["Full-Stack Web Developer", "Backend / API Engineer", "Frontend Next.js Developer"],
            },
            {
              label: isId ? "Mode Kerja" : "Work Setup",
              items: [
                isId ? "Remote (Indonesia & Global)" : "Remote (Indonesia & Global)",
                isId ? "Hybrid / On-site: Bogor & Jakarta" : "Hybrid / On-site: Bogor & Jakarta",
                isId ? "Project-based / Contract" : "Project-based / Contract",
              ],
            },
            {
              label: isId ? "Stack Utama" : "Core Stack",
              items: ["Next.js · TypeScript · React", "Laravel · PHP · Node.js · Go", "PostgreSQL · MySQL · Supabase"],
            },
          ].map((col) => (
            <div key={col.label} className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black p-6 space-y-4">
              <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                {col.label}
              </p>
              <ul className="space-y-2 text-sm">
                {col.items.map((item) => (
                  <li key={item} className="border-b border-zinc-100 dark:border-zinc-900 pb-2 last:border-0">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div data-reveal="scale" className="mt-12 border border-black dark:border-white bg-zinc-50 dark:bg-black p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">
              {profile.available
                ? isId
                  ? profile.availability_id
                  : profile.availability_en
                : isId
                  ? "Saat ini belum membuka peran baru"
                  : "Currently not open to new roles"}
            </p>
            <h2 className="mt-2 font-serif text-2xl md:text-3xl uppercase">
              {profile.available
                ? isId
                  ? "Mari Diskusikan Peran atau Proyek"
                  : "Let's Discuss a Role or Project"
                : isId
                  ? "Tetap Terhubung untuk Kolaborasi Mendatang"
                  : "Stay in Touch for Future Opportunities"}
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <TransitionLink
              href={`/${lang}/contact`}
              className="inline-flex items-center gap-2 bg-black dark:bg-white text-white dark:text-black px-6 py-3 font-mono text-[11px] uppercase tracking-widest"
            >
              <span>{isId ? "Kirim Pesan" : "Contact Form"}</span>
              <Arrow size="xs" direction="right" />
            </TransitionLink>
            <TransitionLink
              href={`/${lang}/cv`}
              className="inline-flex items-center gap-2 border border-zinc-300 dark:border-zinc-700 px-6 py-3 font-mono text-[11px] uppercase tracking-widest hover:border-black dark:hover:border-white"
            >
              <span>CV</span>
            </TransitionLink>
          </div>
        </div>
        </PageReveal>
      </main>
      <Footer />
    </div>
  );
}
