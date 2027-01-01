import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { formatDate, getAllPosts, getPost } from "@/lib/blog";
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
  return {
    title: `${post.title} | Heeneth Sai`,
    description: post.description,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      publishedTime: post.date,
    },
  };
}

export default async function BlogPost({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  return (
    <div className="flex min-h-screen justify-center bg-zinc-50 font-sans text-zinc-900 dark:bg-black dark:text-zinc-50">
      <main className="w-full max-w-2xl px-8 py-12 sm:px-4 sm:py-18">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          All posts
        </Link>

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

        <footer className="mt-16 border-t border-zinc-200 dark:border-zinc-800 pt-6 text-sm text-zinc-500">
          <Link href="/blog" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
            ← More posts
          </Link>
        </footer>
      </main>
    </div>
  );
}
