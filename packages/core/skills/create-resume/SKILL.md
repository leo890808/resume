---
name: create-resume
description: Use this skill when the user wants to create, draft, author, or generate a new resume/CV in this open-resume repo. Triggers on "make a resume", "create my CV", "draft a resume for", "generate resume", "new resume". Do NOT use for editing the framework itself — only for authoring content inside the demo app or user's resume components.
---

# Create a resume in open-resume

This skill owns the **workflow** for drafting a new resume. For technical reference (A4 canvas, type scale, ATS rules), consult the **`resume-authoring`** skill. For the built-in template layouts, see **`template-development`**.

You write resume content using the `ResumeTemplate` component from `@open-resume/core` and place it in a new directory under `apps/demo-viewer/resumes/`. Never modify `packages/core/`, `vite.config.ts`, or `turbo.json`.

## Step 1 — Pick a template style

You have two approaches:

### Approach A: Use a core layout (data-driven, faster)

The `ResumeTemplate` component supports 4 built-in layout engines via the `template` prop:

| ID | Style | Font | Description |
|---|---|---|---|
| `classic` | Classic | sans-serif | Clean single-column, Tailwind gray palette |
| `technical` | Technical | monospace | Terminal aesthetic, green-on-black |
| `executive` | Executive | serif | Gold accents, uppercase headings, centered header |
| `creative` | Creative | sans-serif | Indigo sidebar + main content, two-column |

Mark **`classic`** as the recommended default. Use this approach when the user doesn't need a highly custom visual design.

### Approach B: Reference one of the 16 demo templates

The demo viewer ships 16 standalone templates at `apps/demo-viewer/resumes/`. Each is a custom React component — not driven by `ResumeTemplate`. You can use one as a starting point for a visually distinct resume:

| Dir | Style | Font | Palette |
|-----|-------|------|---------|
| `classic` | Traditional serif, gold accents | Noto Serif SC, Georgia | Navy + gold on white |
| `technical` | Terminal hacker aesthetic | JetBrains Mono, Fira Code | Green-on-black |
| `executive` | Premium two-column, navy sidebar | Optima, Georgia | Navy + gold on warm white |
| `creative` | Modern two-column, indigo sidebar | Inter | Deep indigo on white |
| `minimal` | Ultra-clean, light weight, generous whitespace | Inter | Blue accent on white |
| `modern-blue` | Card-based, blue primary, badges | Inter | Blue-600 on light blue |
| `academic` | Formal academic, dark red headings | Noto Serif SC, Georgia | Dark red on white |
| `luxury-dark` | Dark-luxury, gold on black | Cormorant Garamond | Gold on near-black |
| `midnight` | Dark-tech space vibe, amber stars | Inter, SF Mono | Amber on near-black |
| `nature` | Earthy organic, moss-green gradient | Noto Sans SC | Moss green on cream |
| `newspaper` | Old-newspaper, red headers, two-column | PT Serif, Georgia | Red on newsprint |
| `retro` | Typewriter aesthetic, aged paper | Courier Prime, IBM Plex Mono | Brown on aged paper |
| `brutalist` | Raw high-contrast, heavy borders | Helvetica Neue, Impact | Black on white |
| `vibrant` | Colorful gradient, fuchsia/pink/purple | Inter, Plus Jakarta Sans | Purple-to-pink on white |
| `warm` | Cozy friendly, peach-orange gradient | Inter | Orange on warm cream |

When using Approach B, copy the chosen template's `index.tsx` as a starting point and modify it for the user's content.

## Step 2 — Clarify requirements

**Before writing any code**, lock in key decisions. Only skip a question if the user already gave an unambiguous answer — and if you skip, restate your assumption.

First, if the user's request is thin ("make me a resume"), gather: target role, industry, years of experience, and key achievements.

Then ask these in a single multi-question form:

1. **Target role & industry** — what position? (e.g. "Senior Frontend Engineer at a SaaS startup")
2. **Template style** — which style? Pick from core layouts (classic / technical / executive / creative) or one of the 16 demo templates (minimal / modern-blue / academic / luxury-dark / midnight / nature / newspaper / retro / brutalist / vibrant / warm).
3. **Page count** — one page (recommended for <10yr), two pages (senior/executive 10+)
4. **Content density** — concise (≤1 line bullets, 3 per role), standard (4-5 per role), detailed (5-7 per role)
5. **Sections** — Header (always), Professional Summary, Work Experience, Projects, Skills, Education, Certifications, Languages
6. **Design adjustments** — custom accent color, font preference, layout tweaks. Default: "as-is"

