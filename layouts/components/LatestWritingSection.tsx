import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatDate, getAllPosts } from "@/lib/blog";
import SubscribeForm from "@/components/SubscribeForm";

export default function LatestWritingSection() {
  const posts = getAllPosts().slice(0, 3);
  if (posts.length === 0) return null;

  return (
    <section className="mt-12">
      <div className="mb-2 flex items-baseline justify-between sm:mb-4">
        <h2 className="text-lg font-bold sm:text-xl">Latest Writing</h2>
        <Link
          href="/blog"
          className="inline-flex items-center gap-1 text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100">
          All posts <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <ul className="flex flex-col">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/blog/${post.slug}`}
              className="group flex flex-col gap-1 border-t border-zinc-200 py-4 dark:border-zinc-800">
              <div className="flex items-center gap-2 text-xs text-zinc-500 tabular-nums">
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                <span aria-hidden>·</span>
                <span>{post.readingMinutes} min read</span>
              </div>
              <h3 className="font-semibold tracking-tight text-zinc-900 transition-colors group-hover:text-zinc-600 dark:text-zinc-50 dark:group-hover:text-zinc-300 sm:text-lg">
                {post.title}
              </h3>
              <p className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">{post.description}</p>
            </Link>
          </li>
        ))}
      </ul>

      <SubscribeForm className="mt-4" />
    </section>
  );
}
