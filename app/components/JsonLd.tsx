import { SITE_NAME, SITE_URL, safeJsonLd } from "../lib/seo";

export function StructuredData({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJsonLd(data) }}
    />
  );
}

export function JsonLd() {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: "Ammar Abdul Malik",
    alternateName: "ammaricano",
    url: SITE_URL,
    image: `${SITE_URL}/ammar.jpeg`,
    email: "mailto:ammarithm@gmail.com",
    jobTitle: "Software Engineer",
    description:
      "Software Engineer based in Bogor, Indonesia specializing in full-stack web development with Next.js, Laravel, Node.js, and modern backend architecture.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Bogor",
      addressRegion: "West Java",
      addressCountry: "ID",
    },
    sameAs: [
      "https://linkedin.com/in/ammaricano",
      "https://github.com/ammaricanooo",
      "https://medium.com/@ammaricano",
      "https://instagram.com/ammaricano",
      "https://threads.com/@ammaricano",
      "https://saweria.co/ammaricano",
    ],
    knowsAbout: [
      "Full-Stack Web Development",
      "Backend Engineering",
      "System Administration",
      "Clean Architecture",
      "API Design",
      "Next.js",
      "Laravel",
      "Node.js",
      "TypeScript",
      "PostgreSQL",
      "Nginx",
      "Docker",
      "Cloudflare Tunnels",
    ],
    hasOccupation: {
      "@type": "Occupation",
      name: "Software Engineer",
      occupationLocation: {
        "@type": "Country",
        name: "Indonesia",
      },
      skills: "Next.js, Laravel, Node.js, TypeScript, PostgreSQL, Nginx, Docker",
    },
  };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    description:
      "Portfolio website of Ammar Abdul Malik, a Software Engineer based in Bogor, Indonesia.",
    author: { "@id": `${SITE_URL}/#person` },
    inLanguage: ["en-US", "id-ID"],
  };

  return (
    <>
      <StructuredData data={person} />
      <StructuredData data={website} />
    </>
  );
}
