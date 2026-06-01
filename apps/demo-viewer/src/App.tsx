import { useState, useEffect, useCallback, useRef, useLayoutEffect, useMemo, Fragment } from "react";
import { ThemeProvider, useTheme } from "./theme";
import { A4Page } from "@open-resume/core";
import type { ResumeData } from "@open-resume/core";
import { InspectorProvider, useInspector } from "./inspector/provider";
import { InspectOverlay } from "./inspector/overlay";
import { InspectorPanel } from "./inspector/panel";
import { CommentWidget } from "./inspector/comment-widget";
import { ResumeDataProvider, useResumeData, loadData, saveData } from "./inspector/data-store";
import { LoginPage, isAuthenticated, logout } from "./LoginPage";


/* ================================================================
   SVG 圖標
   ================================================================ */

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function ArrowLeftIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );
}

function PrintIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 6 2 18 2 18 9" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="8" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function FolderIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function MoreHorizontalIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function MoveIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="5 9 2 12 5 15" /><polyline points="9 5 12 2 15 5" /><polyline points="15 19 12 22 9 19" /><polyline points="19 9 22 12 19 15" /><line x1="2" y1="12" x2="22" y2="12" /><line x1="12" y1="2" x2="12" y2="22" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

function LogOutIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z" />
    </svg>
  );
}

/* ================================================================
   動態掃描樣例履歷
   ================================================================ */

type ResumeModule = {
  default: React.ComponentType<{ data: ResumeData }>;
  defaultData: ResumeData;
  multiPage?: boolean;
  category?: string;
};

const resumeModules = import.meta.glob<ResumeModule>("../resumes/*/index.tsx", { eager: true });

type ResumeItem = {
  id: string;
  name: string;
  title: string;
  Component: React.ComponentType<{ data: ResumeData }>;
  defaultData: ResumeData;
  multiPage?: boolean;
  category?: string;
};

const resumes: ResumeItem[] = Object.entries(resumeModules).map(([path, mod]) => {
  const id = path.match(/[^/]+\/([^/]+)\/index\.tsx$/)?.[1] ?? path;
  const data = mod.defaultData;
  return {
    id,
    name: data.name ?? data.profile?.name ?? id,
    title: data.profile?.title ?? "Resume",
    Component: mod.default,
    defaultData: data,
    multiPage: mod.multiPage,
    category: mod.category,
  };
});

/* ================================================================
   資料夾/隱藏 狀態管理 (localStorage)
   ================================================================ */

const FOLDERS_KEY = "demo-viewer-folders";
const RESUME_FOLDER_KEY = "demo-viewer-resume-folder";
const RESUME_HIDDEN_KEY = "demo-viewer-resume-hidden";

function getFolders(): string[] {
  try {
    const data = localStorage.getItem(FOLDERS_KEY);
    if (data) return JSON.parse(data);
  } catch {}
  return ["參考"];
}

function setFolders(folders: string[]) {
  localStorage.setItem(FOLDERS_KEY, JSON.stringify(folders));
}

function getResumeFolder(id: string): string | null {
  try {
    const data = localStorage.getItem(RESUME_FOLDER_KEY);
    if (data) {
      const map = JSON.parse(data);
      return map[id] ?? null;
    }
  } catch {}
  return null;
}

function setResumeFolder(id: string, folder: string) {
  try {
    const data = localStorage.getItem(RESUME_FOLDER_KEY);
    const map = data ? JSON.parse(data) : {};
    map[id] = folder;
    localStorage.setItem(RESUME_FOLDER_KEY, JSON.stringify(map));
  } catch {}
}

function isResumeHidden(id: string): boolean {
  try {
    const data = localStorage.getItem(RESUME_HIDDEN_KEY);
    if (data) {
      const arr = JSON.parse(data);
      return arr.includes(id);
    }
  } catch {}
  return false;
}

function hideResume(id: string) {
  try {
    const data = localStorage.getItem(RESUME_HIDDEN_KEY);
    const arr = data ? JSON.parse(data) : [];
    if (!arr.includes(id)) {
      arr.push(id);
      localStorage.setItem(RESUME_HIDDEN_KEY, JSON.stringify(arr));
    }
  } catch {}
}

