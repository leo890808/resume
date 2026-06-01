import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useInspector } from "./provider";
import { ensureElementId } from "./persist";

const INLINE_TAGS = new Set([
  "B", "CODE", "DEL", "EM", "I", "INS", "MARK",
  "S", "SMALL", "SPAN", "STRONG", "SUB", "SUP", "U",
]);

function isInlineTextContainer(el: HTMLElement): boolean {
  if (!el.textContent?.trim()) return false;
  for (const child of Array.from(el.childNodes)) {
    if (child instanceof Text) continue;
    if (child instanceof HTMLElement) {
      if (child.tagName === "BR") continue;
      if (!INLINE_TAGS.has(child.tagName)) return false;
    }
  }
  return true;
}

function resolveTarget(el: HTMLElement | null): HTMLElement | null {
  if (!el) return null;
  const startedOnInline = INLINE_TAGS.has(el.tagName);
  for (let cur: HTMLElement | null = el; cur; cur = cur.parentElement) {
    if (startedOnInline && INLINE_TAGS.has(cur.tagName)) continue;
    if (isInlineTextContainer(cur)) return cur;
  }
  return el;
}

export function InspectOverlay() {
  const { active, selected, setSelected, cancel, toggle, undo, redo } = useInspector();
  const overlayRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<HTMLElement | null>(null);
  const hoverRef = useRef<HTMLElement | null>(null);
  const selectedRef = useRef(selected);
  hoverRef.current = hover;
  selectedRef.current = selected;

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if (e.key === "i" && !e.metaKey && !e.ctrlKey) {
        const tag = (e.target as Element)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if ((e.target as Element)?.closest?.("[data-inspector-ui]")) return;
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onGlobalKey, true);
    return () => window.removeEventListener("keydown", onGlobalKey, true);
  }, [toggle]);

  useEffect(() => {
    if (!active) {
      setHover(null);
      return;
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        cancel();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "z") {
        if (e.shiftKey) {
          e.preventDefault();
          redo();
        } else {
          e.preventDefault();
          undo();
        }
      }
      if (e.key === "Tab" || e.key === "Enter") {
        const tag = (e.target as Element)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if ((e.target as Element)?.closest?.("[data-inspector-ui]")) return;

        const root = document.querySelector<HTMLElement>("[data-inspector-root]");
        if (!root) return;
        const all = Array.from(root.querySelectorAll<HTMLElement>("*")).filter(isTarget);
        if (!all.length) return;

        if (e.key === "Enter") {
          const target = hoverRef.current;
          if (target?.isConnected) {
            e.preventDefault();
            ensureElementId(target);
            setSelected({ line: 0, column: 0, anchor: target });
          }
          return;
        }

        e.preventDefault();
        const current = selectedRef.current?.anchor;
        const currentIdx = current && current.isConnected ? all.indexOf(current) : -1;
        let nextIdx = e.shiftKey
          ? (currentIdx - 1 + all.length) % all.length
          : (currentIdx + 1) % all.length;
        if (nextIdx < 0 || nextIdx >= all.length) return;
        const next = all[nextIdx];
        ensureElementId(next);
        setSelected({ line: 0, column: 0, anchor: next });
      }
    };

    const isTarget = (x: Element): x is HTMLElement =>
      x instanceof HTMLElement &&
      !x.closest("[data-inspector-ui]") &&
      !!x.closest("[data-inspector-root]");

    const onMove = (e: PointerEvent) => {
      const el = (document.elementsFromPoint(e.clientX, e.clientY).find(isTarget) ?? null) as HTMLElement | null;
      setHover(resolveTarget(el));
    };

    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("[data-inspector-ui]")) return;
      const el = resolveTarget(
        (document.elementsFromPoint(e.clientX, e.clientY).find(isTarget) ?? null) as HTMLElement | null,
      );
      if (!el) return;
      e.preventDefault();
      e.stopPropagation();
      ensureElementId(el);
      setSelected({ line: 0, column: 0, anchor: el });
    };

    window.addEventListener("pointermove", onMove, true);
    window.addEventListener("click", onClick, true);
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [active, cancel, setSelected]);

  const hoverAnchor = hover?.isConnected ? hover : null;
  const selectedAnchor = selected?.anchor.isConnected ? selected.anchor : null;
  const dedupedHover = hoverAnchor && hoverAnchor !== selectedAnchor ? hoverAnchor : null;

  if (!active) return null;

  return (
    <div
      ref={overlayRef}
      data-inspector-ui
      className="pointer-events-none absolute inset-0 z-30"
    >
      {dedupedHover && (
        <FrameWithLabel anchor={dedupedHover} variant="hover" />
      )}
      {selectedAnchor && (
        <FrameWithLabel anchor={selectedAnchor} variant="selected" />
      )}
    </div>
  );
}

