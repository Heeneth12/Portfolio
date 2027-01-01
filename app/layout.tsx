import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = "https://heeneth.vercel.app";
const TITLE = "Heeneth Sai | Software Engineer";
const DESCRIPTION =
  "Software Engineer building AI systems, LLM agents and scalable Java / Spring Boot architectures. Being human, learning from nature.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  authors: [{ name: "Atturu Venkat Heeneth Sai" }],
  keywords: [
    "Heeneth Sai",
    "Software Engineer",
    "Generative AI",
    "LLM",
    "RAG",
    "MCP",
    "Java",
    "Spring Boot",
    "System Design",
  ],
  openGraph: {
    type: "website",
    url: SITE_URL,
    title: TITLE,
    description: DESCRIPTION,
    siteName: "Heeneth Sai",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