function getAllResumeFolderMap(): Record<string, string> {
  try {
    const data = localStorage.getItem(RESUME_FOLDER_KEY);
    if (data) return JSON.parse(data);
  } catch {}
  return {};
}

function setAllResumeFolderMap(map: Record<string, string>) {
  localStorage.setItem(RESUME_FOLDER_KEY, JSON.stringify(map));
}

/* ================================================================
   子組件
   ================================================================ */

function ResumeThumbnail({ Component, data }: { Component: React.ComponentType<{ data: ResumeData }>; data: ResumeData }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    setScale(el.offsetWidth / 793.7);
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      if (w > 0) {
        setScale(w / 793.7);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={wrapRef} className="relative w-full rounded-lg overflow-hidden transition-transform duration-300 group-hover:scale-[1.02]" style={{ aspectRatio: "210/297" }}>
      <div
        className="a4-page a4-page-no-padding flex flex-col items-start justify-start text-left top-0 left-0 origin-top-left pointer-events-none"
        style={{ position: "absolute", width: "210mm", height: "297mm", transform: scale ? `scale(${scale})` : "none" }}
      >
        <div className="a4-page-content">
          {scale && (
            <div className="relative w-full h-full">
              <Component data={data} />
            </div>
          )}
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/5 to-transparent dark:from-black/20" />
    </div>
  );
}

function ResumeCard({
  item,
  folders,
  onView,
  onDuplicate,
  onMove,
  onDelete,
}: {
  item: ResumeItem;
  folders: string[];
  onView: () => void;
  onDuplicate: (item: ResumeItem) => void;
  onMove: (item: ResumeItem) => void;
  onDelete: (item: ResumeItem) => void;
}) {
  const savedData = loadData(item.id) ?? item.defaultData;
  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const displayName = savedData.name || savedData.profile?.name || item.id;
  const displayTitle = savedData.profile?.title || "Resume";

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen]);

  const handleStartEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setNameDraft(displayName);
    setEditing(true);
  };

  const handleSaveName = () => {
    const trimmed = nameDraft.trim();
    if (trimmed && trimmed !== displayName) {
      savedData.name = trimmed;
      saveData(item.id, savedData);
    }
    setEditing(false);
  };

  return (
    <div className="group flex flex-col gap-3">
      <div className="relative cursor-pointer transition-all">
        <div onClick={onView}>
          <ResumeThumbnail Component={item.Component} data={savedData} />
        </div>
        <div className="absolute inset-0 hover:bg-black/40 transition-all duration-300 rounded-lg flex items-start justify-end p-2 pointer-events-none">
          <button
            onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }}
            className="opacity-0 group-hover:opacity-100 transition-all cursor-pointer bg-white/90 hover:bg-white text-gray-700 p-1.5 rounded-full shadow-lg pointer-events-auto"
            title="更多操作"
          >
            <MoreHorizontalIcon />
          </button>
        </div>
        {menuOpen && (
          <div ref={menuRef} className="absolute top-12 right-2 z-50 w-44 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl shadow-2xl overflow-hidden py-1 animate-in fade-in slide-in-from-top-2">
            <button onClick={() => { setMenuOpen(false); onView(); }} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer">
              <EyeIcon /> 查看
            </button>
            <button onClick={() => { setMenuOpen(false); onMove(item); }} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer">
              <MoveIcon /> 移動
            </button>
            <button onClick={() => { setMenuOpen(false); onDuplicate(item); }} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer">
              <CopyIcon /> 複製
            </button>
            <div className="border-t border-[var(--border-subtle)] my-1" />
            <button onClick={() => { setMenuOpen(false); onDelete(item); }} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer">
              <TrashIcon /> 刪除
            </button>
          </div>
        )}
      </div>
      <div className="flex flex-col">
        {editing ? (
          <input
            autoFocus
            className="text-sm font-semibold text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-default)] rounded px-1.5 py-0.5 outline-none focus:ring-2 focus:ring-blue-500/40"
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            onBlur={handleSaveName}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSaveName();
              if (e.key === "Escape") setEditing(false);
            }}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <div className="flex items-center gap-1.5 group/name">
            <h3
              className="text-sm font-semibold text-[var(--text-primary)] truncate cursor-pointer hover:text-[var(--accent)] transition-colors"
              onClick={handleStartEdit}
              title="點擊重新命名"
            >
              {displayName}
            </h3>
            <button
              onClick={handleStartEdit}
              className="opacity-0 group-hover/name:opacity-100 transition-opacity cursor-pointer text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <EditIcon />
            </button>
          </div>
        )}
        <p className="text-[11px] text-[var(--text-secondary)] truncate">
          {displayTitle}
        </p>
        <div className="flex items-center justify-between mt-1.5">
          <span className="text-[9px] px-1.5 py-0.5 bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded font-medium">
            模板
          </span>
        </div>
      </div>
    </div>
  );
}

