import { useCallback, useEffect, useRef, useState } from "react";
import { useInspector } from "./provider";
import type { EditOp, StyleSnapshot } from "./types";
import { computeElementPath, ensureElementId } from "./persist";
import { DataPanel } from "./data-panel";
import {
  Bold as BoldIcon,
  Italic as ItalicIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Type,
  Palette,
  Sliders,
  Sparkles,
  Undo2,
  Redo2,
  Copy,
  Clipboard,
  RotateCcw,
  Save,
  X,
} from "lucide-react";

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

const CURATED_COLORS = [
  { name: "石墨黑", hex: "#171717" },
  { name: "海軍藍", hex: "#1e3a8a" },
  { name: "普魯士藍", hex: "#1b365d" },
  { name: "極光綠", hex: "#065f46" },
  { name: "深青綠", hex: "#0f766e" },
  { name: "勃根地紅", hex: "#881337" },
  { name: "板岩灰", hex: "#475569" },
  { name: "青銅古銅", hex: "#78350f" },
];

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

  // Apply quick presets
  const applyPreset = useCallback((preset: "title" | "subtitle" | "body" | "caption") => {
    if (!selected) return;
    const ops: EditOp[] = [];
    if (preset === "title") {
      ops.push({ kind: "set-style", key: "fontSize", value: "24px" });
      ops.push({ kind: "set-style", key: "fontWeight", value: "700" });
      ops.push({ kind: "set-style", key: "lineHeight", value: "1.2" });
    } else if (preset === "subtitle") {
      ops.push({ kind: "set-style", key: "fontSize", value: "16px" });
      ops.push({ kind: "set-style", key: "fontWeight", value: "600" });
      ops.push({ kind: "set-style", key: "lineHeight", value: "1.3" });
    } else if (preset === "body") {
      ops.push({ kind: "set-style", key: "fontSize", value: "12px" });
      ops.push({ kind: "set-style", key: "fontWeight", value: "400" });
      ops.push({ kind: "set-style", key: "lineHeight", value: "1.5" });
    } else if (preset === "caption") {
      ops.push({ kind: "set-style", key: "fontSize", value: "10px" });
      ops.push({ kind: "set-style", key: "fontWeight", value: "400" });
      ops.push({ kind: "set-style", key: "lineHeight", value: "1.4" });
    }
    apply(ops);
  }, [selected, apply]);

  return (
    <div
      data-inspector-ui
      className={`fixed right-0 top-0 bottom-0 z-40 w-80 border-l border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md shadow-2xl flex flex-col overflow-hidden transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        active ? "translate-x-0" : "translate-x-full"
      }`}
    >
      {/* Tabs */}
      <div className="flex border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 shrink-0">
        <button
          type="button"
          onClick={() => setTab("content")}
          className={`flex-1 py-3.5 text-xs font-bold text-center transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            tab === "content"
              ? "text-blue-500 border-b-2 border-blue-500 bg-blue-500/5"
              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          <span>內容資料</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("style")}
          className={`flex-1 py-3.5 text-xs font-bold text-center transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            tab === "style"
              ? "text-blue-500 border-b-2 border-blue-500 bg-blue-500/5"
              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          <span>樣式設計</span>
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        {tab === "content" ? (
          <DataPanel />
        ) : (
          <>
            {!selected || !snapshot ? (
              <div className="flex flex-col items-center justify-center h-full px-6 py-12 text-center select-none">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center mb-4">
                  <Sparkles className="w-6 h-6 animate-pulse" />
                </div>
                <h4 className="text-xs font-bold text-[var(--text-primary)] mb-1">視覺樣式編輯器</h4>
                <p className="text-[11px] text-[var(--text-muted)] max-w-[200px] leading-relaxed">
                  點擊履歷畫布上的任何文字、區塊或線條，即可即時調整排版、顏色及間距。
                </p>
              </div>
            ) : (
              <>
                {/* Element Info Header */}
                <div className="px-4 py-3 bg-blue-500/5 border-b border-blue-500/10 flex items-center gap-3 shrink-0">
                  <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-blue-500/10 text-blue-500 font-mono text-[10px] font-bold shrink-0">
                    {getElementLabel(selected.anchor).split('.')[0].toUpperCase() || 'EL'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-mono font-bold text-blue-500 truncate">{getElementLabel(selected.anchor)}</div>
                    <div className="text-[9px] text-[var(--text-muted)] font-mono">{Math.round(selected.anchor.getBoundingClientRect().width)} × {Math.round(selected.anchor.getBoundingClientRect().height)}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="shrink-0 w-6 h-6 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer transition-all"
                  >
                    <X className="w-3.5 h-3.5" />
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
                    <div className="flex items-center gap-0.5 px-4 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/20 overflow-x-auto select-none shrink-0">
                      {crumbs.map((el, i) => (
                        <span key={i} className="flex items-center gap-0.5 whitespace-nowrap">
                          {i > 0 && (
                            <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-[var(--text-muted)] shrink-0 mx-0.5">
                              <polyline points="9 18 15 12 9 6" />
                            </svg>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              ensureElementId(el);
                              setSelected({ line: 0, column: 0, anchor: el });
                            }}
                            className="text-[9px] font-mono text-[var(--text-muted)] hover:text-blue-500 hover:bg-blue-500/10 px-1.5 py-0.5 rounded cursor-pointer transition-all truncate max-w-[80px]"
                            title={el.tagName.toLowerCase() + (el.className ? `.${el.className.split(" ").filter(c => c.length > 1).slice(0, 2).join(".")}` : "")}
                          >
                            {el.tagName.toLowerCase()}
                          </button>
                        </span>
                      ))}
                    </div>
                  );
                })()}

                {/* Toolbar */}
                <div className="flex items-center gap-1.5 px-3 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/30 shrink-0 select-none">
                  <button
                    type="button"
                    disabled={!canUndo}
                    onClick={undo}
                    title="復原 (⌘Z)"
                    className="flex items-center justify-center w-7 h-7 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer transition-all"
                  >
                    <Undo2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={!canRedo}
                    onClick={redo}
                    title="重做 (⌘⇧Z)"
                    className="flex items-center justify-center w-7 h-7 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer transition-all"
                  >
                    <Redo2 className="w-4 h-4" />
                  </button>
                  <span className="w-px h-4 bg-[var(--border-subtle)]" />
                  <button
                    type="button"
                    onClick={copyStyles}
                    title="複製元素樣式"
                    className="flex items-center justify-center w-7 h-7 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer transition-all"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={!hasCopiedStyles}
                    onClick={pasteStyles}
                    title="貼上樣式"
                    className="flex items-center justify-center w-7 h-7 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer transition-all"
                  >
                    <Clipboard className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const keys = ["fontSize","fontWeight","fontStyle","fontFamily","color","backgroundColor","opacity","textAlign","lineHeight","letterSpacing","margin","padding","borderWidth","borderStyle","borderColor","borderRadius","width","height","boxShadow","display","overflow"];
                      apply(keys.map((key) => ({ kind: "set-style", key, value: null })));
                    }}
                    title="清除自訂樣式"
                    className="flex items-center justify-center w-7 h-7 rounded-lg text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/10 cursor-pointer transition-all ml-auto"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>

                {/* Text Content */}
                {snapshot.text !== null && (
                  <Section title="編輯文字內容">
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
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] resize-none focus:outline-none focus:border-blue-500 transition-all shadow-inner leading-relaxed"
                    />
                  </Section>
                )}

                <Divider />

                {/* Typography Presets */}
                <Section title="排版預設值 (一鍵排版)">
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { type: "title", label: "大標題 (24px)" },
                      { type: "subtitle", label: "副標題 (16px)" },
                      { type: "body", label: "正文 (12px)" },
                      { type: "caption", label: "微標記 (10px)" },
                    ].map((p) => (
                      <button
                        key={p.type}
                        type="button"
                        onClick={() => applyPreset(p.type as any)}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:bg-blue-500/5 hover:border-blue-500/30 hover:text-blue-500 py-1.5 px-2 text-[10px] font-medium text-[var(--text-secondary)] transition-all cursor-pointer text-left truncate"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </Section>

                <Divider />

                {/* Typography */}
                <Section title="字體與版面">
                  <div className="space-y-3">
                    <SliderField
                      label="字體大小"
                      value={snapshot.fontSize}
                      min={8}
                      max={72}
                      step={1}
                      suffix="px"
                      onChange={(v) => apply([{ kind: "set-style", key: "fontSize", value: `${Math.round(v)}px` }])}
                    />
                    <SliderField
                      label="行高比例 (line-height)"
                      value={snapshot.lineHeight ?? 1.4}
                      min={0.8}
                      max={3}
                      step={0.05}
                      onChange={(v) => apply([{ kind: "set-style", key: "lineHeight", value: String(Math.round(v * 100) / 100) }])}
                    />
                    <SliderField
                      label="字元間距"
                      value={snapshot.letterSpacing}
                      min={-2}
                      max={12}
                      step={0.1}
                      suffix="px"
                      onChange={(v) => {
                        const n = Math.round(v * 10) / 10;
                        apply([{ kind: "set-style", key: "letterSpacing", value: n === 0 ? null : `${n}px` }]);
                      }}
                    />

                    {/* Font Family */}
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-[var(--text-secondary)]">字型家族</span>
                      <select
                        value={snapshot.fontFamily}
                        onChange={(e) => apply([{ kind: "set-style", key: "fontFamily", value: e.target.value }])}
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-blue-500 cursor-pointer shadow-sm transition-all"
                      >
                        {[
                          "Arial", "Helvetica", "Georgia", "Times New Roman",
                          "Courier New", "Inter", "Roboto", "Open Sans",
                          "Lato", "Montserrat", "sans-serif", "serif", "monospace",
                        ].map((f) => (
                          <option key={f} value={f}>{f}</option>
                        ))}
                      </select>
                    </div>

                    {/* Bold & Italic Toggles */}
                    <div className="flex gap-2">
                      <div className="flex-1 flex flex-col gap-1">
                        <span className="text-[10px] font-bold text-[var(--text-secondary)]">樣式風格</span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              const nextWeight = snapshot.fontWeight >= 600 ? "400" : "700";
                              apply([{ kind: "set-style", key: "fontWeight", value: nextWeight }]);
                            }}
                            className={`flex-1 rounded-xl py-2 flex items-center justify-center gap-1 border transition-all cursor-pointer ${
                              snapshot.fontWeight >= 600
                                ? "border-blue-500 bg-blue-500/10 text-blue-500 font-bold"
                                : "border-[var(--border-subtle)] text-[var(--text-secondary)] bg-[var(--bg-elevated)] hover:border-[var(--text-muted)]"
                            }`}
                          >
                            <BoldIcon className="w-3.5 h-3.5" />
                            <span className="text-[10px]">加粗</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const nextStyle = snapshot.fontStyle === "italic" ? "normal" : "italic";
                              apply([{ kind: "set-style", key: "fontStyle", value: nextStyle }]);
                            }}
                            className={`flex-1 rounded-xl py-2 flex items-center justify-center gap-1 border transition-all cursor-pointer ${
                              snapshot.fontStyle === "italic"
                                ? "border-blue-500 bg-blue-500/10 text-blue-500 italic font-bold"
                                : "border-[var(--border-subtle)] text-[var(--text-secondary)] bg-[var(--bg-elevated)] hover:border-[var(--text-muted)]"
                            }`}
                          >
                            <ItalicIcon className="w-3.5 h-3.5" />
                            <span className="text-[10px]">斜體</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Section>

                <Divider />

                {/* Curated Palette Selector & Custom Colors */}
                <Section title="色彩色彩項目">
                  <div className="space-y-3.5">
                    {/* Curated Palette */}
                    <div>
                      <span className="text-[10px] font-bold text-[var(--text-secondary)] block mb-2">精選專業配色</span>
                      <div className="grid grid-cols-4 gap-2">
                        {CURATED_COLORS.map((c) => (
                          <button
                            key={c.hex}
                            type="button"
                            onClick={() => apply([{ kind: "set-style", key: "color", value: c.hex }])}
                            title={c.name}
                            className={`w-full aspect-square rounded-xl relative border transition-all cursor-pointer flex items-center justify-center hover:scale-105 active:scale-95 ${
                              snapshot.color.toLowerCase() === c.hex.toLowerCase()
                                ? "border-blue-500 ring-2 ring-blue-500/20"
                                : "border-[var(--border-subtle)]"
                            }`}
                            style={{ backgroundColor: c.hex }}
                          >
                            {snapshot.color.toLowerCase() === c.hex.toLowerCase() && (
                              <span className="absolute w-1.5 h-1.5 rounded-full bg-white shadow-sm" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    <ColorField
                      label="文字自訂"
                      value={snapshot.color}
                      onChange={(v) => apply([{ kind: "set-style", key: "color", value: v }])}
                    />
                    <ColorField
                      label="背景自訂"
                      value={snapshot.backgroundColor ?? "#ffffff"}
                      dim={!snapshot.backgroundColor}
                      onChange={(v) => apply([{ kind: "set-style", key: "backgroundColor", value: v }])}
                      onClear={() => apply([{ kind: "set-style", key: "backgroundColor", value: null }])}
                      clearable
                    />
                    <SliderField
                      label="不透明度 (opacity)"
                      value={snapshot.opacity}
                      min={0}
                      max={1}
                      step={0.01}
                      onChange={(v) => apply([{ kind: "set-style", key: "opacity", value: String(Math.round(v * 100) / 100) }])}
                    />
                  </div>
                </Section>

                <Divider />

                {/* Alignment */}
                <Section title="文字對齊">
                  <div className="flex p-0.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                    {[
                      { v: "left", icon: AlignLeft, label: "靠左" },
                      { v: "center", icon: AlignCenter, label: "居中" },
                      { v: "right", icon: AlignRight, label: "靠右" },
                      { v: "justify", icon: AlignJustify, label: "分散" },
                    ].map(({ v, icon: Icon, label }) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => apply([{ kind: "set-style", key: "textAlign", value: v }])}
                        title={label}
                        className={`flex-1 rounded-lg py-1.5 flex items-center justify-center transition-all cursor-pointer ${
                          snapshot.textAlign === v
                            ? "bg-blue-500 text-white shadow-sm font-semibold"
                            : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]/40"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </button>
                    ))}
                  </div>
                </Section>

                <Divider />

                {/* Dimensions */}
                <Section title="容器尺寸 (寬高)">
                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold text-[var(--text-secondary)]">寬度</span>
                        <button
                          type="button"
                          onClick={() => apply([{ kind: "set-style", key: "width", value: null }])}
                          className="text-[9px] px-2 py-0.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
                        >
                          自動 (auto)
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
                        className="w-full h-1 bg-[var(--border-subtle)] rounded-lg appearance-none cursor-pointer accent-blue-500"
                      />
                      <span className="text-[10px] font-mono text-[var(--text-secondary)] block mt-1">{snapshot.width ? `${snapshot.width}px` : "auto"}</span>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold text-[var(--text-secondary)]">高度</span>
                        <button
                          type="button"
                          onClick={() => apply([{ kind: "set-style", key: "height", value: null }])}
                          className="text-[9px] px-2 py-0.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
                        >
                          自動 (auto)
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
                        className="w-full h-1 bg-[var(--border-subtle)] rounded-lg appearance-none cursor-pointer accent-blue-500"
                      />
                      <span className="text-[10px] font-mono text-[var(--text-secondary)] block mt-1">{snapshot.height ? `${snapshot.height}px` : "auto"}</span>
                    </div>
                  </div>
                </Section>

                <Divider />

                {/* Spacing */}
                <Section title="內外邊距 Spacing">
                  <div className="space-y-3.5">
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
                  </div>
                </Section>

                <Divider />

                {/* Border */}
                <Section title="框線與圓角">
                  <div className="space-y-3">
                    <SliderField
                      label="邊框粗細"
                      value={snapshot.borderWidth ?? 0}
                      min={0}
                      max={20}
                      step={1}
                      suffix="px"
                      onChange={(v) => apply([{ kind: "set-style", key: "borderWidth", value: v === 0 ? null : `${Math.round(v)}px` }])}
                    />
                    <div className="flex gap-2">
                      <div className="flex-1 flex flex-col gap-1">
                        <span className="text-[10px] font-bold text-[var(--text-secondary)] block mb-1">邊框種類</span>
                        <select
                          value={snapshot.borderStyle ?? "none"}
                          onChange={(e) => apply([{ kind: "set-style", key: "borderStyle", value: e.target.value === "none" ? null : e.target.value }])}
                          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-blue-500 cursor-pointer shadow-sm"
                        >
                          {["none", "solid", "dashed", "dotted", "double"].map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <ColorField
                      label="邊框色彩"
                      value={snapshot.borderColor ?? "#000000"}
                      dim={!snapshot.borderColor}
                      onChange={(v) => apply([{ kind: "set-style", key: "borderColor", value: v }])}
                      onClear={() => apply([{ kind: "set-style", key: "borderColor", value: null }])}
                      clearable
                    />
                    <SliderField
                      label="邊角圓角"
                      value={snapshot.borderRadius ?? 0}
                      min={0}
                      max={50}
                      step={1}
                      suffix="px"
                      onChange={(v) => apply([{ kind: "set-style", key: "borderRadius", value: v === 0 ? null : `${Math.round(v)}px` }])}
                    />
                  </div>
                </Section>

                <Divider />

                {/* Box Shadow */}
                <Section title="陰影與質感">
                  <div className="flex flex-col gap-2">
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
                              ? "border-blue-500 bg-blue-500/10 text-blue-500 font-bold"
                              : "border-[var(--border-subtle)] text-[var(--text-secondary)] bg-[var(--bg-elevated)] hover:border-[var(--text-muted)]"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    {snapshot.boxShadow && (
                      <div className="text-[9px] font-mono text-[var(--text-muted)] truncate select-all px-2 py-1 rounded bg-[var(--bg-elevated)]">
                        {snapshot.boxShadow}
                      </div>
                    )}
                  </div>
                </Section>

                <Divider />

                {/* Layout */}
                <Section title="容器佈局 (Layout)">
                  <div className="flex gap-2.5">
                    <label className="flex-1 flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-[var(--text-secondary)] block mb-1">顯示模式</span>
                      <select
                        value={snapshot.display ?? "block"}
                        onChange={(e) => apply([{ kind: "set-style", key: "display", value: e.target.value === "block" ? null : e.target.value }])}
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-blue-500 cursor-pointer shadow-sm"
                      >
                        {["block", "inline", "inline-block", "flex", "inline-flex", "none"].map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </label>
                    <label className="flex-1 flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-[var(--text-secondary)] block mb-1">溢出控制</span>
                      <select
                        value={snapshot.overflow ?? "visible"}
                        onChange={(e) => apply([{ kind: "set-style", key: "overflow", value: e.target.value === "visible" ? null : e.target.value }])}
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-blue-500 cursor-pointer shadow-sm"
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
                    <Divider />
                    <Section title={`留言 (${related.length})`}>
                      {related.map((c) => (
                        <div key={c.id} className="text-xs text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl px-3 py-2.5 mb-1.5 shadow-sm leading-relaxed">
                          {c.text}
                        </div>
                      ))}
                    </Section>
                  </>
                  ) : null;
                })()}

                {/* Style File Save */}
                <div className="border-t border-[var(--border-subtle)] px-4 py-4 shrink-0 bg-[var(--bg-elevated)]/25">
                  <button
                    type="button"
                    onClick={saveStylesToFile}
                    className="w-full rounded-xl bg-blue-500 hover:bg-blue-600 text-white py-2.5 text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-[0.98] flex items-center justify-center gap-1.5"
                  >
                    <Save className="w-4 h-4" />
                    儲存樣式變更
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* Comment Input */}
      {selected && tab === "style" && (
        <div className="border-t border-[var(--border-subtle)] px-4 py-3 shrink-0 bg-[var(--bg-elevated)]/30">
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
              placeholder="新增標註留言…"
              rows={2}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] resize-none focus:outline-none focus:border-blue-500 transition-all shadow-inner"
            />
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono text-[var(--text-muted)] select-none">
                ⌘+Enter 快速送出
              </span>
              <button
                type="button"
                onClick={handleAddComment}
                disabled={!commentDraft.trim()}
                className="rounded-lg bg-blue-500 text-white px-4 py-1.5 text-xs font-bold hover:bg-blue-600 transition-all disabled:opacity-30 disabled:hover:bg-blue-500 cursor-pointer shadow"
              >
                留言
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Sub-components ─── */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="px-4 py-4 space-y-3">
      <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-secondary)]">
        {title}
      </h3>
      {children}
    </div>
  );
}

function Divider() {
  return <div className="border-t border-[var(--border-subtle)]" />;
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
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold text-[var(--text-secondary)]">{label}</span>
        <span className="text-[10px] font-mono text-blue-500 font-bold bg-blue-500/5 px-1.5 py-0.5 rounded-md">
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
        className="w-full h-1 bg-[var(--border-subtle)] rounded-lg appearance-none cursor-pointer accent-blue-500"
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
      <span className="text-[10px] font-bold text-[var(--text-secondary)] w-14 shrink-0">{label}</span>
      <label className="relative inline-flex size-8 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-sm hover:border-blue-500/50 transition-all">
        <span
          className="size-5 rounded-lg shadow-inner"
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
        className="flex-1 h-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-[10px] font-mono text-[var(--text-primary)] uppercase focus:outline-none focus:border-blue-500 shadow-sm"
      />
      {clearable && onClear && (
        <button
          type="button"
          onClick={onClear}
          title="清除顏色"
          className="w-7 h-7 flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-red-500 hover:border-red-500/30 cursor-pointer shrink-0 transition-all"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