After those, ask follow-ups **only if still unclear**: company names, dates, contact info.

## Step 3 — Create the resume directory

Create a new directory under `apps/demo-viewer/resumes/<resume-name>/` with two files:

```
apps/demo-viewer/resumes/<resume-name>/
├── data.ts         # ResumeData constant
└── index.tsx        # React component
```

### `data.ts`

Export a `defaultData` constant with the `ResumeData` type:

```ts
import type { ResumeData } from "@open-resume/core";

export const defaultData: ResumeData = {
  name: "張三",                          // optional display name for the dashboard
  profile: {
    name: "張三",
    title: "資深前端工程師",
    email: "zhang.san@example.com",
    phone: "+886 912 345 678",
    linkedin: "linkedin.com/in/zhangsan",
    github: "github.com/zhangsan",
    summary: "2-3 sentence professional overview.",
  },
  experiences: [
    {
      company: "Company Name",
      location: "Taipei",
      role: "Senior Engineer",
      startDate: "2022-03",
      endDate: "至今",
      highlights: [
        "Achievement bullet 1 with measurable result",
        "Achievement bullet 2",
      ],
    },
  ],
  projects: [
    {
      name: "Project Name",
      techStack: "React · TypeScript · Tailwind",
      description: "Brief description of the project.",
    },
  ],
  skillGroups: [
    { category: "Frontend", skills: ["React", "TypeScript", "Tailwind"] },
  ],
};
```

### `index.tsx`

Wrap the `ResumeTemplate` with `A4Page`. The demo viewer auto-discovers this via `import.meta.glob`:

```tsx
import { A4Page, ResumeTemplate } from "@open-resume/core";
import type { ResumeData } from "@open-resume/core";
import { defaultData } from "./data";

export { defaultData };
export const category = "參考";

export default function MyResume({ data = defaultData }: { data: ResumeData }) {
  return (
    <A4Page>
      <ResumeTemplate data={data} template="classic" />
    </A4Page>
  );
}
```

### Multi-page resumes

Render multiple `<A4Page>` sequentially. Export `multiPage = true`:

```tsx
export { defaultData };
export const category = "參考";
export const multiPage = true;

export default function MyResume({ data = defaultData }: { data: ResumeData }) {
  return (
    <>
      <A4Page>
        <Page1Content data={data} />
      </A4Page>
      <A4Page>
        <Page2Content data={data} />
      </A4Page>
    </>
  );
}
```

## Step 4 — Resume module contract

Each `index.tsx` must export:

| Export | Type | Required | Purpose |
|---|---|---|---|
| `default` | `React.ComponentType<{ data: ResumeData }>` | Yes | Resume render component |
| `defaultData` | `ResumeData` | Yes | Default data for preview |
| `category` | `string` | No | Dashboard folder (default: "參考"). **Always set to `"參考"`** — the dashboard only auto-shows known folders loaded from localStorage, and a custom folder value will cause the resume to be filtered out and invisible. |
| `multiPage` | `boolean` | No | Skip wrapping in A4Page (render your own) |

## Step 5 — Self-review

- [ ] No overflow warnings (red bar / `data-agent-overflow`)
- [ ] Semantic HTML: `header`, `section`, `article`, `h1-h3`, `time`, `address`
- [ ] Contact info in `<address>` with `not-italic`
- [ ] All text sizes fit the A4 page
- [ ] Print preview (Ctrl+P) renders correctly
- [ ] ATS test: copy-paste reads linearly
- [ ] Data matches what the user asked for

## Step 6 — Hand off

Tell the user:
- Resume created at `apps/demo-viewer/resumes/<name>/`
- Template style chosen
- Run `pnpm dev:demo` to view at `http://localhost:6010`
- The resume auto-appears in the dashboard (glob-based discovery)
- Any overflow warnings to be aware of

Do not run the dev server yourself unless asked.
