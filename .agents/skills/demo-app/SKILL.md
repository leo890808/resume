---
name: demo-app
description: Use this skill when working with the demo viewer application at apps/demo-viewer/. Covers the Vite + React + Tailwind v4 app architecture, glob-based resume discovery, routing, CRUD operations, folder management, the persistPlugin API, theme system, and how to add/modify resumes in the viewer.
---

# Demo viewer app — architecture & usage

The demo viewer is a Vite + React 18 + Tailwind CSS v4 application at `apps/demo-viewer/`. It provides a visual dashboard for browsing, editing, and exporting resumes rendered with `@open-resume/core`.

## Quick start

```bash
pnpm dev:demo    # starts at http://localhost:6010
```

## App structure

```
apps/demo-viewer/
├── index.html
├── vite.config.ts            # React + Tailwind v4 + persistPlugin
├── public/
│   └── templates/            # (reserved for template preview images)
├── resumes/                  # Auto-discovered resume directories
│   ├── classic/index.tsx
│   ├── technical/index.tsx
│   ├── ...                   # 16 total example resumes
│   └── <new-resume>/index.tsx
└── src/
    ├── main.tsx              # Entry point
    ├── App.tsx               # Root: dashboard + resume viewer + export
    ├── index.css             # Tailwind v4 import + A4 CSS + theme variables
    ├── theme.tsx             # Dark/light theme context
    └── inspector/            # Visual inspector (8 files)
        ├── types.ts
        ├── provider.tsx
        ├── overlay.tsx
        ├── panel.tsx
        ├── data-panel.tsx
        ├── data-store.tsx
        ├── persist.ts
        └── comment-widget.tsx
```

## Auto-discovery of resumes

Resumes are auto-discovered via Vite's `import.meta.glob`:

```ts
const resumeModules = import.meta.glob<ResumeModule>(
  "../resumes/*/index.tsx",
  { eager: true }
);
```

Each discovered module must export:

| Export | Type | Required | Description |
|---|---|---|---|
| `default` | `React.ComponentType<{ data: ResumeData }>` | Yes | Resume render component |
| `defaultData` | `ResumeData` | Yes | Default data for preview |
| `category` | `string` | Optional | Dashboard folder name (default "參考") |
| `multiPage` | `boolean` | Optional | True if component renders its own `<A4Page>` wrapper(s) |

The resume ID is derived from the directory name (the path segment before `index.tsx`).

## Routing

URL-based routing using `window.history.pushState`:

| URL | View |
|---|---|
| `/` | Dashboard (resume grid) |
| `/<resume-id>` | Resume detail view + optional inspector |
| Any unknown path | Redirects back to `/` |

Navigation state is managed via `popstate` event and `pushState`. No router library is used.

## Dashboard features

### Folder management
- Resumes are organized into folders (tabs at top of dashboard)
- Default folder: "參考"
- Create, rename, delete folders (persisted to localStorage)
- Move resumes between folders via context menu
- Folder counts shown in tab badges

### Resume card operations
Each resume card has a context menu (`⋯`) with:
- **查看** — view the resume detail page
- **移動** — move to another folder
- **複製** — duplicate (creates new directory via API)
- **刪除** — hide from dashboard (localStorage, not true file deletion)

### Renaming
Click a resume name on the card to edit it inline. Renames update the `name` field in the `ResumeData`.

### Duplication flow
1. Shows a dialog to set the new resume name
2. Calls `POST /__duplicate-resume` with `{ sourceId, newId, name }`
3. Server copies the entire directory and optionally renames
4. Page reloads to show the new entry

## Detail view ("ResumeView")

Features:
- Full A4 rendering with overflow detection
- Inspector panel (toggle with `I`)
- Export: PDF (via `window.print()`) and Word (.doc)
- Dark/light theme toggle
- Back navigation to dashboard

## Vite persistPlugin API

The custom `persistPlugin` in `vite.config.ts` adds 5 backend endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/__save-resume` | Saves resumedata to `data.ts` on disk |
| `POST` | `/__save-styles` | Saves inspector overrides to `style-overrides.json` |
| `GET` | `/__load-resume?resumeId=` | Reads `data.ts` and returns JSON |
| `GET` | `/__load-styles?resumeId=` | Reads `style-overrides.json` |
| `POST` | `/__duplicate-resume` | Copies entire resume directory |

These are Vite dev server middleware — they inject into the existing HTTP server. No Express or additional framework is needed.

## Theme system

The `ThemeProvider` wraps the app with dark/light mode support:

- Default: respects `prefers-color-scheme` media query
- Toggle: persisted in `localStorage` as `open-resume-theme`
- CSS strategy: Tailwind v4 dark mode via `@custom-variant dark` (class-based)
- CSS variables for theming: `--bg-page`, `--bg-surface`, `--text-primary`, `--text-secondary`, `--text-muted`, `--border-subtle`, `--border-default`, `--bg-elevated`, `--accent`

## CSS Architecture

- **Tailwind v4**: imported via `@import "tailwindcss"` (v4's new CSS-first config)
- **A4 constraints**: `.a4-page` class with fixed 210mm×297mm, `overflow: hidden`
- **Dark mode**: `.dark` class on `<html>`, Tailwind v4 `@custom-variant dark`
- **Print**: `@media print` hides all UI elements (toolbar, inspector, overflow warnings), shows only the A4 page
- **Animations**: Custom keyframes for page entrance, card entrance, slide-up

## Adding a new resume to the viewer

Create a new directory with the standard module contract:

```
apps/demo-viewer/resumes/<my-resume>/
├── data.ts       # export const defaultData: ResumeData = { ... }
└── index.tsx     # default export component + export { defaultData }
```

No registration needed — the glob pattern automatically picks it up on next page load.

## Key scripts

| Command | Description |
|---|---|
| `pnpm dev:demo` | Start dev server at `:6010` |
| `pnpm build` | Production build |
| `pnpm typecheck` | TypeScript type checking |
