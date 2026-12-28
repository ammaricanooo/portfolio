import { NextResponse } from "next/server";
import { DEFAULT_GITHUB_USERNAME } from "../../lib/constants";

const FETCH_TIMEOUT_MS = 8000;

export interface GitHubRepoSummary {
  name: string;
  description: string | null;
  url: string;
  language: string | null;
  stars: number;
  forks: number;
  updatedAt: string;
}

export interface GitHubLanguageShare {
  language: string;
  count: number;
  percentage: number;
}

export interface GitHubContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface GitHubDashboardPayload {
  available: boolean;
  username: string;
  profileUrl: string;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
  publicRepos: number;
  followers: number;
  following: number;
  totalStars: number;
  totalForks: number;
  totalContributions: number;
  contributions: GitHubContributionDay[];
  languages: GitHubLanguageShare[];
  recentRepos: GitHubRepoSummary[];
  fetchedAt: string;
}

interface RawGitHubRepo {
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  fork: boolean;
}

async function fetchContributions(username: string): Promise<{
  total: number;
  days: GitHubContributionDay[];
}> {
  const token = process.env.GITHUB_TOKEN?.trim();

  if (token) {
    try {
      const gqlRes = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "User-Agent": "ammaricano-portfolio",
        },
        body: JSON.stringify({
          query: `query($login:String!) {
            user(login:$login) {
              contributionsCollection {
                contributionCalendar {
                  totalContributions
                  weeks {
                    contributionDays {
                      date
                      contributionCount
                      contributionLevel
                    }
                  }
                }
              }
            }
          }`,
          variables: { login: username },
        }),
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });

      if (gqlRes.ok) {
        const json = (await gqlRes.json()) as {
          data?: {
            user?: {
              contributionsCollection?: {
                contributionCalendar?: {
                  totalContributions?: number;
                  weeks?: Array<{
                    contributionDays: Array<{
                      date: string;
                      contributionCount: number;
                      contributionLevel: string;
                    }>;
                  }>;
                };
              };
            };
          };
        };
        const cal = json.data?.user?.contributionsCollection?.contributionCalendar;
        if (cal?.weeks) {
          const levelMap: Record<string, 0 | 1 | 2 | 3 | 4> = {
            NONE: 0,
            FIRST_QUARTILE: 1,
            SECOND_QUARTILE: 2,
            THIRD_QUARTILE: 3,
            FOURTH_QUARTILE: 4,
          };
          const days: GitHubContributionDay[] = cal.weeks.flatMap((w) =>
            w.contributionDays.map((d) => ({
              date: d.date,
              count: d.contributionCount,
              level: levelMap[d.contributionLevel] ?? 0,
            }))
          );
          return { total: cal.totalContributions ?? 0, days };
        }
      }
    } catch (err) {
      // Fall through to public contributions endpoint
      console.warn("[github] GraphQL contributions failed:", err);
    }
  }

  // Fallback: public non-auth contributions feed (real GitHub data)
  try {
    const pubRes = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) }
    );
    if (pubRes.ok) {
      const json = (await pubRes.json()) as {
        total?: { lastYear?: number };
        contributions?: Array<{ date: string; count: number; level: number }>;
      };
      const days: GitHubContributionDay[] = Array.isArray(json.contributions)
        ? json.contributions.map((d) => ({
            date: d.date,
            count: d.count || 0,
            level: Math.min(4, Math.max(0, d.level || 0)) as 0 | 1 | 2 | 3 | 4,
          }))
        : [];
      const total =
        json.total?.lastYear ?? days.reduce((sum, d) => sum + d.count, 0);
      return { total, days };
    }
  } catch (err) {
    // Graceful empty fallback
    console.warn("[github] Public contributions fallback failed:", err);
  }

  return { total: 0, days: [] };
}

export async function GET() {
  const username = process.env.NEXT_PUBLIC_GITHUB_USERNAME || DEFAULT_GITHUB_USERNAME;
  const profileUrl = `https://github.com/${username}`;

  try {
    const headers: HeadersInit = {
      Accept: "application/vnd.github+json",
      "User-Agent": "ammaricano-portfolio",
    };
    if (process.env.GITHUB_TOKEN?.trim()) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN.trim()}`;
    }

    const [userRes, reposRes, contrib] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        headers,
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
        {
          headers,
          next: { revalidate: 3600 },
          signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        }
      ),
      fetchContributions(username),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      console.warn(
        `[github] REST API unavailable (user=${userRes.status}, repos=${reposRes.status})`
      );
      return NextResponse.json<GitHubDashboardPayload>({
        available: false,
        username,
        profileUrl,
        name: "Ammar Abdul Malik",
        bio: null,
        avatarUrl: null,
        publicRepos: 0,
        followers: 0,
        following: 0,
        totalStars: 0,
        totalForks: 0,
        totalContributions: contrib.total,
        contributions: contrib.days,
        languages: [],
        recentRepos: [],
        fetchedAt: new Date().toISOString(),
      });
    }

    const user = (await userRes.json()) as {
      name?: string | null;
      bio?: string | null;
      avatar_url?: string | null;
      public_repos?: number;
      followers?: number;
      following?: number;
    };
    const repos = (await reposRes.json()) as RawGitHubRepo[];
    const ownRepos = Array.isArray(repos) ? repos.filter((r) => !r.fork) : [];

    const totalStars = ownRepos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
    const totalForks = ownRepos.reduce((sum, r) => sum + (r.forks_count || 0), 0);

    const langCounts = new Map<string, number>();
    ownRepos.forEach((r) => {
      if (!r.language) return;
      langCounts.set(r.language, (langCounts.get(r.language) ?? 0) + 1);
    });

    const totalWithLang = Array.from(langCounts.values()).reduce((a, b) => a + b, 0);
    const languages: GitHubLanguageShare[] = Array.from(langCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([language, count]) => ({
        language,
        count,
        percentage: totalWithLang > 0 ? Math.round((count / totalWithLang) * 100) : 0,
      }));

    const recentRepos: GitHubRepoSummary[] = ownRepos.slice(0, 6).map((r) => ({
      name: r.name,
      description: r.description,
      url: r.html_url,
      language: r.language,
      stars: r.stargazers_count || 0,
      forks: r.forks_count || 0,
      updatedAt: r.updated_at,
    }));

    return NextResponse.json<GitHubDashboardPayload>({
      available: true,
      username,
      profileUrl,
      name: user.name || username,
      bio: user.bio ?? null,
      avatarUrl: user.avatar_url ?? null,
      publicRepos: user.public_repos ?? ownRepos.length,
      followers: user.followers ?? 0,
      following: user.following ?? 0,
      totalStars,
      totalForks,
      totalContributions: contrib.total,
      contributions: contrib.days,
      languages,
      recentRepos,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.warn("[github] Unexpected fetch error:", err);
    return NextResponse.json<GitHubDashboardPayload>({
      available: false,
      username,
      profileUrl,
      name: "Ammar Abdul Malik",
      bio: null,
      avatarUrl: null,
      publicRepos: 0,
      followers: 0,
      following: 0,
      totalStars: 0,
      totalForks: 0,
      totalContributions: 0,
      contributions: [],
      languages: [],
      recentRepos: [],
      fetchedAt: new Date().toISOString(),
    });
  }
}
