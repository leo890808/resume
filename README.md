# open-resume

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**A resume framework built for agents.** Describe your resume in natural language — your coding agent writes the React. open-resume handles the A4 canvas, overflow detection, inspector, and PDF/Word export so the agent can focus on content.

Every resume renders into a fixed **A4 (210mm × 297mm)** canvas. Pages are arbitrary React components, not a constrained DSL.

```bash
pnpm dev:demo
```

## Why open-resume

Resumes are visual code. Agents are great at writing code. open-resume is the missing runtime that turns "make a resume for me" into a polished, printable, ATS-friendly PDF — without you ever leaving the chat.

## Features

### 🤖 Agent-native authoring

Works with any coding agent (Claude Code, Codex, Cursor, etc.). The monorepo ships with built-in skills:

- **`create-resume`** — drafts a resume end-to-end. Scopes topic, style preference, and content structure, then writes the pages.
- **`resume-authoring`** — technical reference for the 210×297mm A4 canvas, type scale, palette, layout rules, and ATS compliance.
- **`template-development`** — create or modify built-in layouts (classic, technical, executive, creative).

From a one-line prompt to a complete resume, no boilerplate.

### 📄 A4 hard canvas + overflow detection

`<A4Page>` enforces strict 210mm × 297mm boundaries with `ResizeObserver`-based overflow detection:

- Overflowing elements get a visual red alert
- `onOverflow` callback reports exact pixel deltas
- Hidden `data-agent-overflow` attribute for programmatic agent reading

Ensures your resume always fits one A4 page — no manual tweaking.

### 🎨 15 built-in templates

All templates share a unified `ResumeData` interface. Switch styles without rewriting content.

| # | Template | Style | Font | Palette |
|---|----------|-------|------|---------|
| 1 | **classic** | Traditional, serif, gold accents | `Noto Serif SC, Georgia, serif` | Navy + gold on white |
| 2 | **technical** | Terminal/CLI hacker aesthetic | `JetBrains Mono, Fira Code, monospace` | Green-on-black (matrix) |
| 3 | **executive** | Premium two-column, dark navy sidebar | `Optima, Georgia, serif` | Navy + gold on warm white |
| 4 | **creative** | Modern two-column, indigo sidebar | `Inter, sans-serif` | Deep indigo on white |
| 5 | **minimal** | Ultra-clean, generous whitespace, light weight | `Inter, sans-serif` | Blue accent on white |
| 6 | **modern-blue** | Card-based, blue primary, badges | `Inter, sans-serif` | Blue-600 on light blue |
| 7 | **academic** | Formal academic, dark red headings | `Noto Serif SC, Georgia, serif` | Dark red on white |
| 8 | **luxury-dark** | Rich dark-luxury, gold on black | `Cormorant Garamond, Georgia, serif` | Gold on near-black |
| 9 | **midnight** | Dark-tech space vibe, amber stars | `Inter, SF Mono, sans-serif` | Amber on near-black |
| 10 | **nature** | Earthy organic, moss-green gradient | `Noto Sans SC, sans-serif` | Moss green on cream |
| 11 | **newspaper** | Old-newspaper, red headers, two-column | `PT Serif, Georgia, serif` | Red on newsprint |
| 12 | **retro** | Typewriter aesthetic, aged paper | `Courier Prime, IBM Plex Mono, monospace` | Saddle brown on aged paper |
| 13 | **brutalist** | Raw high-contrast, heavy borders | `Helvetica Neue, Impact, sans-serif` | Pure black on white |
| 14 | **vibrant** | Colorful gradient, fuchsia/pink/purple | `Inter, Plus Jakarta Sans, sans-serif` | Purple-to-pink gradient on white |
| 15 | **warm** | Cozy friendly, peach-orange gradient | `Inter, sans-serif` | Orange on warm cream |

### 🔍 Visual inspector

Toggle the inspector with **`I`** in the demo viewer. Click any element to edit:

