import type { Metadata } from "next";

const rawEnvUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");

export const SITE_URL =
  rawEnvUrl && !rawEnvUrl.includes("localhost") && !rawEnvUrl.includes("127.0.0.1")
    ? rawEnvUrl
    : "https://ammaricano.id";

export const SITE_NAME = "Ammar Abdul Malik — Software Engineer";

export function buildOgImageUrl(options?: {
  title?: string;
  label?: string;
  subtitle?: string;
}): string {
  if (!options?.title && !options?.label && !options?.subtitle) {
    return `${SITE_URL}/og-image`;
  }
  const params = new URLSearchParams();
  if (options.title) params.set("title", options.title.slice(0, 90));
  if (options.label) params.set("label", options.label.slice(0, 40));
  if (options.subtitle) params.set("subtitle", options.subtitle.slice(0, 140));
  return `${SITE_URL}/og-image?${params.toString()}`;
}

export interface PageMetadataInput {
  lang: string;
  path?: string; // "" for home, "/about", "/work/slug", etc.
  title: string;
  absoluteTitle?: boolean;
  description: string;
  type?: "website" | "article" | "profile";
  image?: string;
  imageAlt?: string;
  ogLabel?: string;
  ogSubtitle?: string;
  publishedTime?: string;
  authors?: string[];
  tags?: string[];
  noIndex?: boolean;
}

export function buildPageMetadata({
  lang,
  path = "",
  title,
  absoluteTitle = false,
  description,
  type = "website",
  image,
  imageAlt,
  ogLabel,
  ogSubtitle,
  publishedTime,
  authors,
  tags,
  noIndex = false,
}: PageMetadataInput): Metadata {
  const safeLang = lang === "id" ? "id" : "en";
  const isId = safeLang === "id";
  const normalizedPath = path ? (path.startsWith("/") ? path : `/${path}`) : "";
  const url = `${SITE_URL}/${safeLang}${normalizedPath}`;
  const ogTitle = absoluteTitle ? title : `${title} — Ammar Abdul Malik`;
  const ogImage = image || buildOgImageUrl({ title, label: ogLabel, subtitle: ogSubtitle });
  const alt = imageAlt || ogTitle;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords: tags,
    alternates: {
      canonical: url,
      languages: {
        en: `${SITE_URL}/en${normalizedPath}`,
        id: `${SITE_URL}/id${normalizedPath}`,
        "x-default": `${SITE_URL}/en${normalizedPath}`,
      },
    },
    openGraph: {
      title: ogTitle,
      description,
      url,
      siteName: SITE_NAME,
      locale: isId ? "id_ID" : "en_US",
      alternateLocale: isId ? ["en_US"] : ["id_ID"],
      type,
      ...(type === "article"
        ? {
            publishedTime,
            authors: authors ?? ["Ammar Abdul Malik"],
            tags,
          }
        : {}),
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@ammaricano",
      creator: "@ammaricano",
      title: ogTitle,
      description,
      images: [ogImage],
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
            googleBot: { index: false, follow: false },
          },
        }
      : {}),
  };
}

export function safeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function getSafeRequestOrigin(request: Request): string {
  const reqOrigin = new URL(request.url).origin;
  if (process.env.NODE_ENV === "development") return reqOrigin;

  const allowedHost = new URL(SITE_URL).host.toLowerCase();
  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();

  if (
    forwardedHost &&
    (forwardedHost === allowedHost || forwardedHost === `www.${allowedHost}`)
  ) {
    const proto = forwardedProto === "http" ? "http" : "https";
    return `${proto}://${forwardedHost}`;
  }

  return SITE_URL;
}
