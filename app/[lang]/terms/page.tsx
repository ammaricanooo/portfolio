import type { Metadata } from "next";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import PageReveal from "../../components/PageReveal";
import ReadingProgress from "../../components/ReadingProgress";
import SplitText from "../../components/SplitText";
import ScrambleText from "../../components/ScrambleText";
import LegalToc from "../../components/LegalToc";
import TransitionLink from "../../components/TransitionLink";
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
    path: "/terms",
    title: isId ? "Ketentuan Penggunaan" : "Terms of Use",
    description: isId
      ? "Ketentuan penggunaan lengkap mengenai hak cipta, etika interaksi, endpoint API/RSS, batasan tanggung jawab, dan hukum yang berlaku di ammaricano.id."
      : "Comprehensive terms of use covering intellectual property, guestbook conduct, public feeds/endpoints, disclaimers, and governing law on ammaricano.id.",
    ogLabel: "Legal · Terms",
    ogSubtitle: "ammaricano.id",
  });
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const isId = lang === "id";

  const toc = isId
    ? [
        { id: "acceptance", label: "Penerimaan Ketentuan" },
        { id: "ip", label: "Kekayaan Intelektual" },
        { id: "conduct", label: "Penggunaan yang Wajar" },
        { id: "ugc", label: "Konten Pengguna & Moderasi" },
        { id: "endpoints", label: "API, RSS & Markdown" },
        { id: "external", label: "Tautan Pihak Ketiga" },
        { id: "disclaimer", label: "Penafian & Batasan" },
        { id: "changes", label: "Ketersediaan & Perubahan" },
        { id: "law", label: "Hukum yang Berlaku" },
        { id: "contact", label: "Kontak Legal" },
      ]
    : [
        { id: "acceptance", label: "Acceptance of Terms" },
        { id: "ip", label: "Intellectual Property" },
        { id: "conduct", label: "Acceptable Use" },
        { id: "ugc", label: "User Content & Moderation" },
        { id: "endpoints", label: "API, RSS & Markdown" },
        { id: "external", label: "External Links" },
        { id: "disclaimer", label: "Disclaimers & Liability" },
        { id: "changes", label: "Availability & Changes" },
        { id: "law", label: "Governing Law" },
        { id: "contact", label: "Contact" },
      ];

  const sections = isId
    ? [
        {
          id: "acceptance",
          title: "Penerimaan Ketentuan",
          paragraphs: [
            "Dengan mengakses, menelusuri, atau berinteraksi dengan ammaricano.id, Anda menyetujui untuk terikat oleh Ketentuan Penggunaan ini beserta Kebijakan Privasi yang berlaku. Jika Anda tidak menyetujui bagian mana pun, mohon hentikan penggunaan situs ini.",
          ],
        },
        {
          id: "ip",
          title: "Hak Kekayaan Intelektual",
          paragraphs: [
            "Seluruh teks asli, artikel blog, tata letak visual, desain antarmuka, studi kasus proyek, dan materi media di ammaricano.id merupakan milik Ammar Abdul Malik kecuali dinyatakan lain atau diberi atribusi kepada pemilik aslinya.",
            "Anda diperbolehkan membagikan tautan atau mengutip bagian singkat dari tulisan dengan mencantumkan atribusi yang jelas ke ammaricano.id. Dilarang menggandakan keseluruhan situs, memperjualbelikan konten, atau mengklaim karya yang ditampilkan sebagai milik sendiri tanpa izin tertulis.",
          ],
        },
        {
          id: "conduct",
          title: "Penggunaan yang Wajar",
          paragraphs: [
            "Anda setuju menggunakan fitur situs (termasuk formulir Kontak dan Buku Tamu) secara bertanggung jawab dan sah. Aktivitas yang dilarang meliputi pengiriman spam, phishing, konten berbahaya, upaya eksploitasi kerentanan keamanan, scraping agresif yang mengganggu ketersediaan layanan, maupun penyamaran identitas.",
          ],
        },
        {
          id: "ugc",
          title: "Konten Pengguna & Hak Moderasi",
          paragraphs: [
            "Dengan mengirim pesan ke Buku Tamu, Anda menyatakan bahwa pesan tersebut tidak melanggar hukum, tidak mengandung ujaran kebencian, pelecehan, atau materi berhak cipta milik pihak ketiga tanpa izin.",
            "Pengelola berhak menyembunyikan, mengedit format tampilan bila diperlukan, atau menghapus entri Buku Tamu serta mengabaikan kiriman formulir kontak yang melanggar ketentuan tanpa pemberitahuan sebelumnya.",
          ],
        },
        {
          id: "endpoints",
          title: "Endpoint Publik: API, RSS & Markdown",
          paragraphs: [
            "Situs ini menyediakan endpoint baca-saja seperti /feed.xml (RSS 2.0), /llms.txt, /llms-full.txt, /sitemap.xml, dan keluaran Markdown untuk memudahkan pembaca, feed reader, serta indeksasi yang wajar.",
            "Akses otomatis diperbolehkan selama mematuhi batas laju permintaan yang sopan dan tidak membebani infrastruktur situs. Endpoint dapat diubah atau dihentikan sewaktu-waktu tanpa kewajiban pemberitahuan khusus.",
          ],
        },
        {
          id: "external",
          title: "Tautan Eksternal",
          paragraphs: [
            "Halaman proyek, artikel, dan footer dapat mengarahkan Anda ke layanan pihak ketiga (seperti GitHub, Medium, Saweria, atau situs demo klien). Tautan tersebut disediakan demi kemudahan referensi dan berada di luar kendali maupun jaminan kami.",
          ],
        },
        {
          id: "disclaimer",
          title: "Penafian & Batasan Tanggung Jawab",
          paragraphs: [
            "Seluruh informasi, cuplikan kode, serta artikel teknis disediakan sebagaimana adanya (\"as is\") untuk tujuan portofolio dan berbagi pengetahuan tanpa jaminan kelengkapan atau kesesuaian mutlak untuk kebutuhan produksi Anda.",
            "Sejauh diizinkan oleh hukum yang berlaku, pemilik situs tidak bertanggung jawab atas kerugian langsung maupun tidak langsung yang timbul dari penggunaan situs ini, penghentian sementara layanan, atau ketergantungan pada contoh kode dan tautan eksternal.",
          ],
        },
        {
          id: "changes",
          title: "Ketersediaan & Perubahan Ketentuan",
          paragraphs: [
            "Kami dapat memperbarui fitur, memperbaiki bug, mengarsipkan proyek lama, atau memperbarui Ketentuan Penggunaan ini sewaktu-waktu. Tanggal revisi terakhir akan selalu tercantum di bagian atas halaman.",
          ],
        },
        {
          id: "law",
          title: "Hukum yang Berlaku",
          paragraphs: [
            "Ketentuan Penggunaan ini diatur dan ditafsirkan berdasarkan hukum Negara Republik Indonesia, tanpa mengesampingkan ketentuan perlindungan konsumen atau data pribadi yang berlaku.",
          ],
        },
      ]
    : [
        {
          id: "acceptance",
          title: "Acceptance of Terms",
          paragraphs: [
            "By accessing, browsing, or interacting with ammaricano.id, you agree to be bound by these Terms of Use and our accompanying Privacy Policy. If you do not agree with any part of these terms, please discontinue use of the site.",
          ],
        },
        {
          id: "ip",
          title: "Intellectual Property",
          paragraphs: [
            "All original copy, blog articles, visual layouts, interface designs, project case studies, and custom media on ammaricano.id belong to Ammar Abdul Malik unless explicitly credited otherwise.",
            "You may share links or quote brief excerpts from articles with clear attribution back to ammaricano.id. Reproducing the entire website, reselling content, or misrepresenting featured work as your own without written permission is prohibited.",
          ],
        },
        {
          id: "conduct",
          title: "Acceptable Use",
          paragraphs: [
            "You agree to use site features — including the Contact form and Guestbook — lawfully and respectfully. Prohibited behavior includes spam, phishing, malicious payloads, unauthorized vulnerability testing, aggressive scraping that degrades availability, and impersonation.",
          ],
        },
        {
          id: "ugc",
          title: "User Submissions & Moderation",
          paragraphs: [
            "By posting to the Guestbook, you confirm that your message is lawful, respectful, free of harassment or hate speech, and does not infringe third-party rights.",
            "Moderators reserve the right to hide or remove Guestbook entries and discard abusive contact submissions at their discretion without prior notice.",
          ],
        },
        {
          id: "endpoints",
          title: "Public Endpoints: API, RSS & Markdown",
          paragraphs: [
            "This site provides read-only public endpoints such as /feed.xml (RSS 2.0), /llms.txt, /llms-full.txt, /sitemap.xml, and Markdown exports to support feed readers, accessibility, and fair indexing.",
            "Automated consumption is welcome at polite request rates that do not strain site resources. Endpoint formats and availability may evolve over time.",
          ],
        },
        {
          id: "external",
          title: "External Links",
          paragraphs: [
            "Project cards, articles, and footer directories link to third-party platforms (such as GitHub, Medium, Saweria, and external live demos). Those websites operate independently outside our control or endorsement.",
          ],
        },
        {
          id: "disclaimer",
          title: "Disclaimers & Limitation of Liability",
          paragraphs: [
            "All content, code snippets, and engineering notes are provided \"as is\" for informational and portfolio purposes, without warranties of completeness or fitness for any specific production workload.",
            "To the fullest extent permitted by applicable law, the site owner shall not be liable for any direct or indirect damages arising from use of the site, temporary downtime, reliance on sample code, or external links.",
          ],
        },
        {
          id: "changes",
          title: "Availability & Modifications",
          paragraphs: [
            "Features may be added, modified, archived, or retired at any time, and these Terms of Use may be updated periodically. The latest revision date is always displayed at the top of this page.",
          ],
        },
        {
          id: "law",
          title: "Governing Law",
          paragraphs: [
            "These Terms of Use are governed by and construed in accordance with the laws of the Republic of Indonesia, without overriding applicable statutory rights.",
          ],
        },
      ];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white overflow-x-clip">
      <ReadingProgress />
      <Header activePage="terms" />

      <main className="mx-auto max-w-6xl px-6 pt-[18vh] pb-24 md:px-16 md:pt-[22vh]">
        <PageReveal>
          <header className="space-y-5 pb-12">
            <div data-reveal="fade" className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              <ScrambleText text="/Legal · Terms" />
              <span>·</span>
              <span>{isId ? "Diperbarui: 27 Desember 2026" : "Updated: December 27, 2026"}</span>
            </div>

            <SplitText
              as="h1"
              text={isId ? "Ketentuan Penggunaan" : "Terms of Use"}
              className="font-serif text-[clamp(2.5rem,7vw,5.5rem)] uppercase leading-none tracking-tight"
            />

            <p data-reveal="blur" className="max-w-2xl text-sm md:text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              {isId
                ? "Panduan singkat dan jelas mengenai cara mengakses konten, karya, fitur komunitas, serta endpoint publik di ammaricano.id secara aman dan saling menghargai."
                : "Clear, straightforward guidelines for accessing content, featured projects, community features, and public endpoints on ammaricano.id respectfully."}
            </p>
          </header>

          <div data-reveal="line" className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-12 xl:gap-16 items-start">
            <aside data-reveal="left" className="lg:sticky lg:top-28 space-y-6 lg:border-r lg:border-zinc-200 dark:lg:border-zinc-800 lg:pr-8">
              <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                {isId ? "Daftar Isi" : "Contents"}
              </p>
              <LegalToc items={toc} ariaLabel="Terms of use sections" />

              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
                <TransitionLink
                  href={`/${lang}/privacy`}
                  className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 underline underline-offset-4 hover:text-black dark:hover:text-white"
                >
                  {isId ? "Baca Kebijakan Privasi" : "Read Privacy Policy"}
                </TransitionLink>
              </div>
            </aside>

            <div className="min-w-0 divide-y divide-zinc-200 dark:divide-zinc-800 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              {sections.map((section, idx) => (
                <section
                  key={section.id}
                  id={section.id}
                  data-reveal="up"
                  className={`${idx === 0 ? "pb-10" : "py-10"} scroll-mt-28 space-y-4`}
                >
                  <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                    /{String(idx + 1).padStart(2, "0")}
                  </p>
                  <h2 className="font-serif text-2xl uppercase text-black dark:text-white">
                    {section.title}
                  </h2>
                  {section.paragraphs.map((p, pi) => (
                    <p key={pi} className="text-zinc-600 dark:text-zinc-400">
                      {p}
                    </p>
                  ))}
                </section>
              ))}

              <section id="contact" data-reveal="up" className="pt-10 scroll-mt-28 space-y-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">/10</p>
                <h2 className="font-serif text-2xl uppercase text-black dark:text-white">
                  {isId ? "Kontak Legal" : "Contact"}
                </h2>
                <p className="text-zinc-600 dark:text-zinc-400">
                  {isId
                    ? "Untuk pertanyaan seputar ketentuan penggunaan atau izin atribusi konten, silakan kirim email ke:"
                    : "If you have questions about these Terms of Use or attribution permissions, please email:"}
                </p>
                <div className="border border-zinc-200 dark:border-zinc-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                      Ammar Abdul Malik · Bogor, Indonesia
                    </p>
                    <a
                      href="mailto:ammarithm@gmail.com"
                      className="font-mono text-sm underline underline-offset-4 text-black dark:text-white"
                    >
                      ammarithm@gmail.com
                    </a>
                  </div>
                  <TransitionLink
                    href={`/${lang}/contact`}
                    className="border border-black dark:border-white px-5 py-2 font-mono text-[10px] uppercase tracking-widest text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors text-center"
                  >
                    {isId ? "Halaman Kontak" : "Contact Form"}
                  </TransitionLink>
                </div>
              </section>
            </div>
          </div>
        </PageReveal>
      </main>

      <Footer />
    </div>
  );
}
