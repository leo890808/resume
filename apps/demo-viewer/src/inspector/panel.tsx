import { useCallback, useEffect, useRef, useState } from "react";
import { useInspector } from "./provider";
import type { EditOp, StyleSnapshot } from "./types";
import { computeElementPath, ensureElementId } from "./persist";
import { DataPanel } from "./data-panel";

function getElementLabel(el: HTMLElement): string {
  const tag = el.tagName.toLowerCase();
  const cls = Array.from(el.classList)
    .filter((c) => !c.startsWith("a4-") && !c.startsWith("dark:") && c !== "group" && c.length > 1)
    .slice(0, 2)
    .join(".");
  return cls ? `${tag}.${cls}` : tag;
}

function readSnapshot(el: HTMLElement): StyleSnapshot {
  const cs = getComputedStyle(el);
  const text = isSimpleTextElement(el) ? readEditableText(el) : null;
  return {
    fontSize: parseFloat(cs.fontSize) || 16,
    fontWeight: parseInt(cs.fontWeight, 10) || 400,
    fontStyle: cs.fontStyle === "italic" ? "italic" : "normal",
    fontFamily: parseFontFamily(cs.fontFamily),
    color: rgbToHex(cs.color) ?? "#000000",
    backgroundColor: isTransparent(cs.backgroundColor) ? null : rgbToHex(cs.backgroundColor),
    opacity: parseFloat(cs.opacity) || 1,
    textAlign: normalizeTextAlign(cs.textAlign),
    lineHeight: parseLineHeight(cs.lineHeight, parseFloat(cs.fontSize) || 16),
    letterSpacing: parseLetterSpacing(cs.letterSpacing),
    text,
    margin: parsePxValue(cs.marginTop),
    padding: parsePxValue(cs.paddingTop),
    borderWidth: parsePxValue(cs.borderTopWidth),
    borderStyle: cs.borderTopStyle === "none" ? null : cs.borderTopStyle,
    borderColor: isTransparent(cs.borderTopColor) ? null : rgbToHex(cs.borderTopColor),
    borderRadius: parsePxValue(cs.borderRadius),
    width: parsePxValue(cs.width),
    height: parsePxValue(cs.height),
    boxShadow: cs.boxShadow === "none" ? null : cs.boxShadow,
    display: cs.display === "block" ? null : cs.display,
    overflow: cs.overflow === "visible" ? null : cs.overflow,
  };
}

function isSimpleTextElement(el: HTMLElement): boolean {
  for (const child of Array.from(el.childNodes)) {
    if (child instanceof Text) continue;
    if (child instanceof HTMLElement && child.tagName === "BR") continue;
    return false;
  }
  return true;
}

function readEditableText(el: HTMLElement): string {
  const parts: string[] = [];
  for (const child of Array.from(el.childNodes)) {
    if (child instanceof Text) {
      parts.push(child.textContent ?? "");
    } else if (child instanceof HTMLBRElement) {
      parts.push("\n");
    }
  }
  return parts.join("");
}

