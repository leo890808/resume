import { useCallback } from "react";
import { useResumeData } from "./data-store";
import type { ResumeData, Profile, Experience, Project, SkillGroup } from "@open-resume/core";

export function DataPanel() {
  const { data, update, dirty, saveToFile } = useResumeData();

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
    <div className="flex-1 overflow-y-auto">
      <div className="flex items-center gap-1.5 px-4 pt-2 pb-1">
        <span className={`flex h-1.5 w-1.5 rounded-full transition-all duration-300 ${dirty ? "bg-amber-500 animate-pulse" : "bg-green-500"}`} />
        <span className={`text-[10px] font-medium transition-all duration-300 ${dirty ? "text-amber-500" : "text-green-500"}`}>
          {dirty ? "未儲存..." : "已自動儲存"}
        </span>
      </div>

      {/* Document name */}
      <div className="px-4 pt-3">
        <TextField label="履歷名稱" value={data.name ?? ""} onChange={patchName} />
      </div>
      <Divider />

      {/* Profile */}
      <Section title="基本資料">
        <TextField label="姓名" value={data.profile.name} onChange={(v) => patchProfile("name", v)} />
        <TextField label="職稱" value={data.profile.title} onChange={(v) => patchProfile("title", v)} />
        <TextField label="Email" value={data.profile.email} onChange={(v) => patchProfile("email", v)} />
        <TextField label="電話" value={data.profile.phone} onChange={(v) => patchProfile("phone", v)} />
        <TextField label="LinkedIn" value={data.profile.linkedin} onChange={(v) => patchProfile("linkedin", v)} />
        <TextField label="GitHub" value={data.profile.github} onChange={(v) => patchProfile("github", v)} />
        <TextAreaField label="簡介" value={data.profile.summary} onChange={(v) => patchProfile("summary", v)} rows={3} />
      </Section>

      <Divider />

      {/* Experience */}
      <Section title="工作經歷">
        {data.experiences.map((exp, ei) => (
          <div key={ei} className="rounded-lg border border-[var(--border-subtle)] p-3 space-y-2 bg-[var(--bg-elevated)]/50">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-[var(--text-secondary)]">#{ei + 1}</span>
              <button type="button" onClick={() => removeExperience(ei)} className="text-[var(--text-muted)] hover:text-red-500 cursor-pointer text-[11px] font-medium">移除</button>
            </div>
            <TextField label="公司" value={exp.company} onChange={(v) => updateExperience(ei, "company", v)} />
            <TextField label="職位" value={exp.role} onChange={(v) => updateExperience(ei, "role", v)} />
            <TextField label="地點" value={exp.location} onChange={(v) => updateExperience(ei, "location", v)} />
            <div className="flex gap-2">
              <div className="flex-1">
                <TextField label="開始日期" value={exp.startDate} onChange={(v) => updateExperience(ei, "startDate", v)} />
              </div>
              <div className="flex-1">
                <TextField label="結束日期" value={exp.endDate} onChange={(v) => updateExperience(ei, "endDate", v)} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-medium text-[var(--text-muted)]">重點成就</span>
                <button type="button" onClick={() => addHighlight(ei)} className="text-[10px] text-blue-500 hover:text-blue-400 cursor-pointer font-medium">+ 新增</button>
              </div>
              {exp.highlights.map((hl, hi) => (
                <div key={hi} className="flex gap-1.5 mb-1.5">
                  <input
                    type="text"
                    value={hl}
                    onChange={(e) => updateHighlight(ei, hi, e.target.value)}
                    className="flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1.5 text-[10px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                    placeholder="輸入成就描述"
                  />
                  <button type="button" onClick={() => removeHighlight(ei, hi)} className="text-[var(--text-muted)] hover:text-red-500 cursor-pointer shrink-0 self-center">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
        <button type="button" onClick={addExperience} className="w-full rounded-lg border border-dashed border-[var(--border-subtle)] py-2 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--text-muted)] cursor-pointer transition-all font-medium">
          + 新增工作經歷
        </button>
      </Section>

      <Divider />

      {/* Projects */}
      <Section title="專案">
        {data.projects.map((proj, pi) => (
          <div key={pi} className="rounded-lg border border-[var(--border-subtle)] p-3 space-y-2 bg-[var(--bg-elevated)]/50">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-[var(--text-secondary)]">#{pi + 1}</span>
              <button type="button" onClick={() => removeProject(pi)} className="text-[var(--text-muted)] hover:text-red-500 cursor-pointer text-[11px] font-medium">移除</button>
            </div>
            <TextField label="名稱" value={proj.name} onChange={(v) => updateProject(pi, "name", v)} />
            <TextField label="技術棧" value={proj.techStack} onChange={(v) => updateProject(pi, "techStack", v)} />
            <TextAreaField label="描述" value={proj.description} onChange={(v) => updateProject(pi, "description", v)} rows={2} />
          </div>
        ))}
        <button type="button" onClick={addProject} className="w-full rounded-lg border border-dashed border-[var(--border-subtle)] py-2 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--text-muted)] cursor-pointer transition-all font-medium">
          + 新增專案
        </button>
      </Section>

      <Divider />

      {/* Skills */}
      <Section title="專業技能">
        {data.skillGroups.map((grp, gi) => (
          <div key={gi} className="rounded-lg border border-[var(--border-subtle)] p-3 space-y-2 bg-[var(--bg-elevated)]/50">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-[var(--text-secondary)]">#{gi + 1}</span>
              <button type="button" onClick={() => removeSkillGroup(gi)} className="text-[var(--text-muted)] hover:text-red-500 cursor-pointer text-[11px] font-medium">移除</button>
            </div>
            <TextField label="分類" value={grp.category} onChange={(v) => updateSkillGroup(gi, "category", v)} />
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-medium text-[var(--text-muted)]">技能</span>
                <button type="button" onClick={() => addSkill(gi)} className="text-[10px] text-blue-500 hover:text-blue-400 cursor-pointer font-medium">+ 新增</button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {grp.skills.map((sk, si) => (
                  <div key={si} className="flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1">
                    <input
                      type="text"
                      value={sk}
                      onChange={(e) => updateSkill(gi, si, e.target.value)}
                      className="w-16 bg-transparent text-[10px] text-[var(--text-primary)] focus:outline-none"
                    />
                    <button type="button" onClick={() => removeSkill(gi, si)} className="text-[var(--text-muted)] hover:text-red-500 cursor-pointer">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
        <button type="button" onClick={addSkillGroup} className="w-full rounded-lg border border-dashed border-[var(--border-subtle)] py-2 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--text-muted)] cursor-pointer transition-all font-medium">
          + 新增技能分類
        </button>
      </Section>

      <div className="border-t border-[var(--border-subtle)] px-4 py-4">
        <button
          type="button"
          onClick={saveToFile}
          className="w-full rounded-lg bg-[var(--accent)] text-[var(--bg-page)] py-2.5 text-xs font-bold hover:opacity-90 transition-all cursor-pointer active:scale-[0.98]"
        >
          儲存到檔案
        </button>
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

function Divider() {
  return <div className="border-t border-[var(--border-subtle)]" />;
}

function TextField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-[10px] font-medium text-[var(--text-muted)] block mb-1">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] transition-colors"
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
      <span className="text-[10px] font-medium text-[var(--text-muted)] block mb-1">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] resize-none focus:outline-none focus:border-[var(--accent)] transition-colors"
      />
    </label>
  );
}
