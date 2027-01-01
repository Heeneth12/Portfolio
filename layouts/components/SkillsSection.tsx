const SKILL_GROUPS = [
  {
    title: "AI & LLM Engineering",
    skills: [
      "Generative AI",
      "LLMs",
      "RAG",
      "MCP",
      "Agentic AI",
      "Prompt Engineering",
      "Neural Networks",
      "Machine Learning",
    ],
  },
  {
    title: "Architecture & System Design",
    skills: [
      "System Design",
      "Microservices",
      "Domain-Driven Design",
      "CQRS",
      "Event-Driven Architecture",
      "Distributed Systems",
      "Legacy Modernization",
    ],
  },
  {
    title: "Backend & Languages",
    skills: ["Java", "Spring Boot", "Python", "TypeScript", "Angular"],
  },
  {
    title: "Data & Messaging",
    skills: ["Kafka", "RabbitMQ", "Redis", "PostgreSQL", "MySQL"],
  },
  {
    title: "Cloud & DevOps",
    skills: ["Docker", "Kubernetes", "CI/CD"],
  },
];

export default function SkillsSection() {
  return (
    <section className="mt-6 sm:mt-10">
      <h2 className="mb-3 sm:mb-4 text-lg sm:text-xl font-bold">Skills</h2>

      <div className="flex flex-col gap-4 sm:gap-5">
        {SKILL_GROUPS.map((group) => (
          <div key={group.title}>
            <h3 className="mb-2 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {group.title}
            </h3>
            <div className="flex flex-wrap gap-2 sm:gap-3">
              {group.skills.map((skill) => (
                <div
                  key={skill}
                  className="
                    rounded-full
                    bg-zinc-900 dark:bg-zinc-100
                    px-3 py-1.5 sm:px-4 sm:py-2
                    text-xs sm:text-sm font-medium
                    text-zinc-50 dark:text-zinc-900
                    transition-all duration-200
                    hover:bg-zinc-700 dark:hover:bg-zinc-300
                    hover:scale-105
                    cursor-default
                    whitespace-nowrap
                  ">
                  {skill}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
