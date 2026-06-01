---
name: template-development
description: Use this skill when creating, modifying, or understanding resume template layouts. Covers the 4 core layouts in @open-resume/core (classic, technical, executive, creative), the 16 demo templates in apps/demo-viewer/resumes/, the CSSProperties + Tailwind rendering pattern, and how to add new layouts. Do NOT use for authoring resume content — use `create-resume` for that.
---

# Template development — building resume layouts

This skill covers the built-in template layout system in `@open-resume/core`. Resume templates are React components in `packages/core/src/components/ResumeTemplate.tsx` that render `ResumeData` into styled HTML.

If you're drafting new resume **content** (not layouts), use the **`create-resume`** skill instead.

## Architecture — two layers

There are two layers of templates:

### Layer 1: Core layouts (`@open-resume/core`)

The `ResumeTemplate` component in `packages/core/src/components/ResumeTemplate.tsx` provides 4 built-in layout engines via the `template` prop:

```
ResumeTemplate (component)
├── prop: template → "classic" | "technical" | "executive" | "creative"
├── applies root CSSProperties by template (fontFamily, color, backgroundColor)
└── dispatches to layout component:
    ├── ClassicLayout     → sans-serif, Tailwind gray palette
    ├── TechnicalLayout   → monospace, green-on-black terminal
    ├── ExecutiveLayout   → serif, gold accents, uppercase
    └── CreativeLayout    → indigo sidebar, two-column
```

#### ClassicLayout
- **Style**: Clean, professional, single-column 
- **Font**: `ui-sans-serif, system-ui, sans-serif`
- **Color**: `#111827` (Tailwind gray-900)
- **Structure**: `header > address` → ExperienceSection → ProjectsSection → SkillsSection
- **Key classes**: `text-gray-*`, `border-gray-300`, `text-xs` body text
- **ATS**: Best choice for machine parsing

#### TechnicalLayout
- **Style**: Terminal/CLI aesthetic 
- **Font**: `ui-monospace, SFMono-Regular, monospace`
- **Color**: `#4ade80` (green-400) on `#09090b` background
- **Structure**: `$ whoami --verbose` header → `// EXPERIENCE_LOG` section → skill files list
- **Details**: Prompt symbols (`$`), bracket dates `[2022-03 - 至今]`, dash bullets

#### ExecutiveLayout
- **Style**: High-end corporate, formal
- **Font**: `ui-serif, Georgia, serif`
- **Color**: `#0f172a` (slate-900) with amber/gold accents
- **Structure**: Centered header with gold divider → two-column experience → skills
- **Details**: Light uppercase tracking, gold `border-amber-700`, italic role

#### CreativeLayout
- **Style**: Modern two-column with colored sidebar
- **Font**: `ui-sans-serif, system-ui, sans-serif`
- **Color**: `#312e81` (indigo-900) with indigo accents
- **Structure**: Left sidebar (avatar initial, name, skills) → right main (experience)
- **Details**: Shadow on avatar, rounded skill pills, indigo timeline dots

### Layer 2: Demo templates (`apps/demo-viewer/resumes/`)

These are standalone custom React components (not using `ResumeTemplate`) that serve as style references. Each lives in its own directory with a custom `index.tsx` + `data.ts`:

| Dir | Style | Font | Palette |
|-----|-------|------|---------|
| `classic` | Traditional serif, gold accents | Noto Serif SC, Georgia | Navy + gold on white |
| `technical` | Terminal hacker aesthetic | JetBrains Mono, Fira Code | Green-on-black |
| `executive` | Premium two-column, navy sidebar | Optima, Georgia | Navy + gold on warm white |
| `creative` | Modern two-column, indigo sidebar | Inter | Deep indigo on white |
| `minimal` | Ultra-clean, light weight | Inter | Blue accent on white |
| `modern-blue` | Card-based, blue primary | Inter | Blue-600 on light blue |
| `academic` | Formal academic, dark red | Noto Serif SC, Georgia | Dark red on white |
| `luxury-dark` | Dark-luxury, gold on black | Cormorant Garamond | Gold on near-black |
| `midnight` | Dark-tech space vibe, amber | Inter, SF Mono | Amber on near-black |
| `nature` | Earthy organic, moss green | Noto Sans SC | Moss green on cream |
| `newspaper` | Old-newspaper, red headers | PT Serif, Georgia | Red on newsprint |
| `retro` | Typewriter, aged paper | Courier Prime, IBM Plex Mono | Brown on aged paper |
| `brutalist` | Raw high-contrast, heavy borders | Helvetica Neue, Impact | Black on white |
| `vibrant` | Colorful gradient, fuchsia/pink | Inter, Plus Jakarta Sans | Purple-to-pink on white |
| `warm` | Cozy, peach-orange gradient | Inter | Orange on warm cream |

