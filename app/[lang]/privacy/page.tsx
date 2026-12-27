import type { Metadata } from "next";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import PageReveal from "../../components/PageReveal";
import ReadingProgress from "../../components/ReadingProgress";
import SplitText from "../../components/SplitText";
import ScrambleText from "../../components/ScrambleText";
import CookieSettingsButton from "../../components/CookieSettingsButton";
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
    path: "/privacy",
    title: isId ? "Kebijakan Privasi" : "Privacy Policy",
    description: isId
      ? "Kebijakan privasi lengkap mengenai pengumpulan, penggunaan, cookie, keamanan, retensi, dan hak data Anda di ammaricano.id."
      : "Comprehensive privacy policy explaining data collection, cookies, OAuth guestbook sessions, retention, security, and your privacy rights on ammaricano.id.",
    ogLabel: "Legal · Privacy",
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

  const toc = isId
    ? [
        { id: "overview", label: "Ringkasan & Komitmen" },
        { id: "collection", label: "Data yang Dikumpulkan" },
        { id: "usage", label: "Cara Penggunaan Data" },
        { id: "cookies", label: "Cookie & Penyimpanan Lokal" },
        { id: "guestbook", label: "Buku Tamu & OAuth" },
        { id: "third-party", label: "Layanan Pihak Ketiga" },
        { id: "security", label: "Keamanan & Retensi" },
        { id: "rights", label: "Hak Privasi Anda" },
        { id: "children", label: "Privasi Anak" },
        { id: "updates", label: "Pembaruan Kebijakan" },
        { id: "contact", label: "Kontak Privasi" },
      ]
    : [
        { id: "overview", label: "Overview & Commitment" },
        { id: "collection", label: "Information We Collect" },
        { id: "usage", label: "How We Use Information" },
        { id: "cookies", label: "Cookies & Local Storage" },
        { id: "guestbook", label: "Guestbook & OAuth" },
        { id: "third-party", label: "Third-Party Services" },
        { id: "security", label: "Security & Retention" },
        { id: "rights", label: "Your Privacy Rights" },
        { id: "children", label: "Children's Privacy" },
        { id: "updates", label: "Policy Updates" },
        { id: "contact", label: "Contact Information" },
      ];

  const cookieRows = isId
    ? [
        {
          name: "theme",
          type: "Esensial · Local Storage",
          purpose: "Menyimpan preferensi tema tampilan Light atau Dark.",
          duration: "Menetap hingga dihapus",
        },
        {
          name: "cookie_consent",
          type: "Esensial · Cookie & Storage",
          purpose: "Merekam pilihan izin cookie (Esensial saja atau Semua) agar banner tidak muncul berulang.",
          duration: "1 tahun",
        },
        {
          name: "Sesi Autentikasi",
          type: "Esensial · Cookie Aman",
          purpose: "Menjaga status login Anda saat berinteraksi di halaman Buku Tamu.",
          duration: "Selama sesi aktif",
        },
        {
          name: "Analitik Opsional (_ga*)",
          type: "Opsional · Hanya dengan izin",
          purpose: "Mengukur kunjungan agregat dan halaman populer untuk pengembangan konten. Nonaktif secara bawaan.",
          duration: "Hanya aktif jika diizinkan",
        },
      ]
    : [
        {
          name: "theme",
          type: "Essential · Local Storage",
          purpose: "Remembers your Light or Dark interface preference.",
          duration: "Persistent until cleared",
        },
        {
          name: "cookie_consent",
          type: "Essential · Cookie & Storage",
          purpose: "Stores your cookie consent choice (Essential Only or Accept All) so you are not repeatedly prompted.",
          duration: "1 year",
        },
        {
          name: "Authentication Session",
          type: "Essential · Secure Cookie",
          purpose: "Maintains your signed-in session while posting or managing Guestbook entries.",
          duration: "Active session",
        },
        {
          name: "Optional Analytics (_ga*)",
          type: "Optional · Consent Required",
          purpose: "Measures aggregate visits and popular pages to improve content. Disabled by default.",
          duration: "Active only after opt-in",
        },
      ];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white overflow-x-clip">
      <ReadingProgress />
      <Header activePage="privacy" />

      <main className="mx-auto max-w-6xl px-6 pt-[18vh] pb-24 md:px-16 md:pt-[22vh]">
        <PageReveal>
          <header className="space-y-5 pb-12">
            <div data-reveal="fade" className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              <ScrambleText text="/Legal · Privacy" />
              <span>·</span>
              <span>{isId ? "Diperbarui: 27 Desember 2026" : "Updated: December 27, 2026"}</span>
            </div>

            <SplitText
              as="h1"
              text={isId ? "Kebijakan Privasi" : "Privacy Policy"}
              className="font-serif text-[clamp(2.5rem,7vw,5.5rem)] uppercase leading-none tracking-tight"
            />

            <p data-reveal="blur" className="max-w-2xl text-sm md:text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              {isId
                ? "Jejak digital layak mendapatkan kepercayaan. Dokumen ini menjelaskan secara transparan data apa yang dikumpulkan di ammaricano.id, bagaimana data tersebut diproses dan dilindungi, serta kendali penuh yang Anda miliki."
                : "Because every trace deserves trust. This document transparently explains what data ammaricano.id collects, how it is processed and protected, and the full control you retain over your information."}
            </p>
          </header>

          <div data-reveal="line" className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-12 xl:gap-16 items-start">
            {/* Anchor Table of Contents */}
            <aside data-reveal="left" className="lg:sticky lg:top-28 space-y-6 lg:border-r lg:border-zinc-200 dark:lg:border-zinc-800 lg:pr-8">
              <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                {isId ? "Daftar Isi" : "Contents"}
              </p>
              <LegalToc items={toc} ariaLabel="Privacy policy sections" />

              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
                <p className="font-mono text-[9px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                  {isId ? "Kontrol Cepat" : "Quick Controls"}
                </p>
                <CookieSettingsButton
                  label={isId ? "Pengaturan Cookie" : "Cookie Settings"}
                />
                <div className="pt-1">
                  <TransitionLink
                    href={`/${lang}/terms`}
                    className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 underline underline-offset-4 hover:text-black dark:hover:text-white"
                  >
                    {isId ? "Baca Ketentuan Penggunaan" : "Read Terms of Use"}
                  </TransitionLink>
                </div>
              </div>
            </aside>

            {/* Policy Body */}
            <div className="min-w-0 divide-y divide-zinc-200 dark:divide-zinc-800 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              {/* 01 */}
              <section id="overview" data-reveal="up" className="pb-10 scroll-mt-28 space-y-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">/01</p>
                <h2 className="font-serif text-2xl uppercase text-black dark:text-white">
                  {isId ? "Ringkasan & Komitmen Privasi" : "Overview & Commitment"}
                </h2>
                <p>
                  {isId
                    ? "Kebijakan Privasi ini berlaku untuk situs portofolio pribadi ammaricano.id yang dikelola oleh Ammar Abdul Malik. Kami menganut prinsip minimalisasi data: hanya mengumpulkan informasi yang benar-benar diperlukan untuk fitur interaktif, komunikasi langsung, keamanan layanan, serta peningkatan pengalaman pengguna."
                    : "This Privacy Policy applies to the personal portfolio website ammaricano.id operated by Ammar Abdul Malik. We follow the principle of data minimization: collecting only the information necessary to power interactive features, direct communication, site security, and service improvements."}
                </p>
                <p>
                  {isId
                    ? "Kami tidak pernah menjual, menyewakan, atau memperdagangkan data pribadi Anda kepada pengiklan maupun pialang data."
                    : "We never sell, rent, or trade your personal information to advertisers or data brokers."}
                </p>
              </section>

              {/* 02 */}
              <section id="collection" data-reveal="up" className="py-10 scroll-mt-28 space-y-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">/02</p>
                <h2 className="font-serif text-2xl uppercase text-black dark:text-white">
                  {isId ? "Data yang Kami Kumpulkan" : "Information We Collect"}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-zinc-200 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800">
                  {[
                    {
                      title: isId ? "Formulir Kontak" : "Contact Submissions",
                      body: isId
                        ? "Nama, alamat email, subjek (opsional), dan isi pesan yang Anda kirim secara sukarela melalui halaman /contact."
                        : "Your name, email address, optional subject, and message submitted voluntarily through the /contact form.",
                    },
                    {
                      title: isId ? "Profil Login & Buku Tamu" : "Sign-In & Guestbook Profile",
                      body: isId
                        ? "Saat Anda masuk dengan GitHub atau Google untuk mengisi Buku Tamu, kami menerima nama tampilan, username publik (bila tersedia), foto avatar, dan pesan/balasan Anda. Alamat email tidak pernah ditampilkan secara publik."
                        : "When signing in with GitHub or Google for the Guestbook, we receive your public display name, handle (if available), avatar URL, and any notes or replies you post. Your email address is never displayed publicly.",
                    },
                    {
                      title: isId ? "Data Teknis & Jaringan" : "Technical & Network Data",
                      body: isId
                        ? "Alamat IP, User-Agent (jenis browser dan perangkat), serta waktu akses dapat dicatat sementara untuk keamanan, pencegahan spam, pembatasan laju permintaan, dan diagnosis kesalahan."
                        : "IP address, User-Agent (browser and device type), and request timestamps may be temporarily processed for security, anti-spam protection, rate limiting, and diagnostics.",
                    },
                    {
                      title: isId ? "Preferensi Lokal" : "Local Preferences",
                      body: isId
                        ? "Pilihan tema Light/Dark dan preferensi izin cookie yang disimpan langsung di browser perangkat Anda."
                        : "Your Light/Dark theme selection and cookie consent preference stored directly inside your browser.",
                    },
                  ].map((item) => (
                    <div key={item.title} className="bg-zinc-50 dark:bg-black p-5 space-y-2">
                      <h3 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-black dark:text-white">
                        {item.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {item.body}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* 03 */}
              <section id="usage" data-reveal="up" className="py-10 scroll-mt-28 space-y-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">/03</p>
                <h2 className="font-serif text-2xl uppercase text-black dark:text-white">
                  {isId ? "Cara Kami Menggunakan Data" : "How We Use Information"}
                </h2>
                <ul className="list-disc pl-5 space-y-2 text-zinc-600 dark:text-zinc-400">
                  <li>
                    {isId
                      ? "Menanggapi pertanyaan proyek, tawaran kerja, kolaborasi, atau pesan langsung dari halaman Kontak."
                      : "Responding to project inquiries, hiring messages, collaborations, or direct emails submitted via Contact."}
                  </li>
                  <li>
                    {isId
                      ? "Menampilkan pesan serta balasan berantai secara publik di Buku Tamu bersama identitas profil publik pengirim."
                      : "Displaying Guestbook messages and threaded replies alongside the author's public profile identity."}
                  </li>
                  <li>
                    {isId
                      ? "Melindungi situs dari penyalahgunaan, bot otomatis, serangan brute force, dan spam formulir."
                      : "Protecting the site against abuse, automated bots, spam submissions, and unauthorized access."}
                  </li>
                  <li>
                    {isId
                      ? "Menjaga konsistensi preferensi antarmuka (tema dan izin cookie) pada kunjungan berikutnya."
                      : "Preserving interface preferences (theme and cookie choice) across repeat visits."}
                  </li>
                  <li>
                    {isId
                      ? "Memahami performa dan statistik kunjungan secara agregat — hanya apabila Anda secara eksplisit menyetujui analitik opsional."
                      : "Understanding aggregate traffic and content performance — solely when you explicitly opt in to optional analytics."}
                  </li>
                </ul>
              </section>

              {/* 04 */}
              <section id="cookies" data-reveal="up" className="py-10 scroll-mt-28 space-y-5">
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">/04</p>
                <h2 className="font-serif text-2xl uppercase text-black dark:text-white">
                  {isId ? "Cookie & Penyimpanan Lokal" : "Cookies & Local Storage"}
                </h2>
                <p className="text-zinc-600 dark:text-zinc-400">
                  {isId
                    ? "Berikut adalah kategori cookie dan penyimpanan browser yang digunakan situs ini. Anda dapat mengubah atau mencabut persetujuan analitik opsional kapan saja."
                    : "Below are the categories of cookies and browser storage used on this site. You can update or withdraw optional analytics consent at any time."}
                </p>

                <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="border-b border-zinc-200 dark:border-zinc-800 font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                      <tr>
                        <th className="px-4 py-3 font-semibold">{isId ? "Item" : "Key"}</th>
                        <th className="px-4 py-3 font-semibold">{isId ? "Kategori" : "Category"}</th>
                        <th className="px-4 py-3 font-semibold">{isId ? "Tujuan" : "Purpose"}</th>
                        <th className="px-4 py-3 font-semibold">{isId ? "Durasi" : "Retention"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                      {cookieRows.map((row) => (
                        <tr key={row.name}>
                          <td className="px-4 py-3 font-mono text-[11px] whitespace-nowrap text-black dark:text-white">
                            {row.name}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-zinc-500 dark:text-zinc-400">
                            {row.type}
                          </td>
                          <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                            {row.purpose}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-zinc-500 dark:text-zinc-400">
                            {row.duration}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div>
                  <CookieSettingsButton
                    label={isId ? "Buka Pengaturan Cookie" : "Manage Cookie Preferences"}
                  />
                </div>
              </section>

              {/* 05 */}
              <section id="guestbook" data-reveal="up" className="py-10 scroll-mt-28 space-y-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">/05</p>
                <h2 className="font-serif text-2xl uppercase text-black dark:text-white">
                  {isId ? "Buku Tamu & Autentikasi OAuth" : "Guestbook & OAuth Authentication"}
                </h2>
                <p className="text-zinc-600 dark:text-zinc-400">
                  {isId
                    ? "Autentikasi GitHub dan Google pada halaman Buku Tamu dilakukan melalui protokol OAuth standar sehingga kami tidak pernah melihat atau menyimpan kata sandi akun Anda. Hanya informasi profil publik (nama, username jika tersedia, dan tautan avatar) yang ditampilkan bersama pesan yang Anda kirim — alamat email Anda tidak pernah dipublikasikan."
                    : "GitHub and Google sign-in on the Guestbook use standard OAuth authentication, meaning we never see or store your account password. Only public profile fields (display name, handle when available, and avatar URL) appear alongside entries you submit — your email address is never made public."}
                </p>
                <p className="text-zinc-600 dark:text-zinc-400">
                  {isId
                    ? "Pesan Buku Tamu bersifat publik bagi pengunjung situs. Anda dapat menghapus pesan Anda sendiri kapan saja langsung dari antarmuka Buku Tamu saat sedang masuk."
                    : "Guestbook entries are publicly visible to site visitors. You can delete your own entries at any time directly from the Guestbook interface while signed in."}
                </p>
              </section>

              {/* 06 */}
              <section id="third-party" data-reveal="up" className="py-10 scroll-mt-28 space-y-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">/06</p>
                <h2 className="font-serif text-2xl uppercase text-black dark:text-white">
                  {isId ? "Layanan Pihak Ketiga & Tautan Eksternal" : "Third-Party Services & External Links"}
                </h2>
                <p className="text-zinc-600 dark:text-zinc-400">
                  {isId
                    ? "Untuk mengoperasikan situs secara andal, beberapa fungsi dapat diproses oleh mitra infrastruktur tepercaya sesuai perannya masing-masing:"
                    : "To operate this website reliably, limited functions may be processed by trusted infrastructure partners strictly for their intended role:"}
                </p>
                <ul className="list-disc pl-5 space-y-2 text-zinc-600 dark:text-zinc-400">
                  <li>
                    {isId
                      ? "Penyedia hosting dan CDN untuk menyajikan halaman serta melindungi trafik jaringan."
                      : "Hosting and CDN infrastructure to deliver pages securely and protect against malicious traffic."}
                  </li>
                  <li>
                    {isId
                      ? "Layanan verifikasi anti-spam otomatis untuk melindungi formulir kontak dari bot."
                      : "Automated anti-spam verification to protect the contact form against bots."}
                  </li>
                  <li>
                    {isId
                      ? "Infrastruktur basis data dan autentikasi terkelola dengan kontrol akses berbasis peran."
                      : "Managed database and authentication infrastructure enforcing strict row-level and role-based access controls."}
                  </li>
                  <li>
                    {isId
                      ? "API publik GitHub (hanya membaca data profil dan repositori publik untuk halaman Dashboard)."
                      : "GitHub public API (read-only public profile and repository data displayed on the Dashboard)."}
                  </li>
                  <li>
                    {isId
                      ? "Layanan analitik web opsional yang hanya dimuat setelah Anda memberikan persetujuan eksplisit."
                      : "Optional web analytics loaded exclusively after you grant explicit consent."}
                  </li>
                </ul>
                <p className="text-zinc-600 dark:text-zinc-400">
                  {isId
                    ? "Situs ini juga memuat tautan ke platform eksternal seperti GitHub, Medium, Saweria, dan demo proyek. Kami tidak bertanggung jawab atas praktik privasi situs pihak ketiga tersebut."
                    : "This site links to external destinations such as GitHub, Medium, Saweria, and live project demos. We are not responsible for the privacy practices of external websites."}
                </p>
              </section>

              {/* 07 */}
              <section id="security" data-reveal="up" className="py-10 scroll-mt-28 space-y-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">/07</p>
                <h2 className="font-serif text-2xl uppercase text-black dark:text-white">
                  {isId ? "Keamanan Data & Masa Retensi" : "Security Practices & Data Retention"}
                </h2>
                <p className="text-zinc-600 dark:text-zinc-400">
                  {isId
                    ? "Seluruh transmisi data dienkripsi menggunakan HTTPS/TLS. Pesan dari formulir kontak disimpan di ruang penyimpanan privat dengan hak baca eksklusif bagi administrator yang terautentikasi."
                    : "All traffic is encrypted in transit over HTTPS/TLS. Contact form submissions are stored privately with read access restricted strictly to authenticated administrators."}
                </p>
                <p className="text-zinc-600 dark:text-zinc-400">
                  {isId
                    ? "Pesan kontak disimpan selama diperlukan untuk menindaklanjuti percakapan atau arsip proyek, sementara entri Buku Tamu tetap tampil hingga dihapus oleh penulisnya atau moderator. Log teknis sementara dihapus secara berkala."
                    : "Contact messages are retained only as long as needed to follow up on inquiries or maintain conversation context, while Guestbook entries remain visible until removed by the author or moderator. Temporary operational logs are rotated periodically."}
                </p>
              </section>

              {/* 08 */}
              <section id="rights" data-reveal="up" className="py-10 scroll-mt-28 space-y-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">/08</p>
                <h2 className="font-serif text-2xl uppercase text-black dark:text-white">
                  {isId ? "Hak Privasi Anda" : "Your Privacy Rights"}
                </h2>
                <p className="text-zinc-600 dark:text-zinc-400">
                  {isId
                    ? "Selaras dengan prinsip perlindungan data pribadi (termasuk UU PDP Indonesia dan GDPR), Anda berhak untuk:"
                    : "In line with modern data protection principles (including Indonesia's Personal Data Protection Law / UU PDP and GDPR), you have the right to:"}
                </p>
                <ul className="list-disc pl-5 space-y-2 text-zinc-600 dark:text-zinc-400">
                  <li>
                    {isId
                      ? "Mengakses informasi pribadi yang Anda kirimkan melalui situs ini."
                      : "Request access to personal information you have submitted through this site."}
                  </li>
                  <li>
                    {isId
                      ? "Meminta koreksi apabila terdapat data yang tidak akurat atau tidak lengkap."
                      : "Request correction of inaccurate or incomplete personal information."}
                  </li>
                  <li>
                    {isId
                      ? "Meminta penghapusan pesan kontak, data profil, atau komentar Buku Tamu Anda."
                      : "Request deletion of your contact submissions, profile record, or Guestbook entries."}
                  </li>
                  <li>
                    {isId
                      ? "Mencabut persetujuan cookie analitik opsional kapan saja melalui menu Pengaturan Cookie."
                      : "Withdraw consent for optional analytics cookies at any time via Cookie Settings."}
                  </li>
                </ul>
              </section>

              {/* 09 */}
              <section id="children" data-reveal="up" className="py-10 scroll-mt-28 space-y-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">/09</p>
                <h2 className="font-serif text-2xl uppercase text-black dark:text-white">
                  {isId ? "Privasi Anak" : "Children's Privacy"}
                </h2>
                <p className="text-zinc-600 dark:text-zinc-400">
                  {isId
                    ? "Situs ini ditujukan bagi audiens umum di bidang teknologi dan tidak secara sengaja mengumpulkan data pribadi dari anak di bawah usia 13 tahun. Jika Anda yakin ada data anak yang terkirim tanpa izin, hubungi kami agar dapat segera dihapus."
                    : "This website is intended for a general technology audience and does not knowingly collect personal information from children under 13. If you believe a child has submitted personal data without consent, please contact us for prompt removal."}
                </p>
              </section>

              {/* 10 */}
              <section id="updates" data-reveal="up" className="py-10 scroll-mt-28 space-y-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">/10</p>
                <h2 className="font-serif text-2xl uppercase text-black dark:text-white">
                  {isId ? "Pembaruan Kebijakan" : "Policy Updates"}
                </h2>
                <p className="text-zinc-600 dark:text-zinc-400">
                  {isId
                    ? "Kebijakan Privasi ini dapat diperbarui sewaktu-waktu seiring penambahan fitur atau perubahan praktik keamanan. Setiap perubahan akan langsung dipublikasikan di halaman ini beserta tanggal pembaruan terbaru di bagian atas."
                    : "This Privacy Policy may be revised periodically as features evolve or security practices improve. Any changes will be posted directly on this page alongside the updated effective date at the top."}
                </p>
              </section>

              {/* 11 */}
              <section id="contact" data-reveal="up" className="pt-10 scroll-mt-28 space-y-4">
                <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">/11</p>
                <h2 className="font-serif text-2xl uppercase text-black dark:text-white">
                  {isId ? "Kontak untuk Pertanyaan Privasi" : "Contact Information"}
                </h2>
                <p className="text-zinc-600 dark:text-zinc-400">
                  {isId
                    ? "Untuk pertanyaan privasi, permintaan akses, atau penghapusan data pribadi, silakan hubungi kami melalui:"
                    : "For privacy questions, data access inquiries, or removal requests, please reach out directly:"}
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
