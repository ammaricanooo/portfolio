import { DEFAULT_CONTACT_EMAIL, DEFAULT_GITHUB_USERNAME } from "./constants";
import { WORK_PROJECTS, CERTIFICATES, type CertificateItem } from "./data";
import { createClient, isSupabaseConfigured } from "./supabase/server";
import type {
  AwardItem,
  BlogPostItem,
  ChangelogItem,
  EducationItem,
  ExperienceItem,
  Project,
  ProjectStatus,
  SiteProfileSetting,
} from "./types";

export const DEFAULT_PROFILE: SiteProfileSetting = {
  name: "Ammar Abdul Malik",
  handle: "ammaricano",
  role_en: "Software Engineer",
  role_id: "Software Engineer",
  location: "Bogor, Indonesia",
  email: DEFAULT_CONTACT_EMAIL,
  github_username: process.env.NEXT_PUBLIC_GITHUB_USERNAME || DEFAULT_GITHUB_USERNAME,
  api_url: "https://api.ammaricano.my.id",
  available: true,
  availability_en: "Open to work & collaboration",
  availability_id: "Terbuka untuk proyek & kolaborasi",
};

export const FALLBACK_EXPERIENCES: ExperienceItem[] = [
  {
    id: 1,
    role_en: "Champion Ambassador",
    role_id: "Champion Ambassador",
    organization: "Champion Ambassador Project (CAP) Fase II",
    location: "Bogor, Indonesia",
    period: "2026",
    kind: "leadership",
    summary_en:
      "Youth leadership, assertive communication, emotional resilience, and cross-team collaboration alongside mentors and local stakeholders.",
    summary_id:
      "Pengembangan kepemimpinan pemuda, komunikasi asertif, ketangguhan emosional, dan kolaborasi lintas tim bersama mentor serta pemangku kepentingan.",
    display_order: 1,
  },
  {
    id: 2,
    role_en: "IoT Development Trainee",
    role_id: "Peserta Pelatihan IoT",
    organization: "INTEKNUS (Interaktif Teknologi Nusantara)",
    location: "Bogor, Indonesia",
    period: "2026",
    kind: "training",
    summary_en:
      "Built the Smart IV Monitoring and Nurse Call System prototype using ESP32, medical sensors, wireless telemetry, and a live web monitoring dashboard.",
    summary_id:
      "Merancang prototipe Smart IV Monitoring dan Nurse Call System berbasis ESP32, sensor medis, komunikasi nirkabel, dan dashboard monitoring web.",
    display_order: 2,
  },
  {
    id: 3,
    role_en: "Software Engineer Intern (E-Government)",
    role_id: "Magang Software Engineer (E-Government)",
    organization: "Diskominfo Kota Bogor",
    location: "Bogor, Indonesia",
    period: "2024",
    kind: "experience",
    summary_en:
      "Developed Laravel-based municipal web systems and dynamic content management platforms supporting public service needs.",
    summary_id:
      "Mengembangkan sistem web kedinasan berbasis Laravel dan manajemen konten dinamis untuk mendukung layanan publik Kota Bogor.",
    display_order: 3,
  },
];

function inferStatus(url: string): ProjectStatus {
  if (!url || url === "#") return "archive";
  if (/github\.com/i.test(url)) return "open_source";
  return "live";
}

function getFallbackProjects(): Project[] {
  return WORK_PROJECTS.map((p, idx) => ({
    ...p,
    slug: p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    status: inferStatus(p.url),
    repoUrl: /github\.com/i.test(p.url) ? p.url : null,
    featured: idx < 5,
    order: idx + 1,
  }));
}

export async function getProjects(): Promise<Project[]> {
  if (!isSupabaseConfigured()) return getFallbackProjects();

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("display_order", { ascending: true })
      .order("year", { ascending: false });

    if (error) {
      console.error("[portfolioData] getProjects query failed:", error.message);
      return getFallbackProjects();
    }
    if (!data || data.length === 0) return getFallbackProjects();

    return data.map((row, idx) => ({
      id: String(idx + 1).padStart(2, "0"),
      dbId: row.id,
      slug: row.slug,
      title: row.title,
      tech: row.tech,
      url: row.url,
      repoUrl: row.repo_url,
      img: row.img,
      year: row.year,
      status: (row.status as ProjectStatus) || inferStatus(row.url),
      featured: row.featured,
      desc: row.desc_en,
      desc_en: row.desc_en,
      desc_id: row.desc_id,
      detail_en: row.detail_en,
      detail_id: row.detail_id,
      order: row.display_order,
    }));
  } catch (err) {
    console.error("[portfolioData] getProjects unexpected error:", err);
    return getFallbackProjects();
  }
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const all = await getProjects();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getCertificates(): Promise<CertificateItem[]> {
  if (!isSupabaseConfigured()) return CERTIFICATES;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("certificates")
      .select("*")
      .order("display_order", { ascending: true })
      .order("year", { ascending: false });

    if (error) {
      console.error("[portfolioData] getCertificates query failed:", error.message);
      return CERTIFICATES;
    }
    if (!data || data.length === 0) return CERTIFICATES;

    return data.map((row, idx) => ({
      id: String(idx + 1).padStart(2, "0"),
      title: row.title_en,
      title_en: row.title_en,
      title_id: row.title_id,
      issuer: row.issuer,
      year: row.year,
      file: row.file_path,
      credentialUrl: row.credential_url ?? undefined,
    }));
  } catch (err) {
    console.error("[portfolioData] getCertificates unexpected error:", err);
    return CERTIFICATES;
  }
}