function DuplicateDialog({
  item,
  onClose,
}: {
  item: ResumeItem;
  onClose: () => void;
}) {
  const savedData = loadData(item.id) ?? item.defaultData;
  const defaultName = `${savedData.name || savedData.profile?.name || "未命名"} (副本)`;
  const [name, setName] = useState(defaultName);
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    const trimmed = name.trim() || `${item.id}-copy`;
    const slug = trimmed.replace(/[^a-zA-Z0-9\u4e00-\u9fff_-]/g, "-").toLowerCase();
    const newId = `${slug}-${Date.now()}`;
    setLoading(true);
    try {
      const res = await fetch("/__duplicate-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceId: item.id, newId, name: trimmed }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "複製失敗");
      }
      window.location.reload();
    } catch (e) {
      alert(`複製失敗: ${e instanceof Error ? e.message : "未知錯誤"}`);
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center" onClick={onClose}>
        <div
          className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-in fade-in slide-in-from-bottom-2"
          onClick={(e) => e.stopPropagation()}
        >
          <h2 className="text-base font-bold text-[var(--text-primary)] mb-1">複製模板</h2>
          <p className="text-xs text-[var(--text-secondary)] mb-5">
            將為「{savedData.name || savedData.profile?.name || item.id}」建立一個副本
          </p>
          <label className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1.5">模板名稱</label>
          <input
            autoFocus
            className="w-full text-sm text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-default)] rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500/40 mb-5"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !loading) handleConfirm(); if (e.key === "Escape") onClose(); }}
          />
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              取消
            </button>
            <button
              onClick={handleConfirm}
              disabled={loading}
              className="px-4 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  複製中...
                </>
              ) : (
                "確認複製"
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function AddFolderDialog({
  onClose,
  onConfirm,
}: {
  onClose: () => void;
  onConfirm: (name: string) => void;
}) {
  const [name, setName] = useState("");

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center" onClick={onClose}>
      <div
        className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-in fade-in slide-in-from-bottom-2"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-base font-bold text-[var(--text-primary)] mb-1">新增資料夾</h2>
        <p className="text-xs text-[var(--text-secondary)] mb-5">為履歷建立新的分類資料夾</p>
        <label className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1.5">資料夾名稱</label>
        <input
          autoFocus
          className="w-full text-sm text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-default)] rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500/40 mb-5"
          value={name}
          placeholder="請輸入名稱"
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && name.trim()) onConfirm(name.trim()); if (e.key === "Escape") onClose(); }}
        />
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-lg transition-colors cursor-pointer"
          >取消</button>
          <button
            onClick={() => { if (name.trim()) onConfirm(name.trim()); }}
            disabled={!name.trim()}
            className="px-4 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >建立</button>
        </div>
      </div>
    </div>
  );
}

function RenameFolderDialog({
  currentName,
  onClose,
  onConfirm,
}: {
  currentName: string;
  onClose: () => void;
  onConfirm: (newName: string) => void;
}) {
  const [name, setName] = useState(currentName);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center" onClick={onClose}>
      <div
        className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-in fade-in slide-in-from-bottom-2"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-base font-bold text-[var(--text-primary)] mb-1">重新命名資料夾</h2>
        <p className="text-xs text-[var(--text-secondary)] mb-5">為「{currentName}」輸入新名稱</p>
        <label className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1.5">資料夾名稱</label>
        <input
          autoFocus
          className="w-full text-sm text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-default)] rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500/40 mb-5"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && name.trim() && name !== currentName) onConfirm(name.trim()); if (e.key === "Escape") onClose(); }}
        />
        <div className="flex items-center justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-lg transition-colors cursor-pointer">取消</button>
          <button
            onClick={() => { if (name.trim() && name !== currentName) onConfirm(name.trim()); }}
            disabled={!name.trim() || name === currentName}
            className="px-4 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >儲存</button>
        </div>
      </div>
    </div>
  );
}