function rgbToHex(value: string): string | null {
  const m = value.match(/^rgba?\(([^)]+)\)$/);
  if (!m) return null;
  const parts = m[1].split(",").map((s) => Number(s.trim()));
  if (parts.length < 3) return null;
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${toHex(parts[0])}${toHex(parts[1])}${toHex(parts[2])}`;
}

function isTransparent(value: string): boolean {
  return !value || value === "transparent" || value === "rgba(0, 0, 0, 0)";
}

function normalizeTextAlign(v: string): StyleSnapshot["textAlign"] {
  if (v === "center" || v === "right" || v === "justify") return v;
  return "left";
}

function parseLineHeight(value: string, fontSize: number): number | null {
  if (!value || value === "normal") return null;
  const n = parseFloat(value);
  return Number.isFinite(n) && n > 0 ? Math.round((n / fontSize) * 100) / 100 : null;
}

function parseLetterSpacing(value: string): number {
  if (!value || value === "normal") return 0;
  const n = parseFloat(value);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

function parseFontFamily(value: string): string {
  if (!value) return "sans-serif";
  return value.split(",")[0].replace(/["']/g, "").trim();
}

function parsePxValue(value: string): number | null {
  if (!value || value === "auto" || value === "none" || value === "normal") return null;
  const n = parseFloat(value);
  return Number.isFinite(n) ? Math.round(n) : null;
}

export function InspectorPanel() {
  const { active, selected, setSelected, snapshot, setSnapshot, bufferOps, pendingCount, commitEdits, cancelEdits, comments, addComment, saveStylesToFile, undo, redo, canUndo, canRedo, editVersion, copyStyles, pasteStyles, hasCopiedStyles } =
    useInspector();
  const [contentDraft, setContentDraft] = useState("");
  const [commentDraft, setCommentDraft] = useState("");
  const composingRef = useRef(false);

  useEffect(() => {
    if (!active || !selected) {
      setSnapshot(null);
      return;
    }
    const { anchor } = selected;
    if (!anchor.isConnected) return;
    setSnapshot(readSnapshot(anchor));
    const text = readEditableText(anchor);
    setContentDraft(text);

    const ro = new ResizeObserver(() => {
      if (anchor.isConnected) {
        setSnapshot(readSnapshot(anchor));
      }
    });
    ro.observe(anchor);
    return () => ro.disconnect();
  }, [selected, active, setSnapshot, editVersion]);

  const apply = useCallback(
    (ops: EditOp[]) => {
      if (!selected) return;
      const { line, column, anchor } = selected;
      bufferOps(line, column, anchor, ops);
      if (anchor.isConnected) {
        setSnapshot(readSnapshot(anchor));
      }
    },
    [selected, bufferOps, setSnapshot],
  );

  const handleTextChange = useCallback(
    (value: string) => {
      if (!selected) return;
      setContentDraft(value);
      apply([{ kind: "set-text", value }]);
    },
    [selected, apply],
  );

  const handleAddComment = useCallback(() => {
    const trimmed = commentDraft.trim();
    if (!trimmed || !selected) return;
    const root = document.querySelector<HTMLElement>("[data-inspector-root]");
    let path: string | null = null;
    if (root && selected.anchor.isConnected) {
      path = computeElementPath(selected.anchor, root);
    }
    addComment(selected.line, selected.column, trimmed, path);
    setCommentDraft("");
  }, [commentDraft, selected, addComment]);

  const [tab, setTab] = useState<"content" | "style">("content");

  return (
    <div
      data-inspector-ui
      className={`fixed right-0 top-0 bottom-0 z-40 w-80 border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl flex flex-col overflow-hidden transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        active ? "translate-x-0" : "translate-x-full"
      }`}
    >
      {/* Tabs */}
      <div className="flex border-b border-[var(--border-subtle)]">
        <button
          type="button"
          onClick={() => setTab("content")}
          className={`flex-1 py-2.5 text-[11px] font-bold text-center transition-all cursor-pointer ${
            tab === "content"
              ? "text-blue-500 border-b-2 border-blue-500 bg-blue-500/5"
              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          內容
        </button>
        <button
          type="button"
          onClick={() => setTab("style")}
          className={`flex-1 py-2.5 text-[11px] font-bold text-center transition-all cursor-pointer ${
            tab === "style"
              ? "text-blue-500 border-b-2 border-blue-500 bg-blue-500/5"
              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          樣式
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        {tab === "content" ? (
          <DataPanel />
        ) : (
          <>
            {!selected || !snapshot ? (
              <div className="flex items-center justify-center h-full px-6 py-12 text-center">
                <div>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto mb-3 text-[var(--text-muted)]">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                  <p className="text-xs text-[var(--text-muted)]">點擊履歷上的元素來編輯樣式</p>
                </div>
              </div>
            ) : (
              <>
                {/* Element Info Header */}
                <div className="px-4 py-2.5 bg-blue-500/5 border-b border-blue-500/10 flex items-center gap-2.5">
                  <div className="flex items-center justify-center w-6 h-6 rounded-md bg-blue-500/10 text-blue-500 font-mono text-[10px] font-bold shrink-0">
                    {getElementLabel(selected.anchor).split('.')[0].toUpperCase() || 'EL'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-mono font-bold text-blue-500 truncate">{getElementLabel(selected.anchor)}</div>
                    <div className="text-[9px] text-[var(--text-muted)] font-mono">{Math.round(selected.anchor.getBoundingClientRect().width)} × {Math.round(selected.anchor.getBoundingClientRect().height)}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="shrink-0 w-5 h-5 flex items-center justify-center rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer transition-all"
                  >
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>

                {/* DOM Breadcrumb */}
                {(() => {
                  const crumbs: HTMLElement[] = [];
                  const root = selected.anchor.closest("[data-inspector-root]");
                  let cur: HTMLElement | null = selected.anchor.parentElement;
                  while (cur && cur !== root) {
                    crumbs.unshift(cur);
                    cur = cur.parentElement;
                  }
                  if (!crumbs.length) return null;
                  return (
                    <div className="flex items-center gap-0.5 px-4 py-1.5 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/20 overflow-x-auto">
                      {crumbs.map((el, i) => (
                        <span key={i} className="flex items-center gap-0.5 whitespace-nowrap">
                          {i > 0 && (
                            <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[var(--text-muted)] shrink-0 mx-0.5">
                              <polyline points="9 18 15 12 9 6" />
                            </svg>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              ensureElementId(el);
                              setSelected({ line: 0, column: 0, anchor: el });
                            }}
                            className="text-[9px] font-mono text-[var(--text-muted)] hover:text-blue-500 hover:bg-blue-500/10 px-1 py-0.5 rounded cursor-pointer transition-all truncate max-w-[80px]"
                            title={el.tagName.toLowerCase() + (el.className ? `.${el.className.split(" ").filter(c => c.length > 1).slice(0, 2).join(".")}` : "")}
                          >
                            {el.tagName.toLowerCase()}
                          </button>
                        </span>
                      ))}
                    </div>
                  );
                })()}

                {/* Undo/Redo Toolbar */}
                <div className="flex items-center gap-1 px-4 py-1.5 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/30">
                  <button
                    type="button"
                    disabled={!canUndo}
                    onClick={undo}
                    className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer transition-all"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></svg>
                    復原
                  </button>
                  <button
                    type="button"
                    disabled={!canRedo}
                    onClick={redo}
                    className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer transition-all"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" /></svg>
                    重做
                  </button>
                  <span className="w-px h-4 bg-[var(--border-subtle)] mx-1" />
                  <button
                    type="button"
                    onClick={copyStyles}
                    className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer transition-all"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
                    複製
                  </button>
                  <button
                    type="button"
                    disabled={!hasCopiedStyles}
                    onClick={pasteStyles}
                    className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer transition-all"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><rect x="8" y="2" width="8" height="4" rx="1" ry="1" /></svg>
                    貼上
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const keys = ["fontSize","fontWeight","fontStyle","fontFamily","color","backgroundColor","opacity","textAlign","lineHeight","letterSpacing","margin","padding","borderWidth","borderStyle","borderColor","borderRadius","width","height","boxShadow","display","overflow"];
                      apply(keys.map((key) => ({ kind: "set-style", key, value: null })));
                    }}
                    className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/10 cursor-pointer transition-all"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                    重置
                  </button>
                  <div className="flex-1" />
                  <span className="text-[9px] font-mono text-[var(--text-muted)]">⌘Z</span>
                </div>

                {/* Text Content */}
                {snapshot.text !== null && (
                  <Section title="內容">
                    <textarea
                      value={contentDraft}
                      onCompositionStart={() => { composingRef.current = true; }}
                      onCompositionEnd={(e) => {
                        composingRef.current = false;
                        handleTextChange(e.currentTarget.value);
                      }}
                      onChange={(e) => {
                        if (!composingRef.current) handleTextChange(e.target.value);
                        else setContentDraft(e.target.value);
                      }}
                      rows={3}
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] resize-none focus:outline-none focus:border-[var(--accent)] transition-colors"
                    />
                  </Section>
                )}

                <div className="border-t border-[var(--border-subtle)]" />

                {/* Typography */}
                <Section title="字體">
                  <SliderField
                    label="大小"
                    value={snapshot.fontSize}
                    min={8}
                    max={72}
                    step={1}
                    suffix="px"
                    onChange={(v) => apply([{ kind: "set-style", key: "fontSize", value: `${Math.round(v)}px` }])}
                  />
                  <SliderField
                    label="行距"
                    value={snapshot.lineHeight ?? 1.4}
                    min={0.8}
                    max={3}
                    step={0.05}
                    onChange={(v) => apply([{ kind: "set-style", key: "lineHeight", value: String(Math.round(v * 100) / 100) }])}
                  />
                  <SliderField
                    label="字距"
                    value={snapshot.letterSpacing}
                    min={-5}
                    max={20}
                    step={0.1}
                    suffix="px"
                    onChange={(v) => {
                      const n = Math.round(v * 10) / 10;
                      apply([{ kind: "set-style", key: "letterSpacing", value: n === 0 ? null : `${n}px` }]);
                    }}
                  />
                  {/* Font Family */}
                  <div>
                    <span className="text-[10px] font-medium text-[var(--text-muted)] block mb-1.5">字體</span>
                    <select
                      value={snapshot.fontFamily}
                      onChange={(e) => apply([{ kind: "set-style", key: "fontFamily", value: e.target.value }])}
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
                    >
                      {[
                        "Arial", "Helvetica", "Georgia", "Times New Roman",
                        "Courier New", "Inter", "Roboto", "Open Sans",
                        "Lato", "Montserrat", "Source Sans Pro", "Playfair Display",
                        "Merriweather", "sans-serif", "serif", "monospace",
                      ].map((f) => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                  </div>

                  {/* Weight & Style */}
                  <div className="flex gap-2">
                    <label className="flex-1">
                      <span className="text-[10px] font-medium text-[var(--text-muted)] block mb-1.5">粗細</span>
                      <select
                        value={snapshot.fontWeight}
                        onChange={(e) => apply([{ kind: "set-style", key: "fontWeight", value: e.target.value }])}
                        className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
                      >
                        {[300, 400, 500, 600, 700, 800].map((w) => (
                          <option key={w} value={w}>{w}</option>
                        ))}
                      </select>
                    </label>
                    <label className="flex-1">
                      <span className="text-[10px] font-medium text-[var(--text-muted)] block mb-1.5">樣式</span>
                      <select
                        value={snapshot.fontStyle}
                        onChange={(e) => apply([{ kind: "set-style", key: "fontStyle", value: e.target.value }])}
                        className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
                      >
                        <option value="normal">Normal</option>
                        <option value="italic">Italic</option>
                      </select>
                    </label>
                  </div>
                </Section>

                <div className="border-t border-[var(--border-subtle)]" />

                {/* Color */}
                <Section title="顏色">
                  <ColorField
                    label="文字顏色"
                    value={snapshot.color}
                    onChange={(v) => apply([{ kind: "set-style", key: "color", value: v }])}
                  />
                  <ColorField
                    label="背景顏色"
                    value={snapshot.backgroundColor ?? "#ffffff"}
                    dim={!snapshot.backgroundColor}
                    onChange={(v) => apply([{ kind: "set-style", key: "backgroundColor", value: v }])}
                    onClear={() => apply([{ kind: "set-style", key: "backgroundColor", value: null }])}
                    clearable
                  />
                  <SliderField
                    label="透明度"
                    value={snapshot.opacity}
                    min={0}
                    max={1}
                    step={0.01}
                    onChange={(v) => apply([{ kind: "set-style", key: "opacity", value: String(Math.round(v * 100) / 100) }])}
                  />
                </Section>

                <div className="border-t border-[var(--border-subtle)]" />

                {/* Alignment */}
                <Section title="對齊">
                  <div className="flex gap-1">
                    {[
                      { v: "left", label: "左" },
                      { v: "center", label: "中" },
                      { v: "right", label: "右" },
                      { v: "justify", label: "兩端" },
                    ].map(({ v, label }) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => apply([{ kind: "set-style", key: "textAlign", value: v }])}
                        className={`flex-1 rounded-lg py-1.5 text-xs font-medium border transition-all cursor-pointer ${
                          snapshot.textAlign === v
                            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--bg-page)]"
                            : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--text-muted)]"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </Section>

                {/* Size */}
                <div className="border-t border-[var(--border-subtle)]" />
                <Section title="尺寸">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-medium text-[var(--text-muted)]">寬度</span>
                      <button
                        type="button"
                        onClick={() => apply([{ kind: "set-style", key: "width", value: null }])}
                        className="text-[9px] px-1.5 py-0.5 rounded border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        auto
                      </button>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1200}
                      step={1}
                      value={snapshot.width ?? 0}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        apply([{ kind: "set-style", key: "width", value: `${Math.round(v)}px` }]);
                      }}
                      className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-[var(--border-subtle)] accent-[var(--accent)]"
                    />
                    <span className="text-[10px] font-mono text-[var(--text-secondary)]">{snapshot.width ?? "auto"}</span>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-medium text-[var(--text-muted)]">高度</span>
                      <button
                        type="button"
                        onClick={() => apply([{ kind: "set-style", key: "height", value: null }])}
                        className="text-[9px] px-1.5 py-0.5 rounded border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        auto
                      </button>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1200}
                      step={1}
                      value={snapshot.height ?? 0}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        apply([{ kind: "set-style", key: "height", value: `${Math.round(v)}px` }]);
                      }}
                      className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-[var(--border-subtle)] accent-[var(--accent)]"
                    />
                    <span className="text-[10px] font-mono text-[var(--text-secondary)]">{snapshot.height ?? "auto"}</span>
                  </div>
                </Section>

                {/* Spacing */}
                <div className="border-t border-[var(--border-subtle)]" />
                <Section title="間距">
                  <SliderField
                    label="外邊距 (margin)"
                    value={snapshot.margin ?? 0}
                    min={0}
                    max={120}
                    step={1}
                    suffix="px"
                    onChange={(v) => apply([{ kind: "set-style", key: "margin", value: `${Math.round(v)}px` }])}
                  />
                  <SliderField
                    label="內邊距 (padding)"
                    value={snapshot.padding ?? 0}
                    min={0}
                    max={120}
                    step={1}
                    suffix="px"
                    onChange={(v) => apply([{ kind: "set-style", key: "padding", value: `${Math.round(v)}px` }])}
                  />
                </Section>

                {/* Border */}
                <div className="border-t border-[var(--border-subtle)]" />
                <Section title="邊框">
                  <SliderField
                    label="粗細"
                    value={snapshot.borderWidth ?? 0}
                    min={0}
                    max={20}
                    step={1}
                    suffix="px"
                    onChange={(v) => apply([{ kind: "set-style", key: "borderWidth", value: v === 0 ? null : `${Math.round(v)}px` }])}
                  />
                  <div className="flex gap-2">
                    <label className="flex-1">
                      <span className="text-[10px] font-medium text-[var(--text-muted)] block mb-1.5">樣式</span>
                      <select
                        value={snapshot.borderStyle ?? "none"}
                        onChange={(e) => apply([{ kind: "set-style", key: "borderStyle", value: e.target.value === "none" ? null : e.target.value }])}
                        className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
                      >
                        {["none", "solid", "dashed", "dotted", "double"].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <ColorField
                    label="顏色"
                    value={snapshot.borderColor ?? "#000000"}
                    dim={!snapshot.borderColor}
                    onChange={(v) => apply([{ kind: "set-style", key: "borderColor", value: v }])}
                    onClear={() => apply([{ kind: "set-style", key: "borderColor", value: null }])}
                    clearable
                  />
                  <SliderField
                    label="圓角"
                    value={snapshot.borderRadius ?? 0}
                    min={0}
                    max={50}
                    step={1}
                    suffix="px"
                    onChange={(v) => apply([{ kind: "set-style", key: "borderRadius", value: v === 0 ? null : `${Math.round(v)}px` }])}
                  />
                </Section>

                {/* Box Shadow */}
                <div className="border-t border-[var(--border-subtle)]" />
                <Section title="陰影">
                  <div className="flex gap-1 flex-wrap">
                    {[
                      { label: "無", value: null },
                      { label: "極淡", value: "0 1px 2px rgba(0,0,0,0.08)" },
                      { label: "淡", value: "0 1px 3px rgba(0,0,0,0.12)" },
                      { label: "中", value: "0 4px 6px rgba(0,0,0,0.1)" },
                      { label: "重", value: "0 10px 15px rgba(0,0,0,0.15)" },
                    ].map(({ label, value }) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => apply([{ kind: "set-style", key: "boxShadow", value }])}
                        className={`flex-1 rounded-lg py-1.5 text-[10px] font-medium border transition-all cursor-pointer ${
                          label === "無" && !snapshot.boxShadow
                            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--bg-page)]"
                            : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--text-muted)]"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  {snapshot.boxShadow && (
                    <div className="text-[9px] font-mono text-[var(--text-muted)] truncate mt-1">
                      {snapshot.boxShadow}
                    </div>
                  )}
                </Section>

                {/* Layout */}
                <div className="border-t border-[var(--border-subtle)]" />
                <Section title="佈局">
                  <div className="flex gap-2">
                    <label className="flex-1">
                      <span className="text-[10px] font-medium text-[var(--text-muted)] block mb-1.5">顯示</span>
                      <select
                        value={snapshot.display ?? "block"}
                        onChange={(e) => apply([{ kind: "set-style", key: "display", value: e.target.value === "block" ? null : e.target.value }])}
                        className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
                      >
                        {["block", "inline", "inline-block", "flex", "inline-flex", "none"].map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </label>
                    <label className="flex-1">
                      <span className="text-[10px] font-medium text-[var(--text-muted)] block mb-1.5">溢出</span>
                      <select
                        value={snapshot.overflow ?? "visible"}
                        onChange={(e) => apply([{ kind: "set-style", key: "overflow", value: e.target.value === "visible" ? null : e.target.value }])}
                        className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
                      >
                        {["visible", "hidden", "auto", "scroll"].map((o) => (
                          <option key={o} value={o}>{o}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                </Section>

                {/* Related Comments */}
                {(() => {
                  const related = comments.filter(
                    (c) => c.line === selected!.line && c.column === selected!.column,
                  );
                  return related.length > 0 ? (
                  <>
                    <div className="border-t border-[var(--border-subtle)]" />
                    <Section title={`留言 (${related.length})`}>
                      {related.map((c) => (
                        <div key={c.id} className="text-xs text-[var(--text-primary)] bg-[var(--bg-elevated)] rounded-lg px-3 py-2 mb-1.5">
                          {c.text}
                        </div>
                      ))}
                    </Section>
                  </>
                  ) : null;
                })()}

                {/* Style File Save */}
                <div className="border-t border-[var(--border-subtle)] px-4 py-4">
                  <button
                    type="button"
                    onClick={saveStylesToFile}
                    className="w-full rounded-lg bg-[var(--accent)] text-[var(--bg-page)] py-2.5 text-xs font-bold hover:opacity-90 transition-all cursor-pointer active:scale-[0.98]"
                  >
                    儲存到檔案
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* Comment Input */}
      <div className="border-t border-[var(--border-subtle)] px-4 py-3">
        <div className="flex flex-col gap-2">
          <textarea
            value={commentDraft}
            onChange={(e) => setCommentDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                handleAddComment();
              }
            }}
            placeholder="對此元素留言…"
            rows={2}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] resize-none focus:outline-none focus:border-[var(--accent)] transition-colors"
          />
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono text-[var(--text-muted)]">
              ⌘+Enter 送出
            </span>
            <button
              type="button"
              onClick={handleAddComment}
              disabled={!commentDraft.trim()}
              className="rounded-lg bg-[var(--accent)] text-[var(--bg-page)] px-4 py-1.5 text-xs font-bold hover:opacity-90 transition-all disabled:opacity-30 cursor-pointer"
            >
              留言
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Sub-components ─── */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="px-4 py-3 space-y-3">
      <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
        {title}
      </h3>
      {children}
    </div>
  );
}

function SliderField({
  label,
  value,
  min,
  max,
  step,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  onChange: (v: number) => void;
}) {
  const [local, setLocal] = useState(value);

  useEffect(() => {
    if (!Number.isNaN(value)) setLocal(value);
  }, [value]);

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[10px] font-medium text-[var(--text-muted)]">{label}</span>
        <span className="text-[10px] font-mono text-[var(--text-secondary)]">
          {local}{suffix ?? ""}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={local}
        onChange={(e) => {
          const v = parseFloat(e.target.value);
          setLocal(v);
          onChange(v);
        }}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-[var(--border-subtle)] accent-[var(--accent)]"
      />
    </div>
  );
}

function ColorField({
  label,
  value,
  dim,
  onChange,
  onClear,
  clearable,
}: {
  label: string;
  value: string;
  dim?: boolean;
  onChange: (v: string) => void;
  onClear?: () => void;
  clearable?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-[10px] font-medium text-[var(--text-muted)] w-14 shrink-0">{label}</span>
      <label className="relative inline-flex size-7 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <span
          className="size-4 rounded-sm"
          style={{
            background: dim
              ? "repeating-conic-gradient(#d4d4d4 0% 25%, transparent 0% 50%) 0px 0px / 6px 6px"
              : value,
          }}
        />
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 h-7 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 text-[10px] font-mono text-[var(--text-primary)] uppercase focus:outline-none focus:border-[var(--accent)]"
      />
      {clearable && onClear && (
        <button
          type="button"
          onClick={onClear}
          className="text-[var(--text-muted)] hover:text-red-500 cursor-pointer shrink-0"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}
    </div>
  );
}
