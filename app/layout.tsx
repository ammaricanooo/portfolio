import type { Metadata } from "next";
import { JetBrains_Mono, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import PageLoader from "./components/PageLoader";
import SmoothScroll from "./components/SmoothScroll";
import CookieConsentBanner from "./components/CookieConsentBanner";
import AnalyticsLoader from "./components/AnalyticsLoader";
import ScrollToTopButton from "./components/ScrollToTopButton";
import ThemeColorSync from "./components/ThemeColorSync";
import CommandPalette from "./components/CommandPalette";
import MarkdownViewer from "./components/MarkdownViewer";
import { ToastProvider } from "./components/ToastProvider";
import { ConfirmDialogProvider } from "./components/ConfirmDialogProvider";
import { JsonLd } from "./components/JsonLd";
import { LoaderProvider } from "./lib/loaderContext";
import { SITE_NAME, SITE_URL } from "./lib/seo";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plusjakartasans",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: "%s | Ammar Abdul Malik",
  },
  description:
    "Ammar Abdul Malik, Software Engineer based in Bogor, Indonesia. Building web systems, robust backends, and modern applications with Next.js, Laravel, and TypeScript.",
  keywords: [
    "Ammar Abdul Malik",
    "ammaricano",
    "Software Engineer Bogor",
    "Software Engineer Indonesia",
    "Full-Stack Web Developer",
    "Next.js Developer",
    "Laravel Developer",
    "Backend Engineer",
    "TypeScript Developer",
    "Champion Ambassador Project",
    "ammaricano.id",
  ],
  authors: [{ name: "Ammar Abdul Malik", url: SITE_URL }],
  creator: "Ammar Abdul Malik",
  publisher: "Ammar Abdul Malik",
  category: "Technology",
  alternates: {
    types: {
      "application/rss+xml": [
        { url: "/feed.xml", title: "Ammar Abdul Malik | Blog RSS Feed" },
      ],
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["id_ID"],
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_NAME,
    description:
      "Ammar Abdul Malik, Software Engineer based in Bogor, Indonesia. Specializing in full-stack web development with Next.js, Laravel, and Node.js.",
    images: [
      {
        url: "/og-image",
        width: 1200,
        height: 630,
        alt: SITE_NAME,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@ammaricano",
    title: "Ammar Abdul Malik | Software Engineer",
    description:
      "Ammar Abdul Malik, Software Engineer based in Bogor, Indonesia. Specializing in full-stack web development with Next.js, Laravel, and Node.js.",
    creator: "@ammaricano",
    images: ["/og-image"],
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192", sizes: "192x192", type: "image/png" },
      { url: "/icon-512", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/icon.svg",
    apple: "/apple-icon",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`,
          }}
        />
      </head>
      <body
        className={`${plusJakartaSans.variable} ${playfair.variable} ${jetbrainsMono.variable} antialiased`}
      >
        <JsonLd />
        <LoaderProvider>
          <ToastProvider>
            <ConfirmDialogProvider>
              <ThemeColorSync />
              <PageLoader />
              <SmoothScroll />
              {children}
              <CommandPalette />
              <MarkdownViewer />
              <ScrollToTopButton />
              <CookieConsentBanner />
              <AnalyticsLoader />
            </ConfirmDialogProvider>
          </ToastProvider>
        </LoaderProvider>
      </body>
    </html>
  );
}
