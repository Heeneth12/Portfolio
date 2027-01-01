"use client";

import { useState } from "react";
import Image, { type StaticImageData } from "next/image";
import { ChevronDown } from "lucide-react";
import AG from "@/assets/images/AG.jpg";
import BG from "@/assets/images/bridgelabz.jpg";
import CITI from "@/assets/images/citi.svg";

type Experience = {
  company: string;
  role: string;
  date: string;
  logo?: StaticImageData;
  initials?: string;
  logoFit?: string;
  color: string;
  description: string;
};

const WORK_EXPERIENCE: Experience[] = [
  {
    company: "Citi",
    role: "Software Engineer – AI-Driven Modernization",
    date: "Jul 2026 – Present",
    logo: CITI,
    color: "bg-white p-1.5 ring-1 ring-zinc-200 dark:ring-zinc-700",
    logoFit: "object-contain",
    description: `
      Designed and built an Agentic AI Migration Framework (Devin, Claude, MCP) that reverse-engineers legacy code, generates Java 17 / Spring Boot services, and validates functional parity – delivering migrations 4x faster with far less hand-written developer code.
      Re-architected a legacy .NET monolith by replacing the old layered (N-tier) architecture with Domain-Driven Design (DDD) and CQRS, splitting write and read models into independently deployable Spring Boot microservices with an Angular 18 frontend.
      Retired legacy scheduled batch jobs and replaced them with an event-driven, real-time message queue (MQ) pipeline, giving users live transaction status tracking instead of delayed batch updates.
      Own the rollout and scaling of AI developer tooling across the team – building reusable agents, prompt playbooks, and engineering guardrails (review gates, security and test-coverage checks) for safe AI use in a regulated banking environment.
      Built shared cross-cutting components (security, logging, exception handling, auditing) and re-engineered the KYC onboarding workflow, cutting manual onboarding effort by 40%; shipped via Docker, CI/CD, and JUnit/Mockito parity tests.
    `,
  },
  {
    company: "Dr. Agarwal's Health Care Limited",
    role: "Software Developer",
    date: "Apr 2024 – Jun 2026",
    logo: AG,
    color: "bg-indigo-600",
    description: `
      Built and deployed a Progressive Web Application (PWA) for patient report management, reducing report retrieval times by 30% across 500+ healthcare professionals — eliminating legacy paper-based lookups entirely.
      Led migration of a monolithic legacy system to Java 17 (Spring Boot) with SOLID principles and Design Patterns, paired with an Angular 18 + Redux frontend; cut onboarding time for new developers by standardizing modules.
      Designed and owned REST APIs across a 12-service Microservices architecture using Spring Boot, Hibernate, and JPA; wrote JUnit unit and integration tests covering critical data-flow paths.
      Implemented an event-driven architecture using RabbitMQ for inter-service messaging and Apache Kafka for real-time data streaming and visualization.
      Implemented OTP-based authentication with Redis session caching and Spring Security RBAC, reducing unauthorized access incidents to zero post-deployment.
    `,
  },
  {
    company: "BridgeLabz",
    role: "Software Developer Intern",
    date: "Nov 2023 – Jan 2024",
    logo: BG,
    color: "bg-green-500",
    description: `
    Assisted in developing REST-based microservices using Spring Boot, applying JPA (Hibernate ORM), Java Collections, and Streams API to improve code efficiency.
    Built Single Page Applications (SPAs) with Angular, using Angular Router, Injectable Services, and Redux for asynchronous state management and improved UI responsiveness.
    Implemented Spring Security with CORS configuration and integrated Java Mail Service to support secure access and user notifications.
    `,
  },
];

export default function WorkExperienceSection() {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const toggleExpand = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  return (
    <section className="mt-8 sm:mt-12">
      <h2 className="mb-2 sm:mb-4 text-lg sm:text-xl font-bold">
        Work Experience
      </h2>
      <div className="flex flex-col gap-3 sm:gap-6">
        {WORK_EXPERIENCE.map((exp, index) => (
          <div
            key={index}
            className="overflow-hidden transition-all duration-200 mb-2">
            <div
              onClick={() => toggleExpand(index)}
              className="flex items-start justify-between gap-3 cursor-pointer select-none">
              {/* Left Side: Logo + Text */}
              <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
                <div
                  className={`flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full overflow-hidden ${exp.color}`}>
                  {exp.logo ? (
                    <Image
                      src={exp.logo}
                      alt={`${exp.company} logo`}
                      width={48}
                      height={48}
                      className={`${exp.logoFit ?? "object-cover"} h-full w-full`}
                    />
                  ) : (
                    <span className="text-white font-bold text-xs sm:text-sm lowercase tracking-tight">
                      {exp.initials}
                    </span>
                  )}
                </div>

                <div className="flex flex-col min-w-0 pt-0.5">
                  <h3 className="font-semibold text-sm sm:text-base text-zinc-900 dark:text-zinc-100 truncate pr-2">
                    {exp.company}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 truncate">
                    {exp.role}
                  </p>
                  {/* Date shows here on very small mobile screens if you prefer, 
                      but keeping it on the right looks cleaner usually. 
                      Below keeps the current layout but shrinks text. */}
                </div>
              </div>

              {/* Right Side: Date + Chevron */}
              <div className="flex flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-3 shrink-0 pt-0.5">
                <div className="text-[10px] sm:text-sm text-zinc-400 dark:text-zinc-500 tabular-nums whitespace-nowrap">
                  {exp.date}
                </div>
                <ChevronDown
                  className={`w-4 h-4 sm:w-5 sm:h-5 text-zinc-400 transition-transform duration-200 ${
                    expandedIndex === index ? "rotate-180" : ""
                  }`}
                />
              </div>
            </div>

            {/* Expanded Description */}
            <div
              className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                expandedIndex === index ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}>
              <div className="overflow-hidden">
                {/* Mobile: px-3 (aligns with outer padding) + pl-[3.25rem] (pushes text past logo)
                   Desktop: pl-20 (pushes text past larger logo)
                */}
                <div className="px-3 pb-4 pt-1 sm:pl-20 sm:pr-12 pl-[3.25rem]">
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 whitespace-pre-line">
                    {exp.description}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
