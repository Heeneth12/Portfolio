// One place for the facts search engines and social cards read about the site.
export const SITE_URL = "https://heeneth.vercel.app";
export const SITE_NAME = "Heeneth Sai";
export const FULL_NAME = "Atturu Venkat Heeneth Sai";
export const JOB_TITLE = "Software Engineer";
export const SITE_DESCRIPTION =
  "Software Engineer building AI systems, LLM agents and scalable Java / Spring Boot architectures. Being human, learning from nature.";
export const BLOG_DESCRIPTION =
  "Hands-on explainers on neural networks, LLMs and software engineering, with diagrams and interactive demos.";
export const X_HANDLE = "@HeenethSai";

export const SOCIALS = [
  "https://github.com/Heeneth12",
  "https://www.linkedin.com/in/atturu-venkat-heeneth-sai/",
  "https://x.com/HeenethSai",
];

export const absoluteUrl = (path = "/") => new URL(path, SITE_URL).toString();

// Marks the person behind the site; posts point back to it by @id.
export const PERSON_ID = `${SITE_URL}/#person`;
