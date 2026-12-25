import type { Metadata } from "next";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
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
    path: "/privacy",
    title: isId ? "Kebijakan Privasi" : "Privacy Policy",
    description: isId
      ? "Kebijakan privasi mengenai penggunaan data formulir kontak dan buku tamu pada ammaricano.my.id."
      : "Privacy policy covering contact form submissions and guestbook sessions on ammaricano.my.id.",
    ogLabel: "Legal",
    ogSubtitle: "ammaricano.my.id",
  });
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const isId = lang === "id";

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white">
      <Header activePage="privacy" />
      <main className="mx-auto max-w-3xl px-6 pt-[18vh] pb-24 space-y-8">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 mb-4">/Legal</p>
          <h1 className="font-serif text-4xl md:text-6xl uppercase tracking-tight">
            {isId ? "Kebijakan Privasi" : "Privacy Policy"}
          </h1>
          <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-zinc-500">
            {isId ? "Diperbarui: 25 Desember 2026" : "Updated: December 25, 2026"}
          </p>
        </div>

        <section className="space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 border-t border-zinc-200 dark:border-zinc-800 pt-8">
          <h2 className="font-serif text-xl uppercase text-black dark:text-white">
            {isId ? "1. Data Formulir Kontak" : "1. Contact Form Submissions"}
          </h2>
          <p>
            {isId
              ? "Saat Anda mengirim pesan melalui halaman /contact, nama, alamat email, subjek, dan isi pesan disimpan secara aman di database (hanya dapat dibaca oleh admin). Formulir dapat menggunakan verifikasi anti-spam otomatis."
              : "When you submit the /contact form, your name, email, subject, and message are stored securely in a private database with admin-only read access. Automated anti-spam verification may be used."}
          </p>

          <h2 className="font-serif text-xl uppercase text-black dark:text-white pt-4">
            {isId ? "2. Autentikasi & Buku Tamu" : "2. Guestbook & OAuth Cookies"}
          </h2>
          <p>
            {isId
              ? "Masuk melalui GitHub pada /guestbook menggunakan sesi cookie yang aman. Nama profil publik, username, dan avatar ditampilkan bersama pesan yang Anda kirim. Anda dapat menghapus pesan Anda sendiri kapan saja."
              : "Signing in with GitHub on /guestbook uses secure cookie-based sessions. Your public display name, handle, and avatar appear alongside messages you submit. You may delete your own entries at any time."}
          </p>

          <h2 className="font-serif text-xl uppercase text-black dark:text-white pt-4">
            {isId ? "3. Pertanyaan Privasi" : "3. Contact for Privacy Requests"}
          </h2>
          <p>
            {isId
              ? "Untuk permintaan penghapusan data atau pertanyaan privasi, kirim email ke ammarithm@gmail.com."
              : "For data removal requests or privacy inquiries, email ammarithm@gmail.com."}
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