export async function getExperiences(): Promise<ExperienceItem[]> {
  if (!isSupabaseConfigured()) return FALLBACK_EXPERIENCES;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("experiences")
      .select("*")
      .order("display_order", { ascending: true });

    if (error) {
      console.error("[portfolioData] getExperiences query failed:", error.message);
      return FALLBACK_EXPERIENCES;
    }
    if (!data || data.length === 0) return FALLBACK_EXPERIENCES;

    return data.map((row) => ({
      id: row.id,
      role_en: row.role_en,
      role_id: row.role_id,
      organization: row.organization,
      location: row.location,
      period: row.period,
      kind: row.kind as ExperienceItem["kind"],
      summary_en: row.summary_en,
      summary_id: row.summary_id,
      display_order: row.display_order,
    }));
  } catch (err) {
    console.error("[portfolioData] getExperiences unexpected error:", err);
    return FALLBACK_EXPERIENCES;
  }
}

export async function getProfileSetting(): Promise<SiteProfileSetting> {
  if (!isSupabaseConfigured()) return DEFAULT_PROFILE;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "profile")
      .maybeSingle();

    if (error) {
      console.error("[portfolioData] getProfileSetting query failed:", error.message);
      return DEFAULT_PROFILE;
    }
    if (!data?.value || typeof data.value !== "object" || Array.isArray(data.value)) {
      return DEFAULT_PROFILE;
    }

    return {
      ...DEFAULT_PROFILE,
      ...(data.value as Partial<SiteProfileSetting>),
    };
  } catch (err) {
    console.error("[portfolioData] getProfileSetting unexpected error:", err);
    return DEFAULT_PROFILE;
  }
}

export async function getBlogPosts(includeUnpublished = false): Promise<BlogPostItem[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    let query = supabase
      .from("blog_posts")
      .select("*")
      .order("published_at", { ascending: false });
    if (!includeUnpublished) query = query.eq("published", true);
    const { data, error } = await query;
    if (error) {
      console.error("[portfolioData] getBlogPosts query failed:", error.message);
      return [];
    }
    if (!data) return [];
    return data as BlogPostItem[];
  } catch (err) {
    console.error("[portfolioData] getBlogPosts unexpected error:", err);
    return [];
  }
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPostItem | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();
    if (error) {
      console.error("[portfolioData] getBlogPostBySlug query failed:", error.message);
      return null;
    }
    if (!data) return null;
    return data as BlogPostItem;
  } catch (err) {
    console.error("[portfolioData] getBlogPostBySlug unexpected error:", err);
    return null;
  }
}

export async function getAwards(): Promise<AwardItem[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("awards")
      .select("*")
      .order("display_order", { ascending: true })
      .order("year", { ascending: false });
    if (error) {
      console.error("[portfolioData] getAwards query failed:", error.message);
      return [];
    }
    if (!data) return [];
    return data as AwardItem[];
  } catch (err) {
    console.error("[portfolioData] getAwards unexpected error:", err);
    return [];
  }
}

export async function getEducation(): Promise<EducationItem[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("education")
      .select("*")
      .order("display_order", { ascending: true });
    if (error) {
      console.error("[portfolioData] getEducation query failed:", error.message);
      return [];
    }
    if (!data) return [];
    return data as EducationItem[];
  } catch (err) {
    console.error("[portfolioData] getEducation unexpected error:", err);
    return [];
  }
}

export async function getChangelog(): Promise<ChangelogItem[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("changelog_entries")
      .select("*")
      .order("released_at", { ascending: false })
      .order("version", { ascending: false });
    if (error) {
      console.error("[portfolioData] getChangelog query failed:", error.message);
      return [];
    }
    if (!data) return [];
    return data as ChangelogItem[];
  } catch (err) {
    console.error("[portfolioData] getChangelog unexpected error:", err);
    return [];
  }
}
