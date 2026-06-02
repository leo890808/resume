# open-resume

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**A resume framework built for agents.** Describe your resume in natural language — your coding agent writes the React. open-resume handles the A4 canvas, overflow detection, inspector, i18n, and PDF/Word export so the agent can focus on content.

Every resume renders into a fixed **A4 (210mm × 297mm)** canvas. Pages are arbitrary React components, not a constrained DSL.

## Quick start

```bash
npx @open-resume/cli init my-resume
cd my-resume
pnpm dev
```

Or run the demo viewer to browse 15 built-in templates:

```bash
pnpm install
pnpm dev:demo
```

Opens at `http://localhost:6010`.

## Features

### 🤖 Agent-native authoring

Works with any coding agent (Claude Code, Codex, Cursor, etc.). The monorepo ships with built-in skills:

- **`create-resume`** — drafts a resume end-to-end. Scopes topic, style preference, and content structure, then writes the pages.
- **`resume-authoring`** — technical reference for the 210×297mm A4 canvas, type scale, palette, layout rules, and ATS compliance.
- **`template-development`** — create or modify built-in layouts (classic, technical, executive, creative).
- **`inspector`** — visual style editor, data panel, comment widget, PDF/Word export.
- **`demo-app`** — demo viewer architecture, glob-based resume discovery, CRUD, folder management.

### 📄 A4 hard canvas + overflow detection

`<A4Page>` enforces strict 210mm × 297mm boundaries with `ResizeObserver`-based overflow detection:

- Overflowing elements get a visual red alert
- `onOverflow` callback reports exact pixel deltas
- Hidden `data-agent-overflow` attribute for programmatic agent reading

### 🎨 15 built-in templates

All templates share a unified `ResumeData` interface. Switch styles without rewriting content.

| # | Template | Style |
|---|----------|-------|
| 1 | **classic** | Traditional, serif, gold accents |
| 2 | **technical** | Terminal/CLI hacker aesthetic |
| 3 | **executive** | Premium two-column, dark navy sidebar |
| 4 | **creative** | Modern two-column, indigo sidebar |
| 5 | **minimal** | Ultra-clean, generous whitespace |
| 6 | **modern-blue** | Card-based, blue primary, badges |
| 7 | **academic** | Formal academic, dark red headings |
| 8 | **luxury-dark** | Rich dark-luxury, gold on black |
| 9 | **midnight** | Dark-tech space vibe, amber stars |
| 10 | **nature** | Earthy organic, moss-green gradient |
| 11 | **newspaper** | Old-newspaper, red headers, two-column |
| 12 | **retro** | Typewriter aesthetic, aged paper |
| 13 | **brutalist** | Raw high-contrast, heavy borders |
| 14 | **vibrant** | Colorful gradient, fuchsia/pink/purple |
| 15 | **warm** | Cozy friendly, peach-orange gradient |

### 🔍 Visual inspector

Toggle the inspector with **`I`** in the demo viewer. Click any element to edit:

- **Style panel** — font family/size/weight, color, margin, padding, border, shadow, alignment, display, overflow
- **Data panel** — form-based editing of all `ResumeData` fields (profile, experience, projects, skills)
- **Comment widget** — attach annotations to elements for agent feedback loops
- **Undo / Redo** — full history stack (`Ctrl+Z` / `Ctrl+Shift+Z`)
- **Copy / paste styles** — snapshot and replicate styling across elements

### 🌐 Internationalization (i18n)

Built-in locale support with full UI string coverage:

| Locale | Import |
|--------|--------|
| English | `@open-resume/core/locale` → `en` |
| 简体中文 | `@open-resume/core/locale` → `zhCN` |
| 繁體中文 | `@open-resume/core/locale` → `zhTW` |
| 日本語 | `@open-resume/core/locale` → `ja` |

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
- **Word** — clones the A4 DOM, inlines computed styles, downloads as `.doc`

### 🌗 Dark / light theme

Full dark mode with CSS variables. Respects `prefers-color-scheme` by default; toggle persisted in `localStorage`.

### 🧩 Subpath exports

| Path | Contents |
|------|----------|
| `@open-resume/core` | Main runtime: `A4Page`, `ResumeTemplate`, types, design helpers |
| `@open-resume/core/vite` | Vite plugin: `createViteConfig`, `openResumePlugin`, `apiPlugin` |
| `@open-resume/core/locale` | i18n: `Locale` type, `en`, `zhCN`, `zhTW`, `ja` locales |

### 🏗 Design System

Built-in `DesignSystem` types with helpers for CSS variable generation:

```ts
import { defaultDesign, designToCssVars, cssVarsToString } from "@open-resume/core";
```

## Monorepo layout

```
open-resume/
├── packages/
│   ├── core/                      # @open-resume/core — runtime, Vite plugin, i18n
│   │   ├── src/
│   │   │   ├── components/        # A4Page, ResumeTemplate
│   │   │   ├── vite/              # Vite plugin + API routes
│   │   │   ├── locale/            # i18n (en/zhCN/zhTW/ja)
│   │   │   └── lib/               # Design System helpers
│   │   └── skills/                # 5 built-in agent skills
│   └── cli/                       # @open-resume/cli — npx open-resume init
├── apps/
│   └── demo-viewer/               # Vite + React 18 + Tailwind v4
│       ├── src/
│       │   ├── App.tsx            # Dashboard + ResumeView (react-router-dom v6)
│       │   ├── components/ui/     # Button, Input, Dialog (lucide-react icons)
│       │   ├── inspector/         # Visual editor (8 files)
│       │   └── export.ts          # Export module (Word, PDF)
│       └── resumes/               # 15 example resumes (auto-discovered)
├── AGENTS.md                      # Development guide + hard rules
├── CLAUDE.md                      # → AGENTS.md
├── vitest.config.ts               # jsdom + ResizeObserver polyfill
├── skills-lock.json               # Skill version hashes
└── biome.json                     # Biome linting/formatting
```

## API endpoints (dev server)

The Vite plugin (included in `@open-resume/core/vite`) registers these middleware endpoints:

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `POST` | `/__save-resume` | Save ResumeData to `data.ts` |
| `POST` | `/__save-styles` | Save inspector overrides to `style-overrides.json` |
| `GET` | `/__load-resume?resumeId=` | Load `data.ts` as JSON |
| `GET` | `/__load-styles?resumeId=` | Load `style-overrides.json` |
| `POST` | `/__duplicate-resume` | Copy entire resume directory |
| `GET` | `/__comments?resumeId=` | List comments |
| `POST` | `/__comments` | Add a comment |
| `DELETE` | `/__comments?id=&resumeId=` | Remove a comment |
| `GET` | `/__folders` | List folder manifest |
| `POST` | `/__folders` | Create a folder |
| `PATCH` | `/__folders?id=` | Rename a folder |
| `DELETE` | `/__folders?id=` | Delete a folder |
| `PUT` | `/__folders/assign` | Assign resume to folder |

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
| `pnpm typecheck` | Type-check all packages |
| `pnpm test` | Run vitest (5 tests) |
| `pnpm lint` | Biome lint |
| `pnpm format` | Biome format |
| `pnpm core <cmd>` | Run command in `@open-resume/core` |
| `pnpm cli <cmd>` | Run command in `@open-resume/cli` |
| `pnpm changeset` | Create a new changeset |
| `pnpm release` | Build + publish (core + cli) |

## License

MIT
