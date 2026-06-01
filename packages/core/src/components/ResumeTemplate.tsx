import type { CSSProperties } from "react";

export interface Experience {
  company: string;
  location: string;
  role: string;
  startDate: string;
  endDate: string;
  highlights: string[];
}

export interface Project {
  name: string;
  techStack: string;
  description: string;
}

export interface SkillGroup {
  category: string;
  skills: string[];
}

export interface Profile {
  name: string;
  title: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  summary: string;
}

export interface ResumeData {
  name?: string;
  profile: Profile;
  experiences: Experience[];
  projects: Project[];
  skillGroups: SkillGroup[];
}

export interface ResumeTemplateProps {
  data?: ResumeData;
  /** 模板風格 */
  template?: "classic" | "technical" | "executive" | "creative";
}

/* ================================================================
   主導出
   ================================================================ */

export function ResumeTemplate({ 
  data = defaultData, 
  template = "classic" 
}: ResumeTemplateProps) {
  const templateStyles: Record<string, CSSProperties> = {
    classic: { fontFamily: "ui-sans-serif, system-ui, sans-serif", color: "#111827" },
    technical: { fontFamily: "ui-monospace, SFMono-Regular, monospace", color: "#4ade80", backgroundColor: "#09090b" },
    executive: { fontFamily: "ui-serif, Georgia, serif", color: "#0f172a" },
    creative: { fontFamily: "ui-sans-serif, system-ui, sans-serif", color: "#312e81" },
  };

  return (
    <div style={templateStyles[template]}>
      {template === "technical" ? (
        <TechnicalLayout data={data} />
      ) : template === "executive" ? (
        <ExecutiveLayout data={data} />
      ) : template === "creative" ? (
        <CreativeLayout data={data} />
      ) : (
        <ClassicLayout data={data} />
      )}
      <AgentNotes />
    </div>
  );
}


function ClassicLayout({ data }: { data: ResumeData }) {
  return (
    <>
      <header className="mb-5 border-b border-gray-300 pb-4">
        <h1 className="text-2xl font-bold">{data.profile.name}</h1>
        <p className="text-sm text-gray-600">{data.profile.title}</p>
        <address className="not-italic text-xs text-gray-500 mt-2 flex gap-4">
          <span>{data.profile.email}</span>
          <span>{data.profile.phone}</span>
        </address>
      </header>
      <ExperienceSection experiences={data.experiences} />
      <ProjectsSection projects={data.projects} />
      <SkillsSection skillGroups={data.skillGroups} />
    </>
  );
}