- **Style panel** — font family/size/weight, color, margin, padding, border, shadow, alignment, display, overflow
- **Data panel** — form-based editing of all `ResumeData` fields (profile, experience, projects, skills)
- **Comment widget** — attach annotations to elements for agent feedback loops
- **Undo / Redo** — full history stack (`Ctrl+Z` / `Ctrl+Shift+Z`)
- **Copy / paste styles** — snapshot and replicate styling across elements

### 💾 Dual-layer persistence

Edits are saved automatically:

1. **localStorage** — immediate auto-save with 300ms debounce
2. **Server API** — Vite dev middleware writes to `data.ts` and `style-overrides.json` on disk

Overrides survive server restarts.

### 📁 Dashboard with folder management

Browse, organize, and manage resumes in a visual grid:

- Folder tabs with drag-and-drop-like organization
- Context menu: rename, duplicate, move between folders, delete
- Inline name editing
- `import.meta.glob`-based auto-discovery — add a directory, it appears

### 📦 Export PDF & Word

- **PDF** — browser-native `window.print()` with `@page { size: A4 }` CSS
- **Word** — clones the A4 DOM, inlines computed styles, downloads as `.doc` with Word XML namespace

No server-side processing required.

### 🌗 Dark / light theme

Full dark mode with CSS variables. Respects `prefers-color-scheme` by default; toggle persisted in `localStorage`.

## Getting started

```bash
pnpm install
pnpm dev:demo
```

Opens the demo viewer at `http://localhost:6010`. Browse the example resumes, open one, press **`I`** to inspect.

## Monorepo layout

```
open-resume/
├── packages/
│   └── core/                    # @open-resume/core
│       └── src/components/
│           ├── A4Page.tsx       # A4 hard canvas + overflow detection
│           ├── ResumeTemplate.tsx # 4 layouts + types + sample data
│           └── index.ts         # Public API exports
├── apps/
│   └── demo-viewer/             # Vite + React 18 + Tailwind v4
│       ├── src/
│       │   ├── App.tsx          # Dashboard + ResumeView + routing
│       │   ├── index.css        # Tailwind + A4 CSS + theme vars
│       │   ├── theme.tsx        # Dark/light mode context
│       │   └── inspector/       # Visual editor (8 files)
│       │       ├── types.ts     # Shared types
│       │       ├── provider.tsx  # Context, undo/redo, edit buffering
│       │       ├── overlay.tsx  # Click-to-select element overlay
│       │       ├── panel.tsx    # Style editing sidebar
│       │       ├── data-panel.tsx # ResumeData form editor
│       │       ├── data-store.tsx # Data persistence
│       │       ├── persist.ts   # Style override persistence
│       │       └── comment-widget.tsx # Element annotations
│       ├── resumes/             # 16 example resumes (auto-discovered)
│       └── vite.config.ts      # React + Tailwind v4 + persistPlugin
├── .agents/skills/              # Agent skills
│   ├── create-resume/
│   ├── resume-authoring/
│   ├── template-development/
│   ├── inspector/
│   └── demo-app/
└── demo/                        # Legacy demo
```

## API endpoints (dev server)

The `persistPlugin` in `vite.config.ts` adds 5 middleware endpoints:

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `POST` | `/__save-resume` | Save ResumeData to `data.ts` |
| `POST` | `/__save-styles` | Save inspector overrides to `style-overrides.json` |
| `GET` | `/__load-resume?resumeId=` | Load `data.ts` as JSON |
| `GET` | `/__load-styles?resumeId=` | Load `style-overrides.json` |
| `POST` | `/__duplicate-resume` | Copy entire resume directory |

## Adding a new resume

Create a new directory under `apps/demo-viewer/resumes/`:

```
resumes/<my-resume>/
├── data.ts       # export const defaultData: ResumeData = { ... }
└── index.tsx     # export default component + export { defaultData }
```

No registration needed — `import.meta.glob` picks it up automatically.

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev:demo` | Start demo viewer at `:6010` |
| `pnpm build` | Build all packages |
| `pnpm check` | Type-check all packages |
| `pnpm lint` | Biome lint |
| `pnpm test` | Run vitest |

## License

MIT
