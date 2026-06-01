---
name: resume-authoring
description: Technical reference for authoring A4 resume/CV pages with open-resume. Use when you need A4 canvas constraints, type scale, palette, layout rules, ATS requirements, or ResumeData types. This is the reference skill — the workflow skill is `create-resume`.
license: MIT
---

# Resume authoring — technical reference

This skill documents the **technical contract** for resume content in open-resume. Every resume page renders inside an `<A4Page>` component enforcing a **210mm × 297mm** A4 boundary.

If you haven't read **`create-resume`** yet, start there — it owns the drafting workflow and will direct you here for technical details.

## A4 Canvas

### Hard Constraints

| Property | Value | CSS Variable |
|---|---|---|
| Width | 210mm | `--a4-width` |
| Height | 297mm | `--a4-height` |
| Padding horizontal | 18mm | `--a4-padding-x` |
| Padding vertical | 20mm | `--a4-padding-y` |

These are enforced by the `.a4-page` CSS class (`overflow: hidden`). Do not override these values.

### Internal structure

```
.a4-page                      ← fixed 210mm × 297mm, overflow hidden
  .a4-page-content            ← contains the actual resume content
    ResumeTemplate / custom    ← your resume component
.a4-overflow-indicator        ← red warning bar (only when overflowing)
```

### Overflow Detection

- `A4Page` uses `ResizeObserver` to compare `scrollHeight` vs `clientHeight`
- When `delta > 1px`, a red `.a4-overflow-indicator` appears at the bottom
- A hidden `<div data-agent-overflow>` contains JSON diagnostic data for agent consumption
- The `onOverflow` callback receives `string[]` warnings
- **When overflow occurs**: reduce text density — shorten bullet points, decrease line count, tighten spacing
- Target: zero overflow warnings

### Tailwind Typography Scale

| Class | Size | Usage |
|---|---|---|
| `text-xs` | 0.75rem (12px) | Body text, bullets, skills |
| `text-sm` | 0.875rem (14px) | Section headings (h2), role titles (h3) |
| `text-base` | 1rem (16px) | Sub-headers, section labels |
| `text-lg`–`text-2xl` | 1rem–1.5rem | Name (h1), template-specific headings |
| `text-[10px]` | custom | Very compact metadata (dates, secondary labels) |

Built-in templates may also use `text-[10px]`, `text-xl`, `text-3xl` for specific visual effects (terminal `$` prompt, executive name). Prefer `text-xs` for body content to maximize space.

### Tailwind Color Palette

**ClassicLayout** uses the Tailwind gray scale:

| Token | Usage |
|---|---|
| `text-gray-900` | Name, headings |
| `text-gray-800` | Subheadings, role titles |
| `text-gray-700` | Body text, descriptions |
| `text-gray-600` | Category labels |
| `text-gray-500` | Company names |
| `text-gray-400` | Dates, secondary meta |
| `text-gray-300` | Separators |
| `border-gray-300` | Section borders |

Other templates use template-specific colors (e.g. TechnicalLayout uses `green-500`/`white`/`green-900`; ExecutiveLayout uses `amber-700`/`slate-600`; CreativeLayout uses `indigo-600`/`indigo-950`).

## ResumeData Type

```typescript
interface Profile {
  name: string;
  title: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  summary: string;
}

interface Experience {
  company: string;
  location: string;
  role: string;
  startDate: string;   // e.g. "2022-03"
  endDate: string;     // e.g. "至今" or "2020-12"
  highlights: string[];
}

interface Project {
  name: string;
  techStack: string;
  description: string;
}

interface SkillGroup {
  category: string;
  skills: string[];
}

interface ResumeData {
  name?: string;            // optional, for dashboard display only
  profile: Profile;
  experiences: Experience[];
  projects: Project[];
  skillGroups: SkillGroup[];
}
```

## Semantic HTML (ATS Requirements)

Always use these elements — critical for Applicant Tracking System parsing:

| Element | Content |
|---|---|
| `<header>` | Name, title, contact info |
| `<section>` | Each major section (summary, experience, skills) |
| `<article>` | Each experience / project entry |
| `<h1>` | Candidate name only |
| `<h2>` | Section titles (e.g. "工作經歷") |
| `<h3>` | Role titles / project names |
| `<time>` | All dates |
| `<address>` | Contact information block with `not-italic` class |
| `<ul> / <li>` | Bullet points and skill lists |

Key rules:
- No images (breaks most ATS)
- No icons or SVGs inline in resume content (the app toolbar has them, resume body should not)
- No columns / CSS grid for main flow — single-column is safest for ATS
- Contact info MUST be inside `<address>` with `not-italic`
- Use `aria-label` on non-obvious sections

## Standard Section Order

```
1. Header           — h1 name, title, address(contact)
2. Summary          — 2-3 sentence professional overview
3. Experience       — reverse chronological, h3 role @ company
4. Projects         — h3 project name, tech stack, description
5. Skills           — categorized groups
6. Education        — degree, school, year (optional)
```

## Layout Best Practices

- One page preferred for <10 years experience
- Two pages acceptable for senior/executive with 10+ years
- When overflowing one page, FIRST reduce verbosity before splitting to two
- Bullet points: 3-5 per entry, under 80 characters each
- No columns for main flow: single-column for ATS compatibility
- Use `text-xs` for body to maximize word count per page

## Verification Checklist

- [ ] No overflow warnings (red bar / `data-agent-overflow` messages)
- [ ] Semantic HTML: `header`, `section`, `article`, `h1-h3`, `time`, `address`
- [ ] Contact info wrapped in `<address>` with `not-italic`
- [ ] No images or SVGs in resume content
- [ ] Print preview (Ctrl+P) renders correctly on A4
- [ ] ATS test: copy-paste reads linearly in order
- [ ] `@media print` hides UI elements, shows content only
- [ ] Resume data matches user requirements
