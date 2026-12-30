import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import TransitionLink from "../../../components/TransitionLink";
import CopyMarkdownButton from "../../../components/CopyMarkdownButton";
import MarkdownContent from "../../../components/MarkdownContent";
import BlogShareBar from "../../../components/BlogShareBar";
import BlogComments, { type CommentUser } from "../../../components/BlogComments";
import ImageLightbox from "../../../components/ImageLightbox";
import PageReveal from "../../../components/PageReveal";
import ReadingProgress from "../../../components/ReadingProgress";
import SplitText from "../../../components/SplitText";
import Arrow from "../../../components/Arrow";
import { StructuredData } from "../../../components/JsonLd";
import { resolveAssetUrl } from "../../../lib/assets";
import { getBlogPostBySlug } from "../../../lib/portfolioData";
import { SITE_URL, buildPageMetadata } from "../../../lib/seo";
import { createClient, getVerifiedClaims, isSupabaseConfigured } from "../../../lib/supabase/server";
import type { BlogComment } from "../../../lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const isId = lang === "id";
  const post = await getBlogPostBySlug(slug);
  if (!post) return {};

  const title = isId ? post.title_id : post.title_en;
  const description = isId ? post.excerpt_id : post.excerpt_en;
  const rawCover = resolveAssetUrl(post.cover_img);
  const coverImage = rawCover
    ? rawCover.startsWith("http")
      ? rawCover
      : `${SITE_URL}${rawCover}`
    : undefined;

  return buildPageMetadata({
    lang,
    path: `/blog/${post.slug}`,
    title,
    description,
    type: "article",
    image: coverImage,
    imageAlt: title,
    ogLabel: `${post.category} · ${post.reading_time}`,
    ogSubtitle: post.tags.slice(0, 4).join(" · "),
    publishedTime: post.published_at,
    tags: post.tags,
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  const isId = lang === "id";
  const post = await getBlogPostBySlug(slug);
  if (!post) notFound();

  const title = isId ? post.title_id : post.title_en;
  const excerpt = isId ? post.excerpt_id : post.excerpt_en;
  const content = isId ? post.content_id : post.content_en;
  const coverSrc = resolveAssetUrl(post.cover_img) || null;
  const pageUrl = `${SITE_URL}/${lang}/blog/${post.slug}`;

  let initialComments: BlogComment[] = [];
  let currentUser: CommentUser | null = null;

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const [commentsRes, verified] = await Promise.all([
      supabase
        .from("blog_comments")
        .select("*")
        .eq("post_id", post.id)
        .order("created_at", { ascending: true })
        .limit(200),
      getVerifiedClaims(),
    ]);

    if (commentsRes.data) {
      initialComments = commentsRes.data as BlogComment[];
    }

    if (verified) {
      const { data: userData } = await supabase.auth.getUser();
      const meta = (userData.user?.user_metadata ?? {}) as Record<string, unknown>;
      currentUser = {
        id: verified.id,
        name:
          (typeof meta.full_name === "string" && meta.full_name) ||
          (typeof meta.name === "string" && meta.name) ||
          (typeof meta.user_name === "string" && meta.user_name) ||
          verified.email?.split("@")[0] ||
          "Visitor",
        handle: typeof meta.user_name === "string" ? meta.user_name : null,
        avatar:
          (typeof meta.avatar_url === "string" && meta.avatar_url) ||
          (typeof meta.picture === "string" && meta.picture) ||
          null,
        provider: verified.appMetadata?.provider
          ? String(verified.appMetadata.provider)
          : "oauth",
        isAdmin: verified.isAdmin,
      };
    }
  }

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description: excerpt,
    url: pageUrl,
    datePublished: post.published_at,
    dateModified: post.published_at,
    inLanguage: isId ? "id-ID" : "en-US",
    keywords: post.tags.join(", "),
    articleSection: post.category,
    ...(coverSrc
      ? { image: coverSrc.startsWith("http") ? coverSrc : `${SITE_URL}${coverSrc}` }
      : {}),
    author: { "@id": `${SITE_URL}/#person` },
    publisher: { "@id": `${SITE_URL}/#person` },
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: isId ? "Beranda" : "Home", item: `${SITE_URL}/${lang}` },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/${lang}/blog` },
      { "@type": "ListItem", position: 3, name: title, item: pageUrl },
    ],
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white">
      <ReadingProgress />
      <StructuredData data={articleSchema} />
      <StructuredData data={breadcrumbSchema} />
      <Header activePage="blog" />
      <main className="mx-auto max-w-3xl px-6 pt-28 pb-24 md:pt-[clamp(7.5rem,17vh,11.5rem)]">
        <PageReveal>
        <div data-reveal="fade" className="flex flex-wrap items-center justify-between gap-4 mb-10">
          <TransitionLink
            href={`/${lang}/blog`}
            className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white"
          >
            <Arrow size="xs" direction="left" />
            <span>{isId ? "Kembali ke Blog" : "Back to Blog"}</span>
          </TransitionLink>

          <CopyMarkdownButton
            markdownUrl={`/api/markdown?path=blog/${post.slug}&lang=${lang}`}
            label={isId ? "Salin Markdown" : "Copy Markdown"}
            copiedLabel={isId ? "Tersalin .md" : "Copied .md"}
          />
        </div>

        <div data-reveal="fade" className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-4">
          <span className="border border-zinc-300 dark:border-zinc-700 px-2 py-0.5">{post.category}</span>
          <span>{post.published_at.slice(0, 10)}</span>
          <span>·</span>
          <span>{post.reading_time}</span>
        </div>

        <SplitText
          as="h1"
          text={title}
          className="font-serif text-3xl md:text-5xl leading-tight tracking-tight mb-6"
        />

        {post.tags.length > 0 && (
          <div data-reveal="fade" className="flex flex-wrap gap-2 pb-8">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div data-reveal="line" className="h-px w-full bg-zinc-200 dark:bg-zinc-800 mb-8" />

        {coverSrc && (
          <div data-reveal="scale" className="mb-10">
            <ImageLightbox
              src={coverSrc}
              alt={title}
              expandLabel={isId ? "Perbesar" : "Expand"}
              closeLabel={isId ? "Tutup" : "Close"}
            />
          </div>
        )}

        <div data-reveal="up">
          <MarkdownContent content={content} />
        </div>

        <div data-reveal="fade">
          <BlogShareBar
            data={{
              title,
              excerpt,
              category: post.category,
              readingTime: post.reading_time,
              publishedDate: post.published_at.slice(0, 10),
              tags: post.tags,
              coverSrc,
              pageUrl,
              slug: post.slug,
              lang: isId ? "id" : "en",
            }}
          />
        </div>

        <div data-reveal="fade">
          <BlogComments
            postId={post.id}
            lang={isId ? "id" : "en"}
            signInNextPath={`/${lang}/blog/${post.slug}`}
            initialComments={initialComments}
            currentUser={currentUser}
          />
        </div>
        </PageReveal>
      </main>
      <Footer />
    </div>
  );
}