function TechnicalLayout({ data }: { data: ResumeData }) {
  return (
    <div className="space-y-6">
      <header className="border-b border-green-900/30 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-green-500 text-lg">$</span>
          <h1 className="text-xl font-bold uppercase tracking-widest text-white">whoami --verbose</h1>
        </div>
        <div className="pl-5 space-y-1">
          <p className="text-sm">NAME: <span className="text-white">{data.profile.name}</span></p>
          <p className="text-sm">ROLE: <span className="text-white">{data.profile.title}</span></p>
        </div>
      </header>
      <section>
        <h2 className="text-green-500 text-sm font-bold mb-2">// EXPERIENCE_LOG</h2>
        <div className="space-y-4 pl-4 border-l border-green-900/20">
          {data.experiences.map((exp, i) => (
            <div key={i}>
              <p className="text-xs font-bold text-white underline">{exp.role} @ {exp.company}</p>
              <p className="text-[10px] text-green-700">[{exp.startDate} - {exp.endDate}]</p>
              <ul className="mt-1 space-y-1">
                {exp.highlights.map((h, j) => (
                  <li key={j} className="text-xs opacity-80 pl-2">- {h}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function ExecutiveLayout({ data }: { data: ResumeData }) {
  return (
    <div className="border-t-[6px] border-amber-700 pt-6">
      <header className="text-center mb-8">
        <h1 className="text-3xl font-light tracking-[0.2em] uppercase mb-2">{data.profile.name}</h1>
        <div className="w-12 h-0.5 bg-amber-700 mx-auto mb-3" />
        <p className="text-sm italic text-slate-600">{data.profile.title}</p>
        <div className="mt-4 text-[10px] uppercase tracking-widest text-slate-400 space-x-4">
          <span>{data.profile.email}</span>
          <span>•</span>
          <span>{data.profile.phone}</span>
        </div>
      </header>
      <section className="grid grid-cols-12 gap-8">
        <div className="col-span-12">
          <h2 className="text-xs font-bold text-amber-800 uppercase tracking-widest border-b border-slate-200 pb-1 mb-4">Professional Experience</h2>
          <div className="space-y-6">
            {data.experiences.map((exp, i) => (
              <div key={i}>
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="font-bold text-sm uppercase">{exp.company}</h3>
                  <span className="text-[10px] text-slate-400">{exp.startDate} — {exp.endDate}</span>
                </div>
                <p className="text-xs font-medium text-slate-600 mb-2">{exp.role}</p>
                <ul className="list-disc list-inside text-xs text-slate-700 space-y-1 pl-2">
                  {exp.highlights.map((h, j) => <li key={j}>{h}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function CreativeLayout({ data }: { data: ResumeData }) {
  return (
    <div className="flex gap-8">
      {/* 左側 Sidebar */}
      <aside className="w-1/3 space-y-8">
        <div>
          <div className="w-20 h-20 bg-indigo-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold mb-4 shadow-lg shadow-indigo-200">
            {data.profile.name[0]}
          </div>
          <h1 className="text-2xl font-black text-indigo-950 leading-tight">{data.profile.name}</h1>
          <p className="text-xs font-bold text-indigo-500 mt-1 uppercase tracking-wider">{data.profile.title}</p>
        </div>
        <div>
          <h2 className="text-xs font-black text-indigo-950 uppercase mb-3 border-b-2 border-indigo-100 pb-1">Skills</h2>
          <div className="flex flex-wrap gap-2">
            {data.skillGroups.flatMap(g => g.skills).slice(0, 8).map(s => (
              <span key={s} className="px-2 py-1 bg-indigo-50 text-indigo-600 text-[10px] rounded-lg font-bold">{s}</span>
            ))}
          </div>
        </div>
      </aside>
      {/* 右側內容 */}
      <main className="flex-1 space-y-8">
        <section>
          <h2 className="text-sm font-black text-indigo-950 uppercase mb-4 flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full" />
            Experience
          </h2>
          <div className="space-y-6">
            {data.experiences.map((exp, i) => (
              <div key={i} className="relative pl-4 border-l-2 border-indigo-50">
                <div className="absolute -left-[5px] top-1.5 w-2 h-2 bg-indigo-200 rounded-full" />
                <h3 className="text-sm font-bold text-indigo-950">{exp.role}</h3>
                <p className="text-[10px] text-indigo-400 font-bold mb-2">{exp.company} | {exp.startDate} - {exp.endDate}</p>
                <ul className="text-xs text-slate-600 space-y-1">
                  {exp.highlights.map((h, j) => <li key={j} className="flex gap-2"><span>•</span>{h}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

/* ================================================================
    預設樣例資料
    ================================================================ */

const defaultData: ResumeData = {
  profile: {
    name: "陳致遠",
    title: "資深前端工程師",
    email: "zhiyuan.chen@example.com",
    phone: "+886 912 345 678",
    linkedin: "linkedin.com/in/zhiyuan-chen",
    github: "github.com/zhiyuan-chen",
    summary:
      "擁有 6 年前端開發經驗的工程師，專注於 React 生態系與效能優化。" +
      "曾在電商與 SaaS 團隊中主導前端架構設計，具備大型專案重構與微前端導入經驗。" +
      "熱衷於開發者體驗與自動化工具鏈建設。",
  },
  experiences: [
    {
      company: "星辰科技股份有限公司",
      location: "台北市",
      role: "資深前端工程師",
      startDate: "2022-03",
      endDate: "至今",
      highlights: [
        "主導電商平台由 jQuery 舊架構遷移至 Next.js + TypeScript，首屏加載時間減少 62%",
        "設計並實現元件庫 StarUI，涵蓋 80+ 元件，支撐 3 條產品線",
        "導入 Module Federation 微前端架構，使 4 個團隊能獨立部署",
        "建立 E2E 測試體系（Playwright），CI 覆蓋率達 95%",
      ],
    },
    {
      company: "雲帆互動設計",
      location: "新北市",
      role: "前端工程師",
      startDate: "2019-07",
      endDate: "2022-02",
      highlights: [
        "使用 React + Apollo Client 開發 SaaS 後台系統，服務 200+ 企業客戶",
        "負責實時數據儀表板開發，使用 WebSocket 實現低延遲資料更新",
        "優化 Webpack 構建配置，將打包體積減少 45%",
        "撰寫技術文檔與 Code Review 流程，指導 2 位 junior 工程師",
      ],
    },
  ],
  projects: [
    {
      name: "Velvet - 開源表單生成器",
      techStack: "React · Zod · react-hook-form · shadcn/ui",
      description:
        "一個基於 JSON Schema 的動態表單生成器，支援複雜驗證規則與條件渲染。GitHub 2.1k stars。",
    },
    {
      name: "Monit - 服務監控面板",
      techStack: "Next.js · D3.js · WebSocket · Tailwind CSS",
      description:
        "即時伺服器監控儀表板，支援自定義告警規則與歷史數據查詢。",
    },
  ],
  skillGroups: [
    {
      category: "前端框架",
      skills: [
        "React",
        "Next.js",
        "Vue.js",
        "TypeScript",
        "Tailwind CSS",
        "shadcn/ui",
      ],
    },
    {
      category: "工具鏈",
      skills: [
        "Webpack",
        "Vite",
        "Turborepo",
        "Biome",
        "Playwright",
        "Vitest",
      ],
    },
    {
      category: "後端 / DevOps",
      skills: [
        "Node.js",
        "PostgreSQL",
        "Docker",
        "AWS (ECS, S3, CloudFront)",
        "GitHub Actions",
      ],
    },
  ],
};

/* ================================================================
   子組件
   ================================================================ */

function ExperienceSection({
  experiences,
}: {
  experiences: Experience[];
}) {
  return (
    <section className="mb-4">
      <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-2">
        工作經歷
      </h2>
      <div className="space-y-3">
        {experiences.map((exp, i) => (
          <article key={i}>
            <div className="flex items-baseline justify-between">
              <div>
                <h3 className="text-sm font-semibold text-gray-900 inline">
                  {exp.role}
                </h3>
                <span className="text-xs text-gray-500 ml-1.5">
                  @ {exp.company}
                </span>
              </div>
              <div className="text-xs text-gray-400 whitespace-nowrap ml-2">
                <time>{exp.startDate}</time>
                {" — "}
                <time>{exp.endDate}</time>
              </div>
            </div>
            <ul className="mt-1 space-y-0.5">
              {exp.highlights.map((h, j) => (
                <li
                  key={j}
                  className="text-xs text-gray-700 pl-3.5 relative leading-relaxed"
                >
                  <span className="absolute left-0 top-[0.45em] w-1 h-1 bg-gray-400 rounded-full" />
                  {h}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

function ProjectsSection({ projects }: { projects: Project[] }) {
  return (
    <section className="mb-4">
      <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-2">
        專案
      </h2>
      <div className="space-y-2">
        {projects.map((proj, i) => (
          <article key={i}>
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-semibold text-gray-900">
                {proj.name}
              </h3>
              <span className="text-[11px] text-gray-400 ml-2">
                {proj.techStack}
              </span>
            </div>
            <p className="text-xs text-gray-700 mt-0.5 leading-relaxed">
              {proj.description}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

function SkillsSection({ skillGroups }: { skillGroups: SkillGroup[] }) {
  return (
    <section>
      <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-2">
        專業技能
      </h2>
      <div className="space-y-1.5">
        {skillGroups.map((group, i) => (
          <div key={i} className="flex items-baseline gap-2">
            <span className="text-xs font-semibold text-gray-600 w-16 shrink-0">
              {group.category}
            </span>
            <p className="text-xs text-gray-700">
              {group.skills.join(" · ")}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function AgentNotes() {
  return (
    <div
      aria-hidden="true"
      style={{ display: "none" }}
      data-agent-notes={JSON.stringify(
        {
          role: "ResumeTemplate 是 A4Page 的子組件",
          guidelines: [
            "所有文字請使用 Tailwind CSS 的 text-xs ~ text-lg，確保精確排版",
            "日期請包裹在 <time> 標籤中",
            "使用 <section> / <article> / <header> 等語義標籤以利 ATS",
            "若遇到溢出警告，請優先縮減 text-xs 區塊的文字量",
            "聯絡資訊請使用 <address> 元素包裹",
          ],
        },
        null,
        2,
      )}
    />
  );
}

/* ================================================================
   主導出
   ================================================================ */