function DeleteFolderConfirmDialog({
  folderName,
  count,
  onClose,
  onConfirm,
}: {
  folderName: string;
  count: number;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center" onClick={onClose}>
      <div
        className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-in fade-in slide-in-from-bottom-2"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-base font-bold text-[var(--text-primary)] mb-1">刪除資料夾</h2>
        <p className="text-xs text-[var(--text-secondary)] mb-5">
          確定要刪除「{folderName}」？{count > 0 ? `其中的 ${count} 份履歷將移至「參考」。` : ''}
        </p>
        <div className="flex items-center justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-lg transition-colors cursor-pointer">取消</button>
          <button onClick={() => { onConfirm(); onClose(); }} className="px-4 py-2 text-sm font-bold text-white bg-red-600 hover:bg-red-500 rounded-lg transition-colors cursor-pointer">刪除</button>
        </div>
      </div>
    </div>
  );
}

function MoveDialog({
  item,
  folders,
  onClose,
  onConfirm,
}: {
  item: ResumeItem;
  folders: string[];
  onClose: () => void;
  onConfirm: (targetFolder: string) => void;
}) {
  const savedData = loadData(item.id) ?? item.defaultData;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center" onClick={onClose}>
      <div
        className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-in fade-in slide-in-from-bottom-2"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-base font-bold text-[var(--text-primary)] mb-1">移動履歷</h2>
        <p className="text-xs text-[var(--text-secondary)] mb-5">
          將「{savedData.name || savedData.profile?.name || item.id}」移動到：
        </p>
        <div className="space-y-1 max-h-60 overflow-y-auto">
          {folders.map((f) => (
            <button
              key={f}
              onClick={() => onConfirm(f)}
              className="flex items-center gap-3 w-full px-3 py-2.5 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] rounded-lg transition-colors cursor-pointer"
            >
              <FolderIcon />
              {f}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-end mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-lg transition-colors cursor-pointer"
          >取消</button>
        </div>
      </div>
    </div>
  );
}

function DeleteConfirmDialog({
  item,
  onClose,
  onConfirm,
}: {
  item: ResumeItem;
  onClose: () => void;
  onConfirm: (item: ResumeItem) => void;
}) {
  const savedData = loadData(item.id) ?? item.defaultData;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center" onClick={onClose}>
      <div
        className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-in fade-in slide-in-from-bottom-2"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-base font-bold text-[var(--text-primary)] mb-1">刪除履歷</h2>
        <p className="text-xs text-[var(--text-secondary)] mb-5">
          確定要刪除「{savedData.name || savedData.profile?.name || item.id}」？此操作無法復原。
        </p>
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-lg transition-colors cursor-pointer"
          >取消</button>
          <button
            onClick={() => { onConfirm(item); onClose(); }}
            className="px-4 py-2 text-sm font-bold text-white bg-red-600 hover:bg-red-500 rounded-lg transition-colors cursor-pointer"
          >刪除</button>
        </div>
      </div>
    </div>
  );
}

function FolderTab({
  name,
  active,
  count,
  onSelect,
  onRename,
  onDelete,
}: {
  name: string;
  active: boolean;
  count: number;
  onSelect: () => void;
  onRename: () => void;
  onDelete: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (btnRef.current && !btnRef.current.contains(target) &&
          menuRef.current && !menuRef.current.contains(target)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen]);

  const openMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      setMenuPos({ top: rect.bottom + 4, left: rect.left });
    }
    setMenuOpen(true);
  };

  return (
    <div className="relative shrink-0 group/folder">
      <button
        ref={btnRef}
        onClick={onSelect}
        className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
          active
            ? "border-[var(--accent)] text-[var(--text-primary)]"
            : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        }`}
      >
        <FolderIcon />
        {name}
        <span className="text-[10px] text-[var(--text-muted)] bg-[var(--bg-elevated)] px-1.5 py-0.5 rounded-full">{count}</span>
        <button
          onClick={openMenu}
          className="opacity-0 group-hover/folder:opacity-100 transition-opacity p-0.5 rounded hover:bg-[var(--bg-elevated)] cursor-pointer"
        >
          <ChevronDownIcon />
        </button>
      </button>
      {menuOpen && (
        <div
          ref={menuRef}
          style={{ position: "fixed", top: menuPos.top, left: menuPos.left, zIndex: 9999 }}
          className="w-36 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl shadow-2xl overflow-hidden py-1 animate-in fade-in"
          onClick={(e) => e.stopPropagation()}
        >
          <button onClick={() => { setMenuOpen(false); onRename(); }} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer">
            <EditIcon /> 編輯
          </button>
          <button onClick={() => { setMenuOpen(false); onDelete(); }} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer">
            <TrashIcon /> 刪除
          </button>
        </div>
      )}
    </div>
  );
}

function ResumeDashboard({
  onSelect,
}: {
  onSelect: (item: ResumeItem) => void;
}) {
  const { dark, toggle } = useTheme();
  const [folders, setFoldersState] = useState<string[]>(() => getFolders());
  const [activeFolder, setActiveFolder] = useState<string>(folders[0] || "參考");
  const [addFolderOpen, setAddFolderOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState<string | null>(null);
  const [deleteFolderTarget, setDeleteFolderTarget] = useState<string | null>(null);
  const [duplicateTarget, setDuplicateTarget] = useState<ResumeItem | null>(null);
  const [moveTarget, setMoveTarget] = useState<ResumeItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ResumeItem | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const saveFolders = useCallback((newFolders: string[]) => {
    setFoldersState(newFolders);
    setFolders(newFolders);
  }, []);

  const handleAddFolder = (name: string) => {
    const newFolders = [...folders, name];
    saveFolders(newFolders);
    setActiveFolder(name);
    setAddFolderOpen(false);
  };

  const handleRenameFolder = (oldName: string, newName: string) => {
    // Update folder list
    const newFolders = folders.map(f => f === oldName ? newName : f);
    saveFolders(newFolders);
    // Update resume folder assignments
    const map = getAllResumeFolderMap();
    for (const [id, folder] of Object.entries(map)) {
      if (folder === oldName) map[id] = newName;
    }
    setAllResumeFolderMap(map);
    if (activeFolder === oldName) setActiveFolder(newName);
    setRenameTarget(null);
    setRefreshKey(k => k + 1);
  };

  const handleDeleteFolder = (folderName: string) => {
    // Move resumes to 參考
    const map = getAllResumeFolderMap();
    for (const [id, folder] of Object.entries(map)) {
      if (folder === folderName) {
        map[id] = "參考";
      }
    }
    setAllResumeFolderMap(map);
    // Remove folder
    const newFolders = folders.filter(f => f !== folderName);
    saveFolders(newFolders);
    if (activeFolder === folderName) setActiveFolder("參考");
    setDeleteFolderTarget(null);
    setRefreshKey(k => k + 1);
  };

  const handleDuplicate = (item: ResumeItem) => {
    setDuplicateTarget(item);
  };

  const handleMove = (item: ResumeItem, targetFolder: string) => {
    setResumeFolder(item.id, targetFolder);
    setRefreshKey(k => k + 1);
    setMoveTarget(null);
  };

  const handleDelete = (item: ResumeItem) => {
    hideResume(item.id);
    setRefreshKey(k => k + 1);
  };

  const visibleResumes = useMemo(() => {
    return resumes.filter(r => {
      if (isResumeHidden(r.id)) return false;
      const folder = getResumeFolder(r.id) || r.category || "參考";
      return folder === activeFolder;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFolder, refreshKey]);

  const folderCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of resumes) {
      if (isResumeHidden(r.id)) continue;
      const folder = getResumeFolder(r.id) || r.category || "參考";
      counts[folder] = (counts[folder] || 0) + 1;
    }
    return counts;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  return (
    <main className="min-h-screen bg-[var(--bg-page)]">
      <header className="bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] px-8 py-4 flex items-center justify-between sticky top-0 z-50 backdrop-blur-sm bg-[var(--bg-surface)]/80">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[var(--accent)] rounded-lg flex items-center justify-center">
            <span className="text-[var(--bg-page)] font-bold text-lg">R</span>
          </div>
          <h1 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">Open Resume</h1>
          <span className="text-[10px] text-[var(--text-muted)] bg-[var(--bg-elevated)] px-2 py-0.5 rounded-full border border-[var(--border-subtle)]">v0.1.0</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            className="theme-toggle w-9 h-9 flex items-center justify-center rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-default)] transition-all cursor-pointer"
          >
            {dark ? <SunIcon /> : <MoonIcon />}
          </button>
          <button
            onClick={logout}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-red-400 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-lg hover:border-red-400/30 transition-all cursor-pointer"
            title="登出"
          >
            <LogOutIcon />
            登出
          </button>
        </div>
      </header>

      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/50">
        <div className="max-w-7xl mx-auto px-8 flex items-center gap-1 overflow-x-auto">
          {folders.map(f => (
            <FolderTab
              key={f}
              name={f}
              active={activeFolder === f}
              count={folderCounts[f] ?? 0}
              onSelect={() => setActiveFolder(f)}
              onRename={() => setRenameTarget(f)}
              onDelete={() => setDeleteFolderTarget(f)}
            />
          ))}
          <button
            onClick={() => setAddFolderOpen(true)}
            className="flex items-center gap-1.5 px-3 py-3 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors shrink-0 cursor-pointer"
          >
            <PlusIcon />
            新增資料夾
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-10">
        {visibleResumes.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-[var(--text-muted)] text-sm">此資料夾尚無履歷</p>
            <p className="text-[var(--text-muted)] text-xs mt-1">可以從其他資料夾移動履歷過來</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-10 gap-y-12">
            {visibleResumes.map((r, i) => (
              <div key={r.id} className="animate-card-enter" style={{ animationDelay: `${i * 60}ms` }}>
                <ResumeCard
                  item={r}
                  folders={folders}
                  onView={() => onSelect(r)}
                  onDuplicate={handleDuplicate}
                  onMove={setMoveTarget}
                  onDelete={setDeleteTarget}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {addFolderOpen && (
        <AddFolderDialog onClose={() => setAddFolderOpen(false)} onConfirm={handleAddFolder} />
      )}
      {renameTarget && (
        <RenameFolderDialog currentName={renameTarget} onClose={() => setRenameTarget(null)} onConfirm={(n) => handleRenameFolder(renameTarget, n)} />
      )}
      {deleteFolderTarget && (
        <DeleteFolderConfirmDialog folderName={deleteFolderTarget} count={folderCounts[deleteFolderTarget] ?? 0} onClose={() => setDeleteFolderTarget(null)} onConfirm={() => handleDeleteFolder(deleteFolderTarget)} />
      )}
      {duplicateTarget && (
        <DuplicateDialog item={duplicateTarget} onClose={() => setDuplicateTarget(null)} />
      )}
      {moveTarget && (
        <MoveDialog item={moveTarget} folders={folders} onClose={() => setMoveTarget(null)} onConfirm={(f) => handleMove(moveTarget, f)} />
      )}
      {deleteTarget && (
        <DeleteConfirmDialog item={deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} />
      )}
    </main>
  );
}

/* ================================================================
   匯出工具
   ================================================================ */

async function exportWordDoc(name: string) {
  const page = document.querySelector('.a4-page');
  if (!page) return;

  try {
    const clone = page.cloneNode(true) as HTMLElement;
    clone.style.boxShadow = 'none';
    clone.style.margin = '0';
    clone.style.overflow = 'visible';

    const keyProps = [
      'display', 'position',
      'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
      'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
      'font-family', 'font-size', 'font-weight', 'font-style',
      'line-height', 'text-align', 'color', 'background-color',
      'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width',
      'border-top-style', 'border-right-style', 'border-bottom-style', 'border-left-style',
      'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color',
      'border-radius', 'gap', 'flex-direction', 'flex-wrap', 'align-items', 'justify-content',
      'overflow', 'text-decoration', 'white-space', 'word-break', 'width', 'height',
      'vertical-align', 'list-style', 'float',
    ];

    function inlineStyles(el: HTMLElement) {
      const cs = window.getComputedStyle(el);
      for (const prop of keyProps) {
        const val = cs.getPropertyValue(prop);
        if (val && val !== 'none') {
          el.style.setProperty(prop, val);
        }
      }
      for (let i = 0; i < el.children.length; i++) {
        inlineStyles(el.children[i] as HTMLElement);
      }
    }

    inlineStyles(clone);
    clone.querySelectorAll('[data-inspector-overlay], [data-inspector-ui]').forEach((el) => el.remove());
    clone.querySelectorAll('.a4-overflow-indicator').forEach((el) => el.remove());

    const html = `<!DOCTYPE html>