type Variant = "hover" | "selected";

const COLORS: Record<Variant, { outline: string; bg: string; shadow: string }> = {
  hover: {
    outline: "1.5px dashed #3b82f6",
    bg: "rgba(59,130,246,0.04)",
    shadow: "none",
  },
  selected: {
    outline: "2px solid #3b82f6",
    bg: "rgba(59,130,246,0.08)",
    shadow: "0 0 0 4px rgba(59,130,246,0.15), 0 0 20px rgba(59,130,246,0.1)",
  },
};

function getElementLabel(el: HTMLElement): string {
  const tag = el.tagName.toLowerCase();
  const cls = Array.from(el.classList)
    .filter((c) => !c.startsWith("a4-") && !c.startsWith("dark:") && c !== "group" && c.length > 1)
    .slice(0, 1)
    .map((c) => "." + c)
    .join("");
  return cls ? `${tag}${cls}` : tag;
}

function getElementDims(el: HTMLElement): string {
  const r = el.getBoundingClientRect();
  return `${Math.round(r.width)} × ${Math.round(r.height)}`;
}

function FrameWithLabel({ anchor, variant }: { anchor: HTMLElement; variant: Variant }) {
  const [rect, setRect] = useState<DOMRect | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  const measure = useCallback(() => {
    const el = anchor;
    const parent = frameRef.current?.parentElement;
    if (!el?.isConnected || !parent) {
      setRect(null);
      return;
    }
    const elRect = el.getBoundingClientRect();
    const parentRect = parent.getBoundingClientRect();
    setRect(
      new DOMRect(
        elRect.left - parentRect.left,
        elRect.top - parentRect.top,
        elRect.width,
        elRect.height,
      ),
    );
  }, [anchor]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    if (!anchor) {
      setRect(null);
      return;
    }

    const ro = new ResizeObserver(measure);
    const root = anchor.closest("[data-inspector-root]");
    if (root) ro.observe(root);
    ro.observe(anchor);

    window.addEventListener("resize", measure, true);
    window.addEventListener("scroll", measure, true);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure, true);
      window.removeEventListener("scroll", measure, true);
    };
  }, [anchor, measure]);

  if (!rect) return null;

  const c = COLORS[variant];
  const label = getElementLabel(anchor);
  const dims = getElementDims(anchor);

  return (
    <div
      ref={frameRef}
      className="absolute pointer-events-none"
      style={{
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        outline: c.outline,
        background: c.bg,
        boxShadow: c.shadow,
        transition: "all 120ms ease-out",
      }}
    >
      <div
        className={[
          "absolute -top-[28px] left-0 inline-flex items-center gap-2",
          "px-2 py-1 rounded-md text-[10px] font-medium leading-none",
          "whitespace-nowrap",
          variant === "hover"
            ? "bg-blue-500 text-white shadow-lg"
            : "bg-blue-600 text-white shadow-lg",
        ].join(" ")}
        style={{
          transition: "all 120ms ease-out",
        }}
      >
        <span className="font-mono font-bold">{label}</span>
        <span className="opacity-70">|</span>
        <span className="font-mono opacity-80">{dims}</span>
      </div>
    </div>
  );
}
