import AboutSection from "@/layouts/components/AboutSection";
import ContactSection from "@/layouts/components/ContactSection";
import EducationSection from "@/layouts/components/EducationSection";
import Header from "@/layouts/components/Header";
import { PortfolioDock } from "@/layouts/components/PortfolioDock";
import ProjectsSection from "@/layouts/components/ProjectsSection";
import LatestWritingSection from "@/layouts/components/LatestWritingSection";
import SkillsSection from "@/layouts/components/SkillsSection";
import WorkExperienceSection from "@/layouts/components/WorkExperienceSection";
import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { FULL_NAME, JOB_TITLE, PERSON_ID, SITE_DESCRIPTION, SITE_NAME, SITE_URL, SOCIALS, absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: FULL_NAME,
      alternateName: SITE_NAME,
      url: SITE_URL,
      image: absoluteUrl("/opengraph-image"),
      jobTitle: JOB_TITLE,
      description: SITE_DESCRIPTION,
      worksFor: { "@type": "Organization", name: "Citi" },
      alumniOf: { "@type": "CollegeOrUniversity", name: "SRM University" },
      knowsAbout: [
        "Generative AI",
        "Large Language Models",
        "Retrieval-Augmented Generation",
        "Model Context Protocol",
        "Neural Networks",
        "Machine Learning",
        "System Design",
        "Microservices",
        "Java",
        "Spring Boot",
      ],
      sameAs: SOCIALS,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      publisher: { "@id": PERSON_ID },
      inLanguage: "en",
    },
  ],
};

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans text-zinc-900 dark:bg-black dark:text-zinc-50">
      <main className="flex min-h-screen w-full max-w-2xl flex-col py-12 px-8 sm:py-18 sm:px-4">
        <JsonLd data={structuredData} />
        <Header />
        <AboutSection />
        <WorkExperienceSection />
        <EducationSection />
        <SkillsSection />
        <ProjectsSection/>
        <LatestWritingSection />
        <ContactSection />
        <PortfolioDock />
      </main>
    </div>
  );
}
