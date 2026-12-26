import type { Metadata } from "next";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import PageReveal from "../../components/PageReveal";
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
      ? "Ketentuan penggunaan konten, karya, dan buku tamu di ammaricano.id."
      : "Terms of use covering original content, project showcases, and guestbook conduct on ammaricano.id.",
    ogLabel: "Legal",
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

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white">
      <Header activePage="terms" />
      <main className="mx-auto max-w-3xl px-6 pt-[18vh] pb-24 space-y-8">
        <PageReveal className="space-y-8">
        <div data-reveal="up">
          <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 mb-4">/Legal</p>
          <h1 className="font-serif text-4xl md:text-6xl uppercase tracking-tight">
            {isId ? "Ketentuan Penggunaan" : "Terms of Use"}
          </h1>
          <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-zinc-500">
            {isId ? "Diperbarui: 25 Desember 2026" : "Updated: December 25, 2026"}
          </p>
        </div>

        <section data-reveal="up" className="space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 border-t border-zinc-200 dark:border-zinc-800 pt-8">
          <h2 className="font-serif text-xl uppercase text-black dark:text-white">
            {isId ? "1. Konten & Karya" : "1. Content & Ownership"}
          </h2>
          <p>
            {isId
              ? "Seluruh teks, desain, studi kasus proyek, dan materi asli di ammaricano.id adalah milik Ammar Abdul Malik kecuali disebutkan lain."
              : "All original copy, interface designs, project case studies, and assets on ammaricano.id belong to Ammar Abdul Malik unless otherwise noted."}
          </p>

          <h2 className="font-serif text-xl uppercase text-black dark:text-white pt-4">
            {isId ? "2. Etika Buku Tamu & Kontak" : "2. Guestbook & Contact Conduct"}
          </h2>
          <p>
            {isId
              ? "Pesan di Buku Tamu dan formulir kontak wajib sopan, bebas spam, serta tidak melanggar hukum. Admin berhak menyembunyikan atau menghapus entri yang tidak pantas."
              : "Messages posted to the Guestbook or submitted via Contact must remain respectful, spam-free, and lawful. Moderators may hide or delete inappropriate entries."}
          </p>
        </section>
        </PageReveal>
      </main>
      <Footer />
    </div>
  );
}
