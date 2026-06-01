const STORAGE_PREFIX = "inspector:resume:";
const EDITOR_ATTR = "data-editor-id";

let idCounter = 0;

export type PersistedOverride = {
  styles: Record<string, string>;
  text?: string;
};

function generateEditorId(): string {
  return `ei-${++idCounter}-${Date.now().toString(36)}`;
}

export function ensureElementId(el: HTMLElement): void {
  if (!el.hasAttribute(EDITOR_ATTR)) {
    el.setAttribute(EDITOR_ATTR, generateEditorId());
  }
}

export function computeElementPath(el: HTMLElement, root: HTMLElement): string {
  const id = el.getAttribute(EDITOR_ATTR);
  if (id) return `[${EDITOR_ATTR}="${id}"]`;

  const parts: string[] = [];
  let cur: HTMLElement | null = el;
  while (cur && cur !== root) {
    const parent: HTMLElement | null = cur.parentElement;
    if (!parent) break;
    const siblings = Array.from(parent.children).filter(
      (s: Element) => s.tagName === cur!.tagName,
    );
    const index = siblings.indexOf(cur) + 1;
    parts.unshift(`${cur.tagName.toLowerCase()}:nth-of-type(${index})`);
    cur = parent;
  }
  return parts.join(" > ");
}

export function resolveElementPath(
  path: string,
  root: HTMLElement,
): HTMLElement | null {
  try {
    const el = root.querySelector<HTMLElement>(path);
    if (el) return el;
    // Legacy: path might use nth-of-type but element now has an ID
    // Try resolving as data-editor-id attribute selector
    const idMatch = path.match(/\[data-editor-id="([^"]+)"\]/);
    if (idMatch) {
      return root.querySelector<HTMLElement>(`[${EDITOR_ATTR}="${idMatch[1]}"]`);
    }
    return null;
  } catch {
    return null;
  }
}

export function saveAllOverrides(
  resumeId: string,
  overrides: Record<string, PersistedOverride>,
): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + resumeId, JSON.stringify(overrides));
  } catch {
    // localStorage full or JSON error — silent fail
  }
}

export function persistStylesToFile(
  resumeId: string,
  overrides: Record<string, PersistedOverride>,
): void {
  fetch("/__save-styles", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resumeId, overrides }),
  }).catch(() => {});
}

export function loadOverrides(
  resumeId: string,
): Record<string, PersistedOverride> {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + resumeId);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function clearOverrides(resumeId: string): void {
  localStorage.removeItem(STORAGE_PREFIX + resumeId);
}
