import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Heeneth Sai | Software Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const photo = await readFile(
    join(process.cwd(), "assets/images/profile_pic.jpeg"),
  );
  const photoSrc = `data:image/jpeg;base64,${photo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "80px 96px",
          background: "#fafafa",
          fontFamily: "sans-serif",
        }}>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 700 }}>
          <div style={{ fontSize: 72, fontWeight: 700, color: "#18181b" }}>
            Heeneth Sai
          </div>
          <div style={{ fontSize: 40, color: "#3f3f46", marginTop: 16 }}>
            Software Engineer.
          </div>
          <div style={{ fontSize: 34, color: "#71717a", marginTop: 8 }}>
            Being human, learning from nature.
          </div>
          <div style={{ display: "flex", gap: 14, marginTop: 48 }}>
            {["Generative AI", "LLMs", "System Design", "Java"].map((t) => (
              <div
                key={t}
                style={{
                  background: "#18181b",
                  color: "#fafafa",
                  fontSize: 24,
                  padding: "10px 22px",
                  borderRadius: 999,
                }}>
                {t}
              </div>
            ))}
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoSrc}
          width={260}
          height={260}
          style={{ borderRadius: 999, border: "6px solid #e4e4e7" }}
          alt=""
        />
      </div>
    ),
    size,
  );
}
