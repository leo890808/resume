---
name: inspector
description: Use this skill when the user wants to visually edit a resume's styles, content, or layout using the inspector panel; add/remove comments on elements; export to PDF/Word; or work with the demo viewer's visual editing capabilities. Also use when asked about the inspector overlay, data panel, comment widget, or style persistence.
---

# Inspector — visual resume editor

The inspector is a visual style editor built into the demo viewer (`apps/demo-viewer/src/inspector/`). Press **`I`** to toggle it. It consists of:

- **Overlay** (`overlay.tsx`) — click-to-select elements on the resume
- **Panel** (`panel.tsx`) — sidebar with style controls
- **Data panel** (`data-panel.tsx`) — form-based editing of `ResumeData` fields
- **Data store** (`data-store.tsx`) — `localStorage`-backed data persistence + API sync
- **Comment widget** (`comment-widget.tsx`) — element-level annotations
- **Provider** (`provider.tsx`) — context, undo/redo, edit buffering, auto-save

## Activating the inspector

1. Open a resume in the demo viewer (`http://localhost:6010/<resume-id>`)
2. Press **`I`** (or click the "編輯模式" button in the toolbar)
3. The inspector panel slides in from the right (320px wide)
4. Click any element on the resume to select and edit it

## Editing capabilities

### Typography
- Font family, size, weight, line-height, letter-spacing
- Style (normal / italic)
- Text alignment (left / center / right / justify)

### Colors
- Text color, background color, opacity

### Spacing
- Margin (all sides), padding (all sides)

### Borders
- Width, style (none / solid / dashed / dotted), color, radius

### Effects
- Box shadow (pre-defined presets)

### Layout
- Display (block / inline / flex / none), overflow (visible / hidden)

### Content text
- Click any text node to edit its content inline

## Undo / Redo

- The inspector maintains an undo/redo stack of style changes
- Undo: `Ctrl+Z` or click undo button in panel
- Redo: `Ctrl+Shift+Z` or click redo button in panel
- History is per-session; closing inspector clears the stack

## Copy / paste styles

1. Select an element, click **複製樣式** to copy its style snapshot
2. Select another element, click **貼上樣式** to apply
3. Copied styles include: font, color, spacing, border, shadow, display

## Data panel

Toggleable section within the inspector panel that shows form fields for all `ResumeData` properties:

- **Profile**: name, title, email, phone, LinkedIn, GitHub, summary
- **Experiences**: add / remove / reorder experience entries with company, role, dates, highlights
- **Projects**: add / remove projects with name, tech stack, description
- **Skills**: add / remove skill groups with category and skills list

Changes are auto-saved to `localStorage` and persisted to the server via `/__save-resume` API.

## Comments

The comment widget lets you attach annotations to specific elements:

- `Ctrl+Click` or `Cmd+Click` on an element to add a comment
- Comments are positioned by line/column and optionally tied to an element path
- Displayed as a floating list in the bottom-right corner
- Each comment has a timestamp and can be deleted

## Persistence model

Two layers of persistence:

1. **localStorage** — immediate auto-save of all edits (300ms debounce)
   - Data: `demo-viewer-data:<resumeId>` key
   - Style overrides: `inspector:resume:<resumeId>` key
2. **Server API** (Vite dev server middleware):
   - `POST /__save-resume` — writes `data.ts` to disk
   - `POST /__save-styles` — writes `style-overrides.json` to disk
   - `GET /__load-resume?resumeId=...` — reads `data.ts` from disk
   - `GET /__load-styles?resumeId=...` — reads `style-overrides.json`
   - `POST /__duplicate-resume` — copies a resume directory

Style overrides are stored as CSS selector → `{ styles, text? }` mappings. Overrides in `style-overrides.json` survive server restarts.

## Export

### PDF
1. Click **輸出 → PDF** in the toolbar
2. Uses browser's native `window.print()` with `@page { size: A4 }` CSS
3. All inspector UI elements are hidden via `@media print`

### Word (.doc)
1. Click **輸出 → WORD** in the toolbar
2. Clones the A4 page DOM, inlines computed styles, injects Word XML namespace
3. Downloads as `*.doc` file with A4 page sizing
4. Works in all modern browsers without server-side processing

## File structure

```
apps/demo-viewer/src/inspector/
├── types.ts           # SelectedTarget, ResumeComment, EditOp, StyleSnapshot
├── provider.tsx       # InspectorCtx, undo/redo, edit buffering, auto-save
├── overlay.tsx        # Hover/click overlay for element selection
├── panel.tsx          # Style editing panel (sidebar)
├── data-panel.tsx     # ResumeData form editor
├── data-store.tsx     # ResumeData persistence (localStorage + API)
├── persist.ts         # Style override persistence, element path helpers
└── comment-widget.tsx # Element annotation widget
```
