# open-resume

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**專為 AI Agent 設計的履歷框架。** 用自然語言描述你的履歷 — coding agent 幫你寫 React。open-resume 處理 A4 畫布、溢出檢測、Inspector 視覺編輯、i18n 以及 PDF/Word 匯出，讓 agent 專注於內容本身。

每份履歷渲染在固定的 **A4 (210mm × 297mm)** 畫布上。頁面是任意的 React 元件，不是受限的 DSL。

## 快速開始

```bash
npx @open-resume/cli init my-resume
cd my-resume
pnpm dev
```

或執行展示模式瀏覽 15 種內建版型：

```bash
pnpm install
pnpm dev:demo
```

開啟於 `http://localhost:6010`。

## 特色

### 🤖 Agent-native 創作

與任何 coding agent（Claude Code、Codex、Cursor …）協作。專案內建 5 個 skill：

- **`create-resume`** — 端到端起草履歷。詢問主題、風格偏好、內容要點，自動規劃版面並生成頁面。
- **`resume-authoring`** — A4 畫布的技術參考（210×297mm、字級比例、調色盤、排版規則、ATS 規範）。
- **`template-development`** — 建立或修改內建版型（classic、technical、executive、creative）。
- **`inspector`** — 視覺樣式編輯器、資料面板、留言 widget、PDF/Word 匯出。
- **`demo-app`** — 展示模式架構、glob 自動發現履歷、CRUD、資料夾管理。

### 📄 A4 硬性畫布 + 溢出檢測

`<A4Page>` 元件嚴格鎖定 210mm × 297mm 邊界，使用 `ResizeObserver` 即時偵測內容是否溢出：

- 溢出時邊緣顯示紅色視覺警告
- `onOverflow` 回呼輸出精確的溢位像素值
- 隱藏 `data-agent-overflow` 屬性讓 agent 可程式化讀取

### 🎨 15 種內建版型

所有版型共用統一的 `ResumeData` 介面，切換風格無需重寫內容。

| # | 版型 | 風格 |
|---|------|------|
| 1 | **classic** | 傳統典雅、襯線字、金色點綴 |
| 2 | **technical** | 終端機駭客風格 |
| 3 | **executive** | 高端雙欄、深藍側欄 |
| 4 | **creative** | 現代雙欄、靛藍側欄 |
| 5 | **minimal** | 極簡純淨、大留白 |
| 6 | **modern-blue** | 卡片式、藍色主色 |
| 7 | **academic** | 學術正式、暗紅標題 |
| 8 | **luxury-dark** | 深色奢華、金黑搭配 |
| 9 | **midnight** | 暗黑科技風、琥珀星飾 |
| 10 | **nature** | 自然有機、苔綠漸層 |
| 11 | **newspaper** | 老報紙風格、紅標題雙欄 |
| 12 | **retro** | 打字機復古、做舊紙張 |
| 13 | **brutalist** | 粗獷高對比、厚重邊框 |
| 14 | **vibrant** | 繽紛漸層、紫粉紅 |
| 15 | **warm** | 溫暖親切、蜜桃橘漸層 |

### 🔍 Inspector 視覺編輯器

在展示模式中按下 **`I`** 切換 inspector。點擊任一元素即可編輯：

- **樣式面板** — 字型/大小/粗細、顏色、邊距、內距、邊框、陰影、對齊、顯示、溢出
- **資料面板** — 表單方式編輯所有 `ResumeData` 欄位（基本資料、經歷、專案、技能）
- **留言 widget** — 為元素附加註解，形成 agent 反饋迴圈
- **復原 / 重做** — 完整操作歷史（`Ctrl+Z` / `Ctrl+Shift+Z`）
- **複製 / 貼上樣式** — 快照並套用樣式到其他元素

### 🌐 國際化 (i18n)

內建多語系支援，完整 UI 字串覆蓋：

| 語系 | Import |
|------|--------|
| English | `@open-resume/core/locale` → `en` |
| 简体中文 | `@open-resume/core/locale` → `zhCN` |
| 繁體中文 | `@open-resume/core/locale` → `zhTW` |
| 日本語 | `@open-resume/core/locale` → `ja` |

### 💾 雙層持久化

編輯內容會自動儲存：

1. **localStorage** — 即時自動儲存（300ms 去抖）
2. **伺服器 API** — Vite dev middleware 寫入 `data.ts` 與 `style-overrides.json` 到磁碟

樣式覆蓋在伺服器重啟後依然保留。

### 📁 儀表板與資料夾管理

在視覺化網格中瀏覽、組織與管理履歷：

- 資料夾分頁，方便分類
- 右鍵選單：重新命名、複製、移動資料夾、刪除
- 原地編輯名稱
- `import.meta.glob` 自動發現 — 新增目錄即可出現

