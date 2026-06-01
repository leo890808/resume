import { useEffect, useRef, useState } from "react";
import { useInspector } from "./provider";

export function CommentWidget() {
  const { active, comments, removeComment } = useInspector();
  const [open, setOpen] = useState(false);
  const [bounce, setBounce] = useState(false);
  const prevCount = useRef(comments.length);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (comments.length > prevCount.current && comments.length > 0) {
      setBounce(true);
      const t = setTimeout(() => setBounce(false), 400);
      prevCount.current = comments.length;
      return () => clearTimeout(t);
    }
    prevCount.current = comments.length;
  }, [comments.length]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  if (active) return null;

  const commentsByLine = [...comments].reverse();

  return (
    <div
      ref={ref}
      data-inspector-ui
      className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2 print:hidden"
    >
      {open && (
        <div className="w-80 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
            <span className="text-xs font-bold text-[var(--text-primary)]">
              留言 ({comments.length})
            </span>
            <button
              type="button"
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              onClick={() => setOpen(false)}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          {comments.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs text-[var(--text-muted)]">
              尚無留言 — 點擊履歷任一元素即可留言
            </p>
          ) : (
            <ul className="max-h-72 overflow-auto">
              {commentsByLine.map((c) => (
                <li
                  key={c.id}
                  className="flex items-start gap-3 border-b border-[var(--border-subtle)] px-4 py-3 last:border-0"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-mono text-[var(--text-muted)] mb-0.5">
                      #{c.line}:{c.column}
                    </div>
                    <div className="text-xs text-[var(--text-primary)] break-words whitespace-pre-wrap">
                      {c.text}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeComment(c.id)}
                    className="shrink-0 rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-red-500 cursor-pointer transition-colors"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-bold shadow-lg hover:bg-[var(--bg-elevated)] transition-all cursor-pointer ${bounce ? "comment-bounce" : ""}`}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        {comments.length}
      </button>
    </div>
  );
}
