import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

const BLOG_DIR = path.join(process.cwd(), "content/blog");

export type PostMeta = {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD, optionally with a time: YYYY-MM-DDTHH:mm
  description: string;
  tags: string[];
  draft: boolean;
  readingMinutes: number;
  wordCount: number;
};

export type Post = PostMeta & { html: string };

// Drafts show while you run `npm run dev`, never on the live site.
const showDrafts = process.env.NODE_ENV !== "production";

function readPost(file: string): Post {
  const slug = file.replace(/\.md$/, "");
  const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf8");
  const { data, content } = matter(raw);

  const words = content.trim().split(/\s+/).length;
  const date =
    data.date instanceof Date
      ? data.date.toISOString().slice(0, 10)
      : String(data.date ?? "");

  return {
    slug,
    title: String(data.title ?? slug),
    date,
    description: String(data.description ?? ""),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    draft: Boolean(data.draft),
    readingMinutes: Math.max(1, Math.round(words / 220)),
    wordCount: words,
    html: marked.parse(content, { async: false }),
  };
}

export function getAllPosts(): PostMeta[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith(".md"))
    .map(readPost)
    .filter((p) => showDrafts || !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
    .map(({ html: _html, ...meta }) => meta);
}

export function getPost(slug: string): Post | null {
  const file = `${slug}.md`;
  if (!/^[a-z0-9-]+$/.test(slug) || !fs.existsSync(path.join(BLOG_DIR, file))) {
    return null;
  }
  const post = readPost(file);
  if (post.draft && !showDrafts) return null;
  return post;
}

// A post's date as a Date (the calendar day, in UTC).
export function postDate(date: string) {
  return new Date(`${date.slice(0, 10)}T00:00:00Z`);
}

export function formatDate(date: string) {
  return new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
