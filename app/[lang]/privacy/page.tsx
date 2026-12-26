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
    path: "/privacy",
    title: isId ? "Kebijakan Privasi" : "Privacy Policy",
    description: isId
      ? "Kebijakan privasi mengenai penggunaan data formulir kontak dan buku tamu pada ammaricano.id."
      : "Privacy policy covering contact form submissions and guestbook sessions on ammaricano.id.",
    ogLabel: "Legal",
    ogSubtitle: "ammaricano.id",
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
        <PageReveal className="space-y-8">
        <div data-reveal="up">
          <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 mb-4">/Legal</p>
          <h1 className="font-serif text-4xl md:text-6xl uppercase tracking-tight">
            {isId ? "Kebijakan Privasi" : "Privacy Policy"}
          </h1>
          <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-zinc-500">
            {isId ? "Diperbarui: 25 Desember 2026" : "Updated: December 25, 2026"}
          </p>
        </div>

        <section data-reveal="up" className="space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 border-t border-zinc-200 dark:border-zinc-800 pt-8">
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
            {isId ? "3. Cookie & Penyimpanan Lokal" : "3. Cookies & Local Storage"}
          </h2>
          <p>
            {isId
              ? "Website ini menggunakan cookie dan penyimpanan lokal esensial untuk menyimpan preferensi tema Light/Dark, pilihan izin cookie Anda, serta sesi login bila Anda masuk ke Buku Tamu. Saat ini tidak ada cookie pelacak iklan atau analitik pihak ketiga yang aktif; preferensi analitik opsional hanya berlaku bila Anda menyetujuinya lewat menu Pengaturan Cookie di footer."
              : "This website uses essential cookies and local storage to remember your Light/Dark theme, cookie consent choice, and sign-in session when using the Guestbook. No third-party advertising or analytics trackers are active right now; optional analytics consent stays disabled unless you opt in via Cookie Settings in the footer."}
          </p>

          <h2 className="font-serif text-xl uppercase text-black dark:text-white pt-4">
            {isId ? "4. Pertanyaan Privasi" : "4. Contact for Privacy Requests"}
          </h2>
          <p>
            {isId
              ? "Untuk permintaan penghapusan data atau pertanyaan privasi, kirim email ke ammarithm@gmail.com."
              : "For data removal requests or privacy inquiries, email ammarithm@gmail.com."}
          </p>
        </section>
        </PageReveal>
      </main>
      <Footer />
    </div>
  );
}
