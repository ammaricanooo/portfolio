import type { Metadata } from "next";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import PageReveal from "../../components/PageReveal";
import SplitText from "../../components/SplitText";
import ScrambleText from "../../components/ScrambleText";
import { getChangelog } from "../../lib/portfolioData";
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
    path: "/changelog",
    title: isId ? "Catatan Rilis" : "Changelog",
    description: isId
      ? "Riwayat pembaruan fitur, desain, dan penyempurnaan pada portofolio ammaricano.id."
      : "History of feature updates, redesigns, and improvements on ammaricano.id.",
    ogLabel: "Changelog",
    ogSubtitle: isId ? "Riwayat Pembaruan Website" : "Site Patch Notes & Updates",
  });
}

export default async function ChangelogPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const isId = lang === "id";
  const entries = await getChangelog();

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white">
      <Header activePage="changelog" />
      <main className="mx-auto max-w-4xl px-6 pt-[18vh] pb-24">
        <PageReveal>
        <p data-reveal="fade" className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-6">
          <ScrambleText text="/Changelog" playOnMount />
        </p>
        <SplitText
          as="h1"
          text={isId ? "Catatan Rilis" : "Patch Notes"}
          className="font-serif text-[clamp(2.5rem,7vw,5.5rem)] uppercase leading-none tracking-tight mb-4"
        />
        <p data-reveal="blur" className="font-mono text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-12">
          {isId
            ? "Riwayat pembaruan fitur, desain, dan infrastruktur portofolio."
            : "History of feature updates, redesigns, and infrastructure changes."}
        </p>

        <div data-reveal="line" className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />
        <div data-reveal-group className="divide-y divide-zinc-200 dark:divide-zinc-800 border-b border-zinc-200 dark:border-zinc-800">
          {entries.map((entry) => (
            <article key={entry.id} className="py-8 grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-3 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                <p className="font-semibold text-black dark:text-white">
                  <ScrambleText text={entry.version} />
                </p>
                <p className="mt-1 tabular-nums">{entry.released_at}</p>
              </div>
              <div className="md:col-span-9 space-y-3">
                <h2 className="font-serif text-2xl uppercase">
                  {isId ? entry.title_id : entry.title_en}
                </h2>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                  {(isId ? entry.changes_id : entry.changes_en).map((change) => (
                    <li key={change}>{change}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
        </PageReveal>
      </main>
      <Footer />
    </div>
  );
}
