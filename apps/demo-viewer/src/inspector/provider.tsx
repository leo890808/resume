import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useRef,
  useEffect,
  type ReactNode,
} from "react";
import type { EditOp, ResumeComment, SelectedTarget, StyleSnapshot } from "./types";
import {
  computeElementPath,
  resolveElementPath,
  saveAllOverrides,
  loadOverrides,
  persistStylesToFile,
  ensureElementId,
  type PersistedOverride,
} from "./persist";

export type InspectorCtx = {
  active: boolean;
  toggle: () => void;
  cancel: () => void;
  selected: SelectedTarget | null;
  setSelected: (s: SelectedTarget | null) => void;
  snapshot: StyleSnapshot | null;
  setSnapshot: (s: StyleSnapshot | null) => void;
  comments: ResumeComment[];
  addComment: (line: number, column: number, text: string, elementPath?: string | null) => void;
  removeComment: (id: string) => void;
  bufferOps: (line: number, column: number, anchor: HTMLElement, ops: EditOp[]) => void;
  pendingCount: number;
  commitEdits: () => void;
  cancelEdits: () => void;
  resumeId: string | null;
  setResumeId: (id: string | null) => void;
  saveStylesToFile: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  editVersion: number;
  copyStyles: () => void;
  pasteStyles: () => void;
  hasCopiedStyles: boolean;
};

const Ctx = createContext<InspectorCtx | null>(null);

export function useInspector(): InspectorCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useInspector must be used inside <InspectorProvider>");
  return v;
}

type Edits = {
  el: HTMLElement | null;
  originals: Map<string, string>;
  currents: Map<string, string | null>;
  originalText: string | null;
};

function captureOriginalText(el: HTMLElement): string {
  const parts: string[] = [];
  for (const child of Array.from(el.childNodes)) {
    if (child instanceof Text) parts.push(child.textContent ?? "");
    else if (child instanceof HTMLBRElement) parts.push("\n");
  }
  return parts.join("");
}

let commentCounter = 0;