### 📦 匯出 PDF 與 Word

- **PDF** — 瀏覽器原生 `window.print()` + `@page { size: A4 }` CSS
- **Word** — 複製 A4 DOM、內聯計算後樣式、下載為 `.doc`

### 🌗 深色 / 淺色主題

完整深色模式，使用 CSS 變數。預設跟隨 `prefers-color-scheme`，切換狀態儲存在 `localStorage`。

### 🧩 子路徑匯出

| 路徑 | 內容 |
|------|------|
| `@open-resume/core` | 主 runtime：`A4Page`、`ResumeTemplate`、型別、design helpers |
| `@open-resume/core/vite` | Vite 外掛：`createViteConfig`、`openResumePlugin`、`apiPlugin` |
| `@open-resume/core/locale` | i18n：`Locale` 型別、`en`、`zhCN`、`zhTW`、`ja` 語系 |

### 🏗 Design System

內建設計系統型別與 CSS 變數產生工具：

```ts
import { defaultDesign, designToCssVars, cssVarsToString } from "@open-resume/core";
```

## 專案結構

```
open-resume/
├── packages/
│   ├── core/                      # @open-resume/core — runtime, Vite 外掛, i18n
│   │   ├── src/
│   │   │   ├── components/        # A4Page, ResumeTemplate
│   │   │   ├── vite/              # Vite 外掛 + API routes
│   │   │   ├── locale/            # i18n (en/zhCN/zhTW/ja)
│   │   │   └── lib/               # Design System 工具
│   │   └── skills/                # 5 個內建 agent skills
│   └── cli/                       # @open-resume/cli — npx open-resume init
├── apps/
│   └── demo-viewer/               # Vite + React 18 + Tailwind v4
│       ├── src/
│       │   ├── App.tsx            # 儀表板 + 履歷檢視 (react-router-dom v6)
│       │   ├── components/ui/     # Button, Input, Dialog (lucide-react 圖示)
│       │   ├── inspector/         # 視覺編輯器（8 個檔案）
│       │   └── export.ts          # 匯出模組 (Word, PDF)
│       └── resumes/               # 15 個範例履歷（自動發現）
├── AGENTS.md                      # 開發指引 + 鐵律
├── CLAUDE.md                      # → AGENTS.md
├── vitest.config.ts               # jsdom + ResizeObserver polyfill
├── skills-lock.json               # Skill 版本 hash
└── biome.json                     # Biome linting/formatting
```

## API 端點（開發伺服器）

Vite 外掛（包含在 `@open-resume/core/vite`）註冊以下 middleware 端點：

| 方法 | 端點 | 用途 |
|------|------|------|
| `POST` | `/__save-resume` | 儲存 ResumeData 到 `data.ts` |
| `POST` | `/__save-styles` | 儲存 inspector 覆蓋到 `style-overrides.json` |
| `GET` | `/__load-resume?resumeId=` | 讀取 `data.ts` 回傳 JSON |
| `GET` | `/__load-styles?resumeId=` | 讀取 `style-overrides.json` |
| `POST` | `/__duplicate-resume` | 複製整個履歷目錄 |
| `GET` | `/__comments?resumeId=` | 列出留言 |
| `POST` | `/__comments` | 新增留言 |
| `DELETE` | `/__comments?id=&resumeId=` | 刪除留言 |
| `GET` | `/__folders` | 列出資料夾清單 |
| `POST` | `/__folders` | 建立資料夾 |
| `PATCH` | `/__folders?id=` | 重新命名資料夾 |
| `DELETE` | `/__folders?id=` | 刪除資料夾 |
| `PUT` | `/__folders/assign` | 指派履歷到資料夾 |

## 新增一份履歷

在 `apps/demo-viewer/resumes/` 下建立新目錄：

```
resumes/<my-resume>/
├── data.ts       # export const defaultData: ResumeData = { ... }
└── index.tsx     # export default component + export { defaultData }
```

無需註冊 — `import.meta.glob` 會自動載入。

## 指令

| 指令 | 說明 |
|------|------|
| `pnpm dev:demo` | 啟動展示模式在 `:6010` |
| `pnpm build` | 建置所有套件 |
| `pnpm typecheck` | 型別檢查所有套件 |
| `pnpm test` | 執行 vitest（5 項測試） |
| `pnpm lint` | Biome 程式碼檢查 |
| `pnpm format` | Biome 格式化 |
| `pnpm core <cmd>` | 在 `@open-resume/core` 中執行指令 |
| `pnpm cli <cmd>` | 在 `@open-resume/cli` 中執行指令 |
| `pnpm changeset` | 建立新的 changeset |
| `pnpm release` | 建置 + 發布（core + cli） |

## License

MIT
