import { useCallback, useState } from "react";
import { useResumeData } from "./data-store";
import type { ResumeData, Profile, Experience, Project, SkillGroup } from "@open-resume/core";
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  User,
  Briefcase,
  FolderGit2,
  Wrench,
  Save,
  Check,
} from "lucide-react";

export function DataPanel() {
  const { data, update, dirty, saveToFile } = useResumeData();
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    profile: true,
    experience: false,
    projects: false,
    skills: false,
  });

  const toggleSection = (section: string) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const patchName = useCallback(
    (value: string) => {
      update((prev) => ({ ...prev, name: value }));
    },
    [update],
  );

  const patchProfile = useCallback(
    (field: keyof Profile, value: string) => {
      update((prev) => ({
        ...prev,
        profile: { ...prev.profile, [field]: value },
      }));
    },
    [update],
  );

  const addExperience = useCallback(() => {
    update((prev) => ({
      ...prev,
      experiences: [
        ...prev.experiences,
        { company: "", location: "", role: "", startDate: "", endDate: "", highlights: [""] },
      ],
    }));
  }, [update]);

  const updateExperience = useCallback(
    (idx: number, field: keyof Experience, value: string) => {
      update((prev) => {
        const next = [...prev.experiences];
        next[idx] = { ...next[idx], [field]: value };
        return { ...prev, experiences: next };
      });
    },
    [update],
  );

  const removeExperience = useCallback(
    (idx: number) => {
      update((prev) => ({
        ...prev,
        experiences: prev.experiences.filter((_, i) => i !== idx),
      }));
    },
    [update],
  );

  const moveExperience = useCallback(
    (idx: number, dir: "up" | "down") => {
      update((prev) => {
        const next = [...prev.experiences];
        const targetIdx = dir === "up" ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= next.length) return prev;
        const [temp] = next.splice(idx, 1);
        next.splice(targetIdx, 0, temp);
        return { ...prev, experiences: next };
      });
    },
    [update],
  );

  const addHighlight = useCallback(
    (expIdx: number) => {
      update((prev) => {
        const next = [...prev.experiences];
        next[expIdx] = { ...next[expIdx], highlights: [...next[expIdx].highlights, ""] };
        return { ...prev, experiences: next };
      });
    },
    [update],
  );

  const updateHighlight = useCallback(
    (expIdx: number, hlIdx: number, value: string) => {
      update((prev) => {
        const next = [...prev.experiences];
        const hls = [...next[expIdx].highlights];
        hls[hlIdx] = value;
        next[expIdx] = { ...next[expIdx], highlights: hls };
        return { ...prev, experiences: next };
      });
    },
    [update],
  );

  const removeHighlight = useCallback(
    (expIdx: number, hlIdx: number) => {
      update((prev) => {
        const next = [...prev.experiences];
        next[expIdx] = { ...next[expIdx], highlights: next[expIdx].highlights.filter((_, i) => i !== hlIdx) };
        return { ...prev, experiences: next };
      });
    },
    [update],
  );

  const addProject = useCallback(() => {
    update((prev) => ({
      ...prev,
      projects: [...prev.projects, { name: "", techStack: "", description: "" }],
    }));
  }, [update]);

  const updateProject = useCallback(
    (idx: number, field: keyof Project, value: string) => {
      update((prev) => {
        const next = [...prev.projects];
        next[idx] = { ...next[idx], [field]: value };
        return { ...prev, projects: next };
      });
    },
    [update],
  );

  const removeProject = useCallback(
    (idx: number) => {
      update((prev) => ({
        ...prev,
        projects: prev.projects.filter((_, i) => i !== idx),
      }));
    },
    [update],
  );

  const moveProject = useCallback(
    (idx: number, dir: "up" | "down") => {
      update((prev) => {
        const next = [...prev.projects];
        const targetIdx = dir === "up" ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= next.length) return prev;
        const [temp] = next.splice(idx, 1);
        next.splice(targetIdx, 0, temp);
        return { ...prev, projects: next };
      });
    },
    [update],
  );

  const addSkillGroup = useCallback(() => {
    update((prev) => ({
      ...prev,
      skillGroups: [...prev.skillGroups, { category: "", skills: [""] }],
    }));
  }, [update]);

  const updateSkillGroup = useCallback(
    (idx: number, field: keyof SkillGroup, value: string | string[]) => {
      update((prev) => {
        const next = [...prev.skillGroups];
        next[idx] = { ...next[idx], [field]: value };
        return { ...prev, skillGroups: next };
      });
    },
    [update],
  );

  const removeSkillGroup = useCallback(
    (idx: number) => {
      update((prev) => ({
        ...prev,
        skillGroups: prev.skillGroups.filter((_, i) => i !== idx),
      }));
    },
    [update],
  );

  const moveSkillGroup = useCallback(
    (idx: number, dir: "up" | "down") => {
      update((prev) => {
        const next = [...prev.skillGroups];
        const targetIdx = dir === "up" ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= next.length) return prev;
        const [temp] = next.splice(idx, 1);
        next.splice(targetIdx, 0, temp);
        return { ...prev, skillGroups: next };
      });
    },
    [update],
  );

  const addSkill = useCallback(
    (grpIdx: number) => {
      update((prev) => {
        const next = [...prev.skillGroups];
        next[grpIdx] = { ...next[grpIdx], skills: [...next[grpIdx].skills, ""] };
        return { ...prev, skillGroups: next };
      });
    },
    [update],
  );

  const updateSkill = useCallback(
    (grpIdx: number, skIdx: number, value: string) => {
      update((prev) => {
        const next = [...prev.skillGroups];
        const skills = [...next[grpIdx].skills];
        skills[skIdx] = value;
        next[grpIdx] = { ...next[grpIdx], skills };
        return { ...prev, skillGroups: next };
      });
    },
    [update],
  );

  const removeSkill = useCallback(
    (grpIdx: number, skIdx: number) => {
      update((prev) => {
        const next = [...prev.skillGroups];
        next[grpIdx] = { ...next[grpIdx], skills: next[grpIdx].skills.filter((_, i) => i !== skIdx) };
        return { ...prev, skillGroups: next };
      });
    },
    [update],
  );

  return (
    <div className="flex-1 flex flex-col overflow-hidden h-full">
      {/* Save & AutoSave Header Indicator */}
      <div className="flex items-center justify-between px-4 py-2 bg-[var(--bg-elevated)]/30 border-b border-[var(--border-subtle)] shrink-0 select-none">
        <div className="flex items-center gap-1.5">
          <span className={`flex h-2 w-2 rounded-full transition-all duration-300 ${dirty ? "bg-amber-500 animate-pulse" : "bg-green-500"}`} />
          <span className={`text-[10px] font-bold transition-all duration-300 ${dirty ? "text-amber-500" : "text-green-500"}`}>
            {dirty ? "內容已變更 (未儲存)" : "已自動儲存至快取"}
          </span>
        </div>
      </div>

      {/* Accordion List Container */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {/* Document name */}
        <div className="bg-[var(--bg-elevated)]/30 border border-[var(--border-subtle)] rounded-xl p-3 shadow-sm">
          <TextField label="履歷檔案標題" value={data.name ?? ""} onChange={patchName} />
        </div>

        {/* Profile Section */}
        <Accordion
          title="個人基本資料"
          icon={User}
          isOpen={openSections.profile}
          onToggle={() => toggleSection("profile")}
        >
          <div className="space-y-3 pt-2">
            <TextField label="姓名" value={data.profile.name} onChange={(v) => patchProfile("name", v)} />
            <TextField label="專業職稱" value={data.profile.title} onChange={(v) => patchProfile("title", v)} />
            <div className="grid grid-cols-2 gap-2">
              <TextField label="電子郵件" value={data.profile.email} onChange={(v) => patchProfile("email", v)} />
              <TextField label="聯絡電話" value={data.profile.phone} onChange={(v) => patchProfile("phone", v)} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <TextField label="LinkedIn" value={data.profile.linkedin} onChange={(v) => patchProfile("linkedin", v)} />
              <TextField label="GitHub" value={data.profile.github} onChange={(v) => patchProfile("github", v)} />
            </div>
            <TextAreaField label="個人專業簡介" value={data.profile.summary} onChange={(v) => patchProfile("summary", v)} rows={3} />
          </div>
        </Accordion>

        {/* Experience Section */}
        <Accordion
          title={`工作經歷 (${data.experiences.length})`}
          icon={Briefcase}
          isOpen={openSections.experience}
          onToggle={() => toggleSection("experience")}
        >
          <div className="space-y-3 pt-2">
            {data.experiences.map((exp, ei) => (
              <div key={ei} className="rounded-xl border border-[var(--border-subtle)] p-3 space-y-3 bg-[var(--bg-elevated)]/50 shadow-sm relative group">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2 select-none">
                  <span className="text-[10px] font-extrabold text-blue-500">經歷項目 #{ei + 1}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={ei === 0}
                      onClick={() => moveExperience(ei, "up")}
                      title="上移"
                      className="w-5 h-5 flex items-center justify-center rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-blue-500 disabled:opacity-20 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={ei === data.experiences.length - 1}
                      onClick={() => moveExperience(ei, "down")}
                      title="下移"
                      className="w-5 h-5 flex items-center justify-center rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-blue-500 disabled:opacity-20 cursor-pointer"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeExperience(ei)}
                      className="w-5 h-5 flex items-center justify-center rounded bg-red-500/5 hover:bg-red-500 text-[var(--text-muted)] hover:text-white border border-transparent hover:border-red-500/20 transition-all cursor-pointer"
                      title="移除"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <TextField label="公司 / 組織名稱" value={exp.company} onChange={(v) => updateExperience(ei, "company", v)} />
                  <div className="grid grid-cols-2 gap-2">
                    <TextField label="擔任職位" value={exp.role} onChange={(v) => updateExperience(ei, "role", v)} />
                    <TextField label="工作地點" value={exp.location} onChange={(v) => updateExperience(ei, "location", v)} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <TextField label="開始日期" value={exp.startDate} onChange={(v) => updateExperience(ei, "startDate", v)} />
                    <TextField label="結束日期" value={exp.endDate} onChange={(v) => updateExperience(ei, "endDate", v)} />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold text-[var(--text-secondary)]">工作成就與重點</span>
                      <button
                        type="button"
                        onClick={() => addHighlight(ei)}
                        className="text-[9px] text-blue-500 hover:text-blue-600 font-bold flex items-center gap-0.5 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> 新增成就
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {exp.highlights.map((hl, hi) => (
                        <div key={hi} className="flex gap-1.5">
                          <input
                            type="text"
                            value={hl}
                            onChange={(e) => updateHighlight(ei, hi, e.target.value)}
                            className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-blue-500 shadow-sm transition-all"
                            placeholder="輸入成就或工作要點..."
                          />
                          <button
                            type="button"
                            onClick={() => removeHighlight(ei, hi)}
                            className="w-7 h-7 flex items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-red-500 hover:border-red-500/30 cursor-pointer shrink-0 transition-all bg-[var(--bg-surface)]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addExperience}
              className="w-full rounded-xl border border-dashed border-blue-500/30 hover:border-blue-500 hover:bg-blue-500/5 py-2.5 text-xs text-blue-500 hover:text-blue-600 cursor-pointer transition-all font-bold flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" />
              新增經歷項目
            </button>
          </div>
        </Accordion>

        {/* Projects Section */}
        <Accordion
          title={`個人 / 開源專案 (${data.projects.length})`}
          icon={FolderGit2}
          isOpen={openSections.projects}
          onToggle={() => toggleSection("projects")}
        >
          <div className="space-y-3 pt-2">
            {data.projects.map((proj, pi) => (
              <div key={pi} className="rounded-xl border border-[var(--border-subtle)] p-3 space-y-3 bg-[var(--bg-elevated)]/50 shadow-sm relative group">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2 select-none">
                  <span className="text-[10px] font-extrabold text-blue-500">專案項目 #{pi + 1}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={pi === 0}
                      onClick={() => moveProject(pi, "up")}
                      title="上移"
                      className="w-5 h-5 flex items-center justify-center rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-blue-500 disabled:opacity-20 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={pi === data.projects.length - 1}
                      onClick={() => moveProject(pi, "down")}
                      title="下移"
                      className="w-5 h-5 flex items-center justify-center rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-blue-500 disabled:opacity-20 cursor-pointer"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeProject(pi)}
                      className="w-5 h-5 flex items-center justify-center rounded bg-red-500/5 hover:bg-red-500 text-[var(--text-muted)] hover:text-white border border-transparent hover:border-red-500/20 transition-all cursor-pointer"
                      title="移除"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <TextField label="專案名稱" value={proj.name} onChange={(v) => updateProject(pi, "name", v)} />
                  <TextField label="使用技術 (Tech Stack)" value={proj.techStack} onChange={(v) => updateProject(pi, "techStack", v)} placeholder="例如: React, Tailwind, TypeScript" />
                  <TextAreaField label="專案描述與成果" value={proj.description} onChange={(v) => updateProject(pi, "description", v)} rows={3} />
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addProject}
              className="w-full rounded-xl border border-dashed border-blue-500/30 hover:border-blue-500 hover:bg-blue-500/5 py-2.5 text-xs text-blue-500 hover:text-blue-600 cursor-pointer transition-all font-bold flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" />
              新增專案項目
            </button>
          </div>
        </Accordion>

        {/* Skills Section */}
        <Accordion
          title={`專業技能組 (${data.skillGroups.length})`}
          icon={Wrench}
          isOpen={openSections.skills}
          onToggle={() => toggleSection("skills")}
        >
          <div className="space-y-3 pt-2">
            {data.skillGroups.map((grp, gi) => (
              <div key={gi} className="rounded-xl border border-[var(--border-subtle)] p-3 space-y-3 bg-[var(--bg-elevated)]/50 shadow-sm relative group">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2 select-none">
                  <span className="text-[10px] font-extrabold text-blue-500">技能分類 #{gi + 1}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={gi === 0}
                      onClick={() => moveSkillGroup(gi, "up")}
                      title="上移"
                      className="w-5 h-5 flex items-center justify-center rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-blue-500 disabled:opacity-20 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={gi === data.skillGroups.length - 1}
                      onClick={() => moveSkillGroup(gi, "down")}
                      title="下移"
                      className="w-5 h-5 flex items-center justify-center rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-blue-500 disabled:opacity-20 cursor-pointer"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSkillGroup(gi)}
                      className="w-5 h-5 flex items-center justify-center rounded bg-red-500/5 hover:bg-red-500 text-[var(--text-muted)] hover:text-white border border-transparent hover:border-red-500/20 transition-all cursor-pointer"
                      title="移除"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <TextField label="技能分類名稱" value={grp.category} onChange={(v) => updateSkillGroup(gi, "category", v)} placeholder="例如: 前端開發, 語言能力" />
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold text-[var(--text-secondary)]">技能細項</span>
                      <button
                        type="button"
                        onClick={() => addSkill(gi)}
                        className="text-[9px] text-blue-500 hover:text-blue-600 font-bold flex items-center gap-0.5 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> 新增技能
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {grp.skills.map((sk, si) => (
                        <div key={si} className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-2.5 pr-1.5 py-1 hover:border-blue-500/40 transition-colors shadow-sm">
                          <input
                            type="text"
                            value={sk}
                            onChange={(e) => updateSkill(grp.skills.indexOf(sk) !== -1 ? gi : gi, si, e.target.value)}
                            className="w-16 bg-transparent text-xs text-[var(--text-primary)] focus:outline-none font-medium"
                          />
                          <button
                            type="button"
                            onClick={() => removeSkill(gi, si)}
                            className="w-4 h-4 flex items-center justify-center rounded text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/5 cursor-pointer transition-colors"
                          >
                            <XIcon />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addSkillGroup}
              className="w-full rounded-xl border border-dashed border-blue-500/30 hover:border-blue-500 hover:bg-blue-500/5 py-2.5 text-xs text-blue-500 hover:text-blue-600 cursor-pointer transition-all font-bold flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" />
              新增技能分類
            </button>
          </div>
        </Accordion>
      </div>

      {/* Save Button Footer Section */}
      <div className="border-t border-[var(--border-subtle)] px-4 py-4 shrink-0 bg-[var(--bg-elevated)]/25">
        <button
          type="button"
          onClick={saveToFile}
          className="w-full rounded-xl bg-blue-500 hover:bg-blue-600 text-white py-2.5 text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-[0.98] flex items-center justify-center gap-1.5"
        >
          <Save className="w-4 h-4" />
          寫入檔案保存
        </button>
      </div>
    </div>
  );
}

/* ─── Sub-components ─── */

function Accordion({
  title,
  icon: Icon,
  isOpen,
  onToggle,
  children,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/20 overflow-hidden shadow-sm">
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/50 transition-all cursor-pointer select-none"
      >
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-blue-500" />
          <span>{title}</span>
        </div>
        {isOpen ? (
          <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" />
        ) : (
          <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
        )}
      </button>
      {isOpen && <div className="px-4 pb-4 border-t border-[var(--border-subtle)]/50 bg-[var(--bg-surface)]/20">{children}</div>}
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-[10px] font-bold text-[var(--text-secondary)] block mb-1">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-blue-500 shadow-sm transition-all"
      />
    </label>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  rows,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows: number;
}) {
  return (
    <label className="block">
      <span className="text-[10px] font-bold text-[var(--text-secondary)] block mb-1">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] resize-none focus:outline-none focus:border-blue-500 shadow-sm transition-all leading-relaxed"
      />
    </label>
  );
}

function XIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
