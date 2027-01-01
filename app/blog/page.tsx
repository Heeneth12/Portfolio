import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import SubscribeForm from "@/components/SubscribeForm";
import { formatDate, getAllPosts, postDate } from "@/lib/blog";
import { BLOG_DESCRIPTION, PERSON_ID, SITE_NAME, absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Blog",
  description: BLOG_DESCRIPTION,
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    url: "/blog",
    title: `Blog | ${SITE_NAME}`,
    description: BLOG_DESCRIPTION,
    siteName: SITE_NAME,
  },
};

export default function BlogIndex() {
  const posts = getAllPosts();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `${SITE_NAME} · Blog`,
    description: BLOG_DESCRIPTION,
    url: absoluteUrl("/blog"),
    author: { "@id": PERSON_ID },
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: absoluteUrl(`/blog/${p.slug}`),
      datePublished: postDate(p.date).toISOString(),
    })),
  };

  return (
    <div className="flex min-h-screen justify-center bg-zinc-50 font-sans text-zinc-900 dark:bg-black dark:text-zinc-50">
      <main className="w-full max-w-2xl px-8 py-12 sm:px-4 sm:py-18">
        <JsonLd data={structuredData} />
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Home
        </Link>

        <h1 className="mt-8 text-3xl sm:text-4xl font-bold tracking-tight">
          Blog
        </h1>
        <p className="mt-2 text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
          Notes on software, AI, and what nature keeps teaching us.
        </p>
        <p className="mt-2 text-xs text-zinc-500">
          Follow along by email below, or via{" "}
          <a href="/blog/rss.xml" className="underline underline-offset-4 hover:text-zinc-900 dark:hover:text-zinc-100">RSS</a>.
        </p>

        {posts.length === 0 ? (
          <p className="mt-16 text-sm text-zinc-500">
            First posts are on their way.
          </p>
        ) : (
          <ul className="mt-12 flex flex-col">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group flex flex-col gap-1 border-t border-zinc-200 dark:border-zinc-800 py-6">
                  <div className="flex items-center gap-2 text-xs text-zinc-500 tabular-nums">
                    <time dateTime={post.date}>{formatDate(post.date)}</time>
                    <span aria-hidden>·</span>
                    <span>{post.readingMinutes} min read</span>
                    {post.draft && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                        Draft
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg sm:text-xl font-semibold group-hover:underline underline-offset-4 decoration-zinc-400">
                    {post.title}
                  </h2>
                  {post.description && (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {post.description}
                    </p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <SubscribeForm className="mt-12" />
      </main>
    </div>
  );
}
