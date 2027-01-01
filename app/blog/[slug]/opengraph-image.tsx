import { ImageResponse } from "next/og";
import { formatDate, getAllPosts, getPost } from "@/lib/blog";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const alt = "Blog post by Heeneth Sai";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

// The card people see when a post is shared on X, LinkedIn, WhatsApp, etc.
export default async function PostImage({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  const title = post?.title ?? SITE_NAME;
  const host = new URL(SITE_URL).host;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 88px",
          background: "#fafafa",
          fontFamily: "sans-serif",
        }}>
        <div style={{ display: "flex", fontSize: 28, color: "#71717a", letterSpacing: 2 }}>
          {`${host}/blog`}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: title.length > 60 ? 60 : 72,
              fontWeight: 700,
              color: "#18181b",
              lineHeight: 1.1,
              letterSpacing: -1,
            }}>
            {title}
          </div>
          {post?.description && (
            <div style={{ fontSize: 30, color: "#52525b", marginTop: 24, lineHeight: 1.35 }}>
              {post.description.length > 140 ? `${post.description.slice(0, 137)}…` : post.description}
            </div>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 28, color: "#3f3f46" }}>
          <div style={{ display: "flex", fontWeight: 600 }}>{SITE_NAME}</div>
          <div style={{ display: "flex", color: "#71717a" }}>
            {post ? `${formatDate(post.date)} · ${post.readingMinutes} min read` : ""}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
