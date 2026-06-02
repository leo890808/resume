import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <div className="mb-8 flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg">
        <span className="text-3xl font-bold text-white">R</span>
      </div>
      <h1 className="mb-4 text-4xl font-extrabold tracking-tight text-[var(--color-fd-foreground)] sm:text-5xl">
        open-resume
      </h1>
      <p className="mb-8 max-w-xl text-lg text-[var(--color-fd-muted-foreground)]">
        A resume framework built for agents. Describe your resume in natural
        language — your coding agent writes the React.
      </p>
      <div className="flex items-center gap-4">
        <Link
          href="/docs"
          className="rounded-xl bg-[var(--color-fd-primary)] px-6 py-3 font-semibold text-[var(--color-fd-primary-foreground)] shadow-sm transition-all hover:opacity-90"
        >
          Get Started
        </Link>
        <Link
          href="https://github.com/leo890808/resume"
          className="rounded-xl border border-[var(--color-fd-border)] px-6 py-3 font-semibold text-[var(--color-fd-foreground)] transition-all hover:bg-[var(--color-fd-accent)] hover:text-[var(--color-fd-accent-foreground)]"
        >
          GitHub
        </Link>
      </div>
      <div className="mt-20 grid gap-6 sm:grid-cols-3">
        {[
          {
            title: "Agent-native",
            desc: "Works with Claude Code, Codex, Cursor. Built-in skills guide agents to write perfect A4 resumes.",
          },
          {
            title: "A4 Hard Canvas",
            desc: "Strict 210mm × 297mm boundaries with ResizeObserver overflow detection. Print-ready every time.",
          },
          {
            title: "Visual Inspector",
            desc: "Click-to-edit styles, real-time data editing, comment widget, undo/redo, and PDF/Word export.",
          },
        ].map((card) => (
          <div
            key={card.title}
            className="rounded-xl border border-[var(--color-fd-border)] bg-[var(--color-fd-card)] p-6 text-left"
          >
            <h3 className="mb-2 font-semibold text-[var(--color-fd-foreground)]">
              {card.title}
            </h3>
            <p className="text-sm text-[var(--color-fd-muted-foreground)]">
              {card.desc}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}
