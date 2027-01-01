import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { formatDate, getAllPosts, getPost, postDate } from "@/lib/blog";
import JsonLd from "@/components/JsonLd";
import SubscribeForm from "@/components/SubscribeForm";
import { FULL_NAME, PERSON_ID, SITE_NAME, SITE_URL, X_HANDLE, absoluteUrl } from "@/lib/site";
import NeuralNetPlayground from "@/components/blog/NeuralNetPlayground";

// Interactive pieces a post can drop in with: <div data-widget="name"></div>
const WIDGETS: Record<string, () => React.ReactNode> = {
  "nn-playground": () => <NeuralNetPlayground />,
};
const WIDGET_RE = /<div data-widget="([a-z0-9-]+)"><\/div>/;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    authors: [{ name: FULL_NAME, url: SITE_URL }],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.description,
      siteName: SITE_NAME,
      publishedTime: postDate(post.date).toISOString(),
      authors: [SITE_URL],
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      creator: X_HANDLE,
    },
    ...(post.draft && { robots: { index: false, follow: false } }),
  };
}

export default async function BlogPost({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  const url = absoluteUrl(`/blog/${post.slug}`);
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.description,
        url,
        mainEntityOfPage: url,
        image: `${url}/opengraph-image`,
        datePublished: postDate(post.date).toISOString(),
        dateModified: postDate(post.date).toISOString(),
        keywords: post.tags.join(", "),
        wordCount: post.wordCount,
        inLanguage: "en",
        author: { "@type": "Person", "@id": PERSON_ID, name: FULL_NAME, url: SITE_URL },
        publisher: { "@type": "Person", "@id": PERSON_ID, name: FULL_NAME, url: SITE_URL },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Blog", item: absoluteUrl("/blog") },
          { "@type": "ListItem", position: 3, name: post.title, item: url },
        ],
      },
    ],
  };

  return (
    <div className="flex min-h-screen justify-center bg-zinc-50 font-sans text-zinc-900 dark:bg-black dark:text-zinc-50">
      <main className="w-full max-w-2xl px-8 py-12 sm:px-4 sm:py-18">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          All posts
        </Link>

        <JsonLd data={structuredData} />
        <article className="mt-8">
          <header className="mb-10">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              {post.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-zinc-500 tabular-nums">
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              <span aria-hidden>·</span>
              <span>{post.readingMinutes} min read</span>
              {post.draft && (
                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                  Draft
                </span>
              )}
            </div>
            {post.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-zinc-100 dark:bg-zinc-800 px-2 py-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </header>

          {post.html.split(new RegExp(WIDGET_RE.source, "g")).map((part, i) =>
            i % 2 === 1 ? (
              <div key={i}>{WIDGETS[part]?.() ?? null}</div>
            ) : (
              <div
                key={i}
                className="prose prose-zinc dark:prose-invert max-w-none prose-headings:tracking-tight prose-a:underline-offset-4 prose-img:rounded-lg prose-pre:bg-zinc-900 prose-pre:text-zinc-100"
                dangerouslySetInnerHTML={{ __html: part }}
              />
            ),
          )}
        </article>

        <SubscribeForm
          className="mt-16"
          title="Enjoyed this?"
          description="Get the next post in your inbox: hands-on explainers on AI, neural networks and software engineering. No spam, unsubscribe anytime."
        />

        <footer className="mt-10 border-t border-zinc-200 dark:border-zinc-800 pt-6 text-sm text-zinc-500">
          <Link href="/blog" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
            ← More posts
          </Link>
        </footer>
      </main>
    </div>
  );
}
