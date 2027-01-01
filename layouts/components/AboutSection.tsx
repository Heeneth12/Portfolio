export default function AboutSection() {
  return (
    <section className="mt-12">
      <h2 className="text-xl font-bold">About</h2>

      <div
        className="
          text-zinc-600 dark:text-zinc-400
          text-xs sm:text-base
          font-semibold
          leading-relaxed
          text-left sm:text-justify
        ">
        <p>
          I'm a software developer with 3+ years of experience and a
          <span className="underline decoration-zinc-400 underline-offset-4 mx-1 cursor-pointer hover:text-black dark:hover:text-white transition-colors">
            degree in Computer Science
          </span>
          . These days I'm diving deep into the world of
          <span className="underline decoration-zinc-400 underline-offset-4 mx-1 cursor-pointer hover:text-black dark:hover:text-white transition-colors font-bold">
            Artificial Intelligence
          </span>
          , exploring
          <span className="underline decoration-zinc-400 underline-offset-4 mx-1 cursor-pointer hover:text-black dark:hover:text-white transition-colors">
            Neural Networks
          </span>
          ,
          <span className="underline decoration-zinc-400 underline-offset-4 mx-1 cursor-pointer hover:text-black dark:hover:text-white transition-colors">
            Large Language Models
          </span>
          , Machine Learning, and everything in between. I love building
          products and turning new ideas into real, working software.
        </p>
      </div>
    </section>
  );
}
