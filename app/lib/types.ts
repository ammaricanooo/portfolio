export type ProjectStatus = "live" | "open_source" | "in_progress" | "archive";

export interface Project {
  id: string;
  dbId?: number;
  slug?: string;
  title: string;
  tech: string;
  url: string;
  repoUrl?: string | null;
  img: string;
  year: string;
  status?: ProjectStatus;
  featured?: boolean;
  desc: string;
  desc_id?: string;
  desc_en?: string;
  detail_id?: string;
  detail_en?: string;
  order?: number;
}

export interface ExperienceItem {
  id: number;
  role_en: string;
  role_id: string;
  organization: string;
  location: string;
  period: string;
  kind: "experience" | "leadership" | "education" | "training";
  summary_en: string;
  summary_id: string;
  display_order: number;
}

export interface GuestbookEntry {
  id: string;
  user_id: string;
  parent_id: string | null;
  author_name: string;
  author_handle: string | null;
  author_avatar: string | null;
  author_provider: string;
  message: string;
  is_hidden: boolean;
  is_pinned: boolean;
  is_author: boolean;
  likes_count: number;
  edited_at: string | null;
  created_at: string;
}

export interface BlogComment {
  id: string;
  post_id: number;
  user_id: string;
  parent_id: string | null;
  author_name: string;
  author_handle: string | null;
  author_avatar: string | null;
  author_provider: string;
  body: string;
  is_hidden: boolean;
  is_author: boolean;
  edited_at: string | null;
  created_at: string;
}

export interface SiteProfileSetting {
  name: string;
  handle: string;
  role_en: string;
  role_id: string;
  location: string;
  email: string;
  github_username: string;
  api_url: string;
  available: boolean;
  availability_en: string;
  availability_id: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  title_id?: string;
  title_en?: string;
  subtitle?: string;
  subtitle_id?: string;
  subtitle_en?: string;
  location?: string;
  year: string;
  desc: string;
  desc_id?: string;
  desc_en?: string;
  img: string;
  category?: string;
  category_id?: string;
  category_en?: string;
}

export interface TechItem {
  id?: string;
  name: string;
}

export interface ContactMessageItem {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "new" | "read" | "archived";
  created_at: string;
}

export interface BlogPostItem {
  id: number;
  slug: string;
  title_en: string;
  title_id: string;
  excerpt_en: string;
  excerpt_id: string;
  content_en: string;
  content_id: string;
  cover_img?: string;
  category: string;
  tags: string[];
  reading_time: string;
  published: boolean;
  published_at: string;
}

export interface AwardItem {
  id: number;
  display_order: number;
  title_en: string;
  title_id: string;
  issuer: string;
  year: string;
  level: string;
  summary_en: string;
  summary_id: string;
}

export interface EducationItem {
  id: number;
  display_order: number;
  school: string;
  degree_en: string;
  degree_id: string;
  period: string;
  location: string;
  notes_en: string;
  notes_id: string;
}

export interface ChangelogItem {
  id: number;
  version: string;
  title_en: string;
  title_id: string;
  changes_en: string[];
  changes_id: string[];
  released_at: string;
}

export interface TechCategory {
  id?: string;
  order?: number;
  label: string;
  items?: TechItem[];
}