When building a new resume, you can either:
- **Use a core layout** via `<ResumeTemplate template="classic">` (faster, data-driven)
- **Write a custom component** referencing one of the 16 demo templates as a starting point

## Rendering pattern

Templates use a mix of Tailwind classes and inline CSSProperties:

```tsx
function ClassicLayout({ data }: { data: ResumeData }) {
  return (
    <>
      <header className="mb-5 border-b border-gray-300 pb-4">
        <h1 className="text-2xl font-bold">{data.profile.name}</h1>
        <p className="text-sm text-gray-600">{data.profile.title}</p>
        <address className="not-italic text-xs text-gray-500 mt-2 flex gap-4">
          <span>{data.profile.email}</span>
          <span>{data.profile.phone}</span>
        </address>
      </header>
      <ExperienceSection experiences={data.experiences} />
      <ProjectsSection projects={data.projects} />
      <SkillsSection skillGroups={data.skillGroups} />
    </>
  );
}
```

Common sub-components shared across layouts:
- `ExperienceSection` — renders `<section>` with `<article>` per experience
- `ProjectsSection` — renders `<section>` with project entries
- `SkillsSection` — renders `<section>` with grouped skills

These use consistent spacing: `space-y-3` between entries, `space-y-0.5` between bullets, `mb-4` between sections.

## Adding a new layout

### As a core layout (inside `ResumeTemplate`)

1. Add a new layout key to the `template` prop type in `ResumeTemplateProps`:
   ```ts
   template?: "classic" | "technical" | "executive" | "creative" | "your-style";
   ```

2. Add a `CSSProperties` entry in the `templateStyles` map:
   ```ts
   yourStyle: { fontFamily: "..." , color: "..." },
   ```

3. Add a case in the render switch:
   ```ts
   template === "your-style" ? <YourLayout data={data} /> :
   ```

4. Write the layout component following the existing patterns (semantic HTML, ATS-compliant, Tailwind text sizes).

### As a standalone demo template

Create a new directory under `apps/demo-viewer/resumes/`:

```
resumes/<new-style>/
├── data.ts        # export const defaultData: ResumeData = { ... }
└── index.tsx      # export default component, export { defaultData }
```

No registration needed — `import.meta.glob` auto-discovers it. See the 16 existing templates for reference.

## AgentNotes component

Every `ResumeTemplate` renders a hidden `<div data-agent-notes>` with JSON metadata:
```json
{
  "role": "ResumeTemplate 是 A4Page 的子組件",
  "guidelines": [
    "所有文字請使用 Tailwind CSS 的 text-xs ~ text-lg",
    "日期請包裹在 <time> 標籤中",
    "使用 <section> / <article> / <header> 等語義標籤以利 ATS",
    "若遇到溢出警告，請優先縮減 text-xs 區塊的文字量",
    "聯絡資訊請使用 <address> 元素包裹"
  ]
}
```

This is invisible to users but readable by agents during inspection.

## Key constraints

- Never use images or SVGs in resume content (breaks ATS)
- Use semantic HTML: `header`, `section`, `article`, `h1-h3`, `time`, `address`
- Keep body text at `text-xs` or `text-sm` for space efficiency
- Contact info must use `<address>` with `not-italic` class
- All layouts should gracefully handle empty/missing data sections