export function InspectorProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(false);
  const [selected, setSelected] = useState<SelectedTarget | null>(null);
  const [snapshot, setSnapshot] = useState<StyleSnapshot | null>(null);
  const [comments, setComments] = useState<ResumeComment[]>([]);
  const [resumeId, setResumeIdState] = useState<string | null>(null);
  const pendingRef = useRef<Map<string, Edits>>(new Map());
  const [pendingCount, setPendingCount] = useState(0);
  const rootRef = useRef<HTMLElement | null>(null);
  const resumeIdRef = useRef(resumeId);
  resumeIdRef.current = resumeId;
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  type ChangeRecord = { elId: string; line: number; column: number; key: string; prevValue: string; newValue: string };
  const undoStackRef = useRef<ChangeRecord[][]>([]);
  const redoStackRef = useRef<ChangeRecord[][]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const selectedRef = useRef<SelectedTarget | null>(null);
  selectedRef.current = selected;
  const [editVersion, setEditVersion] = useState(0);

  const toggle = useCallback(() => {
    setActive((a) => {
      if (a) setSelected(null);
      return !a;
    });
  }, []);

  const cancel = useCallback(() => {
    setActive(false);
    setSelected(null);
    setSnapshot(null);
  }, []);

  const setResumeId = useCallback((id: string | null) => {
    setResumeIdState(id);
    setSelected(null);
    setSnapshot(null);
    pendingRef.current = new Map();
    setPendingCount(0);
  }, []);

  const addComment = useCallback(
    (line: number, column: number, text: string, elementPath: string | null = null) => {
      const id = `c-${Date.now().toString(36)}-${++commentCounter}`;
      setComments((prev) => [
        ...prev,
        { id, line, column, elementPath, text, ts: new Date().toISOString() },
      ]);
    },
    [],
  );

  const removeComment = useCallback((id: string) => {
    setComments((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const bufferOps = useCallback(
    (line: number, column: number, anchor: HTMLElement, ops: EditOp[]) => {
      ensureElementId(anchor);
      const elId = anchor.getAttribute("data-editor-id") ?? "";

      const key = `${line}:${column}`;
      if (!pendingRef.current.has(key)) {
        pendingRef.current.set(key, {
          el: anchor,
          originals: new Map(),
          currents: new Map(),
          originalText: null,
        });
      }
      const bucket = pendingRef.current.get(key)!;
      bucket.el = anchor;
      const style = anchor.style as unknown as Record<string, string>;

      const changes: ChangeRecord[] = [];

      for (const op of ops) {
        if (op.kind === "set-style") {
          if (!bucket.originals.has(op.key)) {
            bucket.originals.set(op.key, style[op.key] ?? "");
          }
          const prevValue = bucket.currents.get(op.key) ?? bucket.originals.get(op.key) ?? "";
          bucket.currents.set(op.key, op.value);
          if (anchor.isConnected) {
            style[op.key] = op.value ?? "";
          }
          changes.push({ elId, line, column, key: op.key, prevValue, newValue: op.value ?? "" });
        } else if (op.kind === "set-text") {
          if (bucket.originalText === null) {
            bucket.originalText = captureOriginalText(anchor);
          }
          bucket.currents.set("__text", op.value);
          if (anchor.isConnected) {
            applyTextToElement(anchor, op.value);
          }
          changes.push({ elId, line, column, key: "__text", prevValue: bucket.originalText ?? "", newValue: op.value ?? "" });
        }
      }

      if (changes.length > 0) {
        undoStackRef.current.push(changes);
        redoStackRef.current = [];
        setCanUndo(true);
        setCanRedo(false);
      }

      setPendingCount(pendingRef.current.size);
      setEditVersion((v) => v + 1);

      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = setTimeout(() => {
        const id = resumeIdRef.current;
        const root = rootRef.current ?? document.querySelector<HTMLElement>("[data-inspector-root]");
        if (id && root) {
          const existing = loadOverrides(id);
          const pending = buildOverrides(pendingRef.current, root);
          const merged = mergeOverrides(existing, pending);
          if (Object.keys(merged).length > 0) saveAllOverrides(id, merged);
        }
      }, 300);
    },
    [],
  );

  const revertEdits = useCallback(() => {
    for (const [, edits] of pendingRef.current) {
      const el = edits.el?.isConnected ? edits.el : null;
      if (!el) continue;
      const style = el.style as unknown as Record<string, string>;
      for (const [key, orig] of edits.originals) {
        style[key] = orig;
      }
      if (edits.originalText !== null) {
        applyTextToElement(el, edits.originalText);
      }
    }
    pendingRef.current = new Map();
    setPendingCount(0);
  }, []);

  const cancelEdits = useCallback(() => {
    revertEdits();
    setSelected(null);
    setSnapshot(null);
  }, [revertEdits]);

  const findElById = useCallback((elId: string): HTMLElement | null => {
    return document.querySelector<HTMLElement>(`[data-editor-id="${elId}"]`);
  }, []);

  const applyRecord = useCallback((record: ChangeRecord, useNew: boolean) => {
    const el = findElById(record.elId);
    if (!el?.isConnected) return;
    const value = useNew ? record.newValue : record.prevValue;
    if (record.key === "__text") {
      applyTextToElement(el, value);
    } else {
      const style = el.style as unknown as Record<string, string>;
      style[record.key] = value;
    }
  }, [findElById]);

  const undo = useCallback(() => {
    const batch = undoStackRef.current.pop();
    if (!batch) { setCanUndo(false); return; }
    for (const record of batch) {
      applyRecord(record, false);
    }
    redoStackRef.current.push(batch);
    setCanUndo(undoStackRef.current.length > 0);
    setCanRedo(true);
    for (const record of batch) {
      const editKey = `${record.line}:${record.column}`;
      const edits = pendingRef.current.get(editKey);
      edits?.currents.set(record.key, record.prevValue);
    }
    setEditVersion((v) => v + 1);
  }, [applyRecord]);

  const redo = useCallback(() => {
    const batch = redoStackRef.current.pop();
    if (!batch) { setCanRedo(false); return; }
    for (const record of batch) {
      applyRecord(record, true);
    }
    undoStackRef.current.push(batch);
    setCanRedo(redoStackRef.current.length > 0);
    setCanUndo(true);
    for (const record of batch) {
      const editKey = `${record.line}:${record.column}`;
      const edits = pendingRef.current.get(editKey);
      edits?.currents.set(record.key, record.newValue);
    }
    setEditVersion((v) => v + 1);
  }, [applyRecord]);

  const [copiedStyles, setCopiedStyles] = useState<Partial<StyleSnapshot> | null>(null);
  const [hasCopiedStyles, setHasCopiedStyles] = useState(false);

  const copyStyles = useCallback(() => {
    const s = snapshot;
    if (!s || !selected?.anchor) return;
    setCopiedStyles({
      fontFamily: s.fontFamily,
      fontSize: s.fontSize,
      fontWeight: s.fontWeight,
      fontStyle: s.fontStyle,
      color: s.color,
      backgroundColor: s.backgroundColor,
      opacity: s.opacity,
      textAlign: s.textAlign,
      lineHeight: s.lineHeight,
      letterSpacing: s.letterSpacing,
      margin: s.margin,
      padding: s.padding,
      borderWidth: s.borderWidth,
      borderStyle: s.borderStyle,
      borderColor: s.borderColor,
      borderRadius: s.borderRadius,
      boxShadow: s.boxShadow,
      display: s.display,
    });
    setHasCopiedStyles(true);
  }, [snapshot, selected]);

  const pasteStyles = useCallback(() => {
    if (!copiedStyles || !selected?.anchor) return;
    const ops: EditOp[] = [];
    for (const [key, value] of Object.entries(copiedStyles)) {
      if (value !== undefined) {
        ops.push({ kind: "set-style", key, value: String(value) });
      }
    }
    if (ops.length > 0) {
      bufferOps(selected.line, selected.column, selected.anchor, ops);
    }
  }, [copiedStyles, bufferOps, selected]);

  const commitEdits = useCallback(() => {
    const id = resumeId;
    if (!id) {
      pendingRef.current = new Map();
      setPendingCount(0);
      return;
    }
    const root = rootRef.current ?? document.querySelector<HTMLElement>("[data-inspector-root]");
    if (!root) {
      pendingRef.current = new Map();
      setPendingCount(0);
      return;
    }
    const existing = loadOverrides(id);
    const pending = buildOverrides(pendingRef.current, root);
    const merged = mergeOverrides(existing, pending);
    if (Object.keys(merged).length > 0) saveAllOverrides(id, merged);
    pendingRef.current = new Map();
    setPendingCount(0);
  }, [resumeId]);

  function buildOverrides(
    pending: Map<string, Edits>,
    root: HTMLElement,
  ): Record<string, PersistedOverride> {
    const overrides: Record<string, PersistedOverride> = {};
    for (const [, edits] of pending) {
      const el = edits.el?.isConnected ? edits.el : null;
      if (!el) continue;
      const path = computeElementPath(el, root);
      const style = el.style as unknown as Record<string, string>;
      const styles: Record<string, string> = {};
      for (const [key] of edits.originals) {
        styles[key] = style[key] ?? "";
      }
      const override: PersistedOverride = { styles };
      if (edits.originalText !== null) {
        override.text = captureOriginalText(el);
      }
      overrides[path] = override;
    }
    return overrides;
  }

  const saveStylesToFile = useCallback(() => {
    const id = resumeIdRef.current;
    const root = rootRef.current ?? document.querySelector<HTMLElement>("[data-inspector-root]");
    if (!id || !root) return;
    const existing = loadOverrides(id);
    const pending = buildOverrides(pendingRef.current, root);
    const merged = mergeOverrides(existing, pending);
    if (Object.keys(merged).length > 0) {
      saveAllOverrides(id, merged);
      persistStylesToFile(id, merged);
    }
    pendingRef.current = new Map();
    setPendingCount(0);
  }, []);

  const applyOverrides = useCallback((overrides: Record<string, PersistedOverride>) => {
    const root = document.querySelector<HTMLElement>("[data-inspector-root]");
    if (!root) return;
    for (const [path, override] of Object.entries(overrides)) {
      const el = resolveElementPath(path, root);
      if (!el) continue;
      const style = el.style as unknown as Record<string, string>;
      for (const [key, value] of Object.entries(override.styles)) {
        style[key] = value;
      }
      if (override.text !== undefined) {
        applyTextToElement(el, override.text);
      }
    }
  }, []);

  const restoreOverrides = useCallback((id: string) => {
    const root = document.querySelector<HTMLElement>("[data-inspector-root]");
    if (!root) return;
    rootRef.current = root;
    const overrides = loadOverrides(id);
    applyOverrides(overrides);
    fetch(`/__load-styles?resumeId=${encodeURIComponent(id)}`)
      .then((r) => r.json())
      .then((fileOverrides) => {
        if (Object.keys(fileOverrides).length > 0) {
          applyOverrides(fileOverrides);
        }
      })
      .catch(() => {});
  }, [applyOverrides]);

  useEffect(() => {
    if (!active) {
      revertEdits();
      undoStackRef.current = [];
      redoStackRef.current = [];
      setCanUndo(false);
      setCanRedo(false);
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
    }
  }, [active, revertEdits]);

  useEffect(() => {
    if (resumeId) {
      requestAnimationFrame(() => restoreOverrides(resumeId));
    }
  }, [resumeId, restoreOverrides]);

  const value = useMemo<InspectorCtx>(
    () => ({
      active,
      toggle,
      cancel,
      selected,
      setSelected,
      snapshot,
      setSnapshot,
      comments,
      addComment,
      removeComment,
      bufferOps,
      pendingCount,
      commitEdits,
      cancelEdits,
      resumeId,
      setResumeId,
      saveStylesToFile,
      undo,
      redo,
      canUndo,
      canRedo,
      editVersion,
      copyStyles,
      pasteStyles,
      hasCopiedStyles,
    }),
    [
      active, toggle, cancel, selected, snapshot, comments,
      addComment, removeComment, bufferOps, pendingCount, commitEdits,
      cancelEdits, resumeId, setResumeId, saveStylesToFile,
      undo, redo, canUndo, canRedo, editVersion,
      copyStyles, pasteStyles, hasCopiedStyles,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

function applyTextToElement(el: HTMLElement, value: string) {
  const parts: Text[] = [];
  collectTextNodes(el, parts);
  if (parts.length > 0) {
    parts[0].data = value;
    for (let i = 1; i < parts.length; i++) {
      parts[i].data = "";
    }
  }
}

function collectTextNodes(node: Node, out: Text[]) {
  for (const child of Array.from(node.childNodes)) {
    if (child instanceof Text) {
      out.push(child);
    } else if (child instanceof HTMLElement && !["BR", "SCRIPT", "STYLE"].includes(child.tagName)) {
      collectTextNodes(child, out);
    }
  }
}

function mergeOverrides(
  existing: Record<string, PersistedOverride>,
  pending: Record<string, PersistedOverride>,
): Record<string, PersistedOverride> {
  const merged = { ...existing };
  for (const [path, newOverride] of Object.entries(pending)) {
    if (merged[path]) {
      const mergedStyles = {
        ...merged[path].styles,
        ...newOverride.styles,
      };
      for (const [k, v] of Object.entries(mergedStyles)) {
        if (v === "" || v === null || v === undefined) {
          delete mergedStyles[k];
        }
      }
      merged[path] = {
        ...merged[path],
        styles: mergedStyles,
        ...(newOverride.text !== undefined ? { text: newOverride.text } : {}),
      };
      if (Object.keys(merged[path].styles).length === 0 && merged[path].text === undefined) {
        delete merged[path];
      }
    } else {
      const cleanedStyles = { ...newOverride.styles };
      for (const [k, v] of Object.entries(cleanedStyles)) {
        if (v === "" || v === null || v === undefined) {
          delete cleanedStyles[k];
        }
      }
      if (Object.keys(cleanedStyles).length > 0 || newOverride.text !== undefined) {
        merged[path] = {
          ...newOverride,
          styles: cleanedStyles,
        };
      }
    }
  }
  return merged;
}
