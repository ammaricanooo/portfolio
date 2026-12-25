import type { Metadata } from "next";
import SignInClient from "../../components/SignInClient";
import { buildPageMetadata } from "../../lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return buildPageMetadata({
    lang,
    path: "/signin",
    title: "Sign In",
    description: "Sign in to continue.",
    noIndex: true,
  });
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  return (
    <SignInClient
      nextPath={params.next || "/en/admin"}
      initialError={params.error}
    />
  );
}