<html xmlns:o='urn:schemas-microsoft-com:office:office'
      xmlns:w='urn:schemas-microsoft-com:office:word'
      xmlns='http://www.w3.org/TR/REC-html40'>
<head>
  <meta charset="utf-8">
  <title>${name}</title>
  <!--[if gte mso 9]>
  <xml>
    <w:WordDocument>
      <w:View>Print</w:View>
      <w:Zoom>100</w:Zoom>
    </w:WordDocument>
  </xml>
  <![endif]-->
  <style>
    @page { size: A4 portrait; margin: 0; }
    body { margin: 0; padding: 0; background: white; }
    .a4-overflow-indicator { display: none !important; }
  </style>
</head>
<body>${clone.outerHTML}</body>
</html>`;

    const blob = new Blob(['\ufeff' + html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name || 'resume'}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (e) {
    console.error('Word export failed:', e);
    alert('Word 匯出失敗，請查看控制台錯誤訊息');
  }
}

/* ================================================================
   A4 詳情頁
   ================================================================ */

function CrosshairIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

function ResumeView({
  item,
  onBack,
}: {
  item: ResumeItem;
  onBack: () => void;
}) {
  const [warnings, setWarnings] = useState<string[]>([]);
  const { active, toggle, setResumeId } = useInspector();
  const { data } = useResumeData();
  const { dark, toggle: toggleTheme } = useTheme();
  const [exportOpen, setExportOpen] = useState(false);

  useEffect(() => {
    setResumeId(item.id);
    return () => setResumeId(null);
  }, [item.id, setResumeId]);

  return (
    <div className="min-h-screen bg-[var(--bg-page)]">
      <header
        className="ui-toolbar fixed top-0 left-0 z-50 flex items-center justify-between bg-[var(--bg-surface)]/90 backdrop-blur-md border-b border-[var(--border-subtle)] px-6 py-3 text-sm print:hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{ right: active ? "320px" : "0px" }}
      >
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer group">
            <span className="group-hover:-translate-x-1 transition-transform"><ArrowLeftIcon /></span>
            返回
          </button>
          <div className="w-px h-4 bg-[var(--border-subtle)]" />
          <span className="font-bold tracking-tight text-[var(--text-primary)]">Open Resume</span>
        </div>
        <div className="flex items-center gap-5">
          <div className="hidden sm:flex flex-col items-end leading-none">
            <span className="text-[var(--text-primary)] font-medium">{data.name || data.profile.name}</span>
            <span className="text-[var(--text-muted)] text-[10px] mt-1 uppercase font-bold tracking-wider">{data.profile.title}</span>
          </div>
          {!active && (
            <div className="relative">
              <button
                onClick={() => setExportOpen(!exportOpen)}
                className="flex items-center gap-2 bg-[var(--accent)] text-[var(--bg-page)] px-5 py-2 rounded-lg text-sm font-bold hover:opacity-90 transition-all cursor-pointer active:scale-95"
              >
                <DownloadIcon />
                輸出
                <span className={`transition-transform duration-200 ${exportOpen ? "rotate-180" : ""}`}><ChevronDownIcon /></span>
              </button>
              {exportOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setExportOpen(false)} />
                  <div className="absolute right-0 top-full mt-2 z-50 w-40 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl shadow-2xl overflow-hidden py-1 animate-in fade-in slide-in-from-bottom-2">
                    <button
                      onClick={() => { setExportOpen(false); window.print(); }}
                      className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
                    >
                      <PrintIcon />
                      PDF
                    </button>
                    <button
                      onClick={() => { setExportOpen(false); exportWordDoc(data.name || data.profile.name); }}
                      className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="16" y1="13" x2="8" y2="13" />
                        <line x1="16" y1="17" x2="8" y2="17" />
                      </svg>
                      WORD
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
          <button
            onClick={toggleTheme}
            className="theme-toggle w-9 h-9 flex items-center justify-center rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-default)] transition-all cursor-pointer"
          >
            {dark ? <SunIcon /> : <MoonIcon />}
          </button>
          <button
            onClick={toggle}
            className={`flex items-center gap-2.5 px-4 py-2 rounded-lg text-sm font-bold transition-all duration-200 cursor-pointer ${
              active
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20 ring-2 ring-blue-400/40"
                : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)] hover:border-[var(--border-default)] hover:shadow-sm"
            }`}
          >
            <span className={`relative flex items-center gap-1.5 ${active ? "after:absolute after:-right-2.5 after:top-1/2 after:-translate-y-1/2 after:w-1.5 after:h-1.5 after:rounded-full after:bg-green-400 after:animate-pulse" : ""}`}>
              <CrosshairIcon />
              編輯模式
            </span>
            <kbd className="ml-1 rounded px-1 py-px text-[9px] font-mono border border-current/20">
              I
            </kbd>
          </button>
        </div>
      </header>

      <main
        className="a4-viewport transition-all duration-300"
        role="main"
        style={{ "--viewport-pr": active ? "336px" : "16px" } as React.CSSProperties}
      >
        {item.multiPage ? (
          <div className="animate-a4-enter">
            <div data-inspector-root className="relative">
              <item.Component data={data} />
              <InspectOverlay />
            </div>
          </div>
        ) : (
          <div className="animate-a4-enter">
            <A4Page noPadding onOverflow={(msgs) => setWarnings(msgs)}>
              <div data-inspector-root className="relative w-full h-full">
              <item.Component data={data} />
              <InspectOverlay />
            </div>
          </A4Page>
          </div>
        )}

        {warnings.length > 0 && !active && (
          <div className="ui-toolbar print:hidden w-[210mm] bg-red-950/80 border border-red-800/50 rounded-lg p-5 text-sm shadow-xl animate-slide-up" role="alert">
            <h3 className="font-bold text-red-400 mb-2 flex items-center gap-2">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              內容溢出警告 (共 {warnings.length} 處)
            </h3>
            <ul className="list-disc list-inside text-red-300/80 space-y-1 ml-1">
              {warnings.map((w, i) => <li key={i}>{w}</li>)}
            </ul>
          </div>
        )}
      </main>

      <InspectorPanel />
      <CommentWidget />
    </div>
  );
}

/* ================================================================
   根組件
   ================================================================ */

export default function App() {
  const [authenticated, setAuthenticated] = useState(() => isAuthenticated());
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const path = window.location.pathname.replace(/^\/+/, "").replace(/\/+$/, "");
    return path || null;
  });

  const navigate = useCallback((id: string | null) => {
    window.history.pushState({ resumeId: id }, "", id ? `/${id}` : "/");
    setSelectedId(id);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname.replace(/^\/+/, "").replace(/\/+$/, "");
      setSelectedId(path || null);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const selected = useMemo(
    () => (selectedId ? (resumes.find((r) => r.id === selectedId) ?? null) : null),
    [selectedId],
  );

  useEffect(() => {
    if (selectedId && !selected) {
      navigate(null);
    }
  }, [selectedId, selected, navigate]);

  if (!authenticated) {
    return (
      <ThemeProvider>
        <LoginPage onLogin={() => setAuthenticated(true)} />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <InspectorProvider>
        <div key={selected?.id ?? "dashboard"} className="animate-page-enter">
          {selected ? (
            <ResumeDataProvider resumeId={selected.id} initialData={selected.defaultData}>
              <ResumeView item={selected} onBack={() => navigate(null)} />
            </ResumeDataProvider>
          ) : (
            <ResumeDashboard onSelect={(item) => navigate(item.id)} />
          )}
        </div>
      </InspectorProvider>
    </ThemeProvider>
  );
}
