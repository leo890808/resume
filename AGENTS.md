# open-resume — 框架倉庫指南

你目前正在開發 **open-resume 框架** — 這是發布至 npm 的執行期（runtime）、CLI 與工具鏈。

（履歷編寫指南位於 `apps/demo-viewer/.claude/skills/` 下的 `create-resume` / `resume-authoring`。僅在修改 `apps/demo-viewer/resumes/` 內的文件時使用這些指南。）

## 配置結構

pnpm + Turbo 多套件倉庫（monorepo）。

| 路徑 | 套件名稱 | 角色 |
| --- | --- | --- |
| `packages/core` | `@open-resume/core` | 執行期（A4 畫布、溢出檢測）、Vite 外掛、i18n、`createViteConfig` CLI。 |
| `packages/cli` | `@open-resume/cli` | `npx open-resume init` 專案產生器 + 專案範本。 |
| `apps/demo-viewer` | 私有 (private) | 透過 `workspace:*` 本地引用 `@open-resume/core` 的消費端。概念驗證目標 — 在此處執行 `pnpm dev:demo` 以測試框架。 |

共享設定：`biome.json`、`turbo.json`、`pnpm-workspace.yaml`，以及每個套件獨立的 `tsconfig`。

> ⚠️ **履歷建立後的檢查豁免規則：**
> 建立好履歷後，**完全不需要**主動執行 `pnpm check`、`pnpm check:fix` 與 `pnpm test`。
> **唯一的例外：** 只有在確認服務「沒有啟動」時才需要執行。
> 🔍 **確認方式：** 請執行 `curl 127.0.0.1:6010`，若連線失敗、確認服務未啟動，才必須補跑上述的檢查與測試。

限定單一套件操作：`pnpm core <腳本>` / `pnpm cli <腳本>`。

## 鐵律

* **無必要不執行代碼檢查與測試：** 建立好履歷後，依據豁免規則，預設跳過 Biome 檢查與 Vitest 測試。只有在透過 `curl 127.0.0.1:6010` 證實服務未啟動的情況下，才允許並必須執行 `pnpm check`、`pnpm check:fix` 與 `pnpm test`。
* **變更變更集（Changeset）：** 若 `packages/core` 或 `packages/cli` 有所變動，必須新增變更集。執行 `pnpm changeset`，選擇正確的套件並遞增版本（修復/優化使用 `patch`，新增公開 API 使用 `minor`，重大變更使用 `major`）。應用程式（`demo-viewer`）與根目錄工具則**不需要**變更集。
* **變更集描述：簡短且直接。** 僅限單行、使用現在式，並從使用者的視角說明變更內容。請符合倉庫中既有的 `.changeset/*.md` 語氣。不寫段落、不寫原由，不使用「此 PR…」等字眼。
* 正確示例：`Add A4 overflow detection with ResizeObserver and agent-visible data attributes.`
* 錯誤示例：`This change introduces a new A4 page component because the previous implementation didn't properly handle overflow scenarios which caused issues when…`

* 請勿手動遞增版本或編輯 `CHANGELOG.md` — 該檔案由 `changeset version` 全權管理。
* 請勿隨意新增依賴。`core` 執行期會交付給最終使用者，任何依賴都會增加安裝體積。
* **預設不寫註解。** 僅在「為什麼這樣做」不夠直觀時才加上註解 — 例如隱含的限制、微妙的不變性（invariant）、特定錯誤的因應對策，或是會讓讀者感到困惑的行為。不要解釋代碼「做什麼」（命名良好的識別碼已足夠說明），不要引用任務/PR/呼叫端（例如「為 X 新增」、「被 Y 使用」），不要編寫區塊分隔橫幅（例如 `// ── Section ──`）或模組標頭描述，也不要殘留被註解掉的代碼。如果移除某個註解不會讓未來的讀者感到困惑，就不要編寫它。
* **Skills 目錄：** 所有技能一律存放在 `packages/core/skills/`，並在 `skills-lock.json` 中註冊 hash。`CLAUDE.md` 負責揭露技能列表。請勿在 `.agents/` 建立技能。

## 發布（參考）

`pnpm release` 會建置 `core` + `cli` 並執行 `changeset publish`。此操作由維護者觸發，而非自動化代理。

## 本次對話摘要

### 目標
- 對照 open-slide 找出 open-resume 的缺口，分三階段補足改進。

### 已完成

**Phase 1 — 框架核心基礎建設**
- **1.1 CLI 套件**: 建立 `packages/cli/` — `bin` `open-resume`、`init` 子命令、模板目錄（含 resume workspace scaffold）
- **1.2 Vite 外掛系統**: `packages/core/src/vite/` — `openResumePlugin`（虛擬模組）、`apiPlugin`（REST 路由）、`createViteConfig`
- **1.3 i18n**: `packages/core/src/locale/` — `types.ts`、en/zhCN/zhTW/ja 四個語系、`format`/`plural` 輔助函式
- **1.4 react-router-dom 路由**: demo-viewer 從自製 `window.history.pushState` 遷移至 react-router-dom v6（`<BrowserRouter>`、`<Routes>`、`<Route>`）
- **1.5 子路徑匯出**: 在 `package.json` + `tsdown.config.ts` 中新增 `@open-resume/core/vite` 與 `@open-resume/core/locale`

**Phase 2 — 產品化功能**
- **2.6 設計系統**: `packages/core/src/lib/design.ts` — `DesignSystem` 型別、`designToCssVars`、`cssVarsToString`、`defaultDesign`；從 `@open-resume/core` 匯出
- **2.7 UI 元件庫**: 新增 `lucide-react` 依賴；建立 `apps/demo-viewer/src/components/ui/` — `Button`、`Input`、`Dialog`
- **2.10 Comments & Folders API**: 新增 Vite API 路由 `routes/comments.ts` 與 `routes/folders.ts`（GET/POST/PATCH/DELETE/PUT）
- **2.11 匯出模組**: 建立 `apps/demo-viewer/src/export.ts` — `inlineAllStyles`、`exportWordDoc`、`exportPdf`；將匯出邏輯從 App.tsx 分離

**Phase 3 — 開發體驗與品質**
- **3.13 AGENTS.md**: 建立根目錄 `AGENTS.md`（中文開發指南、changeset 規則、鐵律）；簡化 `CLAUDE.md` 為引用 `AGENTS.md`
- **3.15 Skills 重組**: 將 3 個 skill 從 `.agents/skills/` 移至 `packages/core/skills/`；註冊到 `skills-lock.json`；加入 core 套件 `files`
- **3.16 測試基礎建設**: 新增 `@testing-library/react`、`jsdom`；建立 `vitest.setup.ts`（含 ResizeObserver polyfill）；5 項測試通過（A4Page ×2、design helpers ×3）
- **3.17 相依性管理**: 將 `lucide-react`、`@testing-library/react`、`jsdom` 加入 workspace；更新 core `README.md`（含子路徑匯出表格）
- **3.18 更新文件**: 更新根目錄 README.md 與 README.zh-TW.md，完整反映所有功能與架構變動

### 已取消（延後）
- **2.8 檔案資產管理**: 需要完整 UI 頁面＋上傳基礎建設，範圍過大
- **2.9 Babel AST 編輯**: 需要 `@babel/parser` 依賴與深度編輯器整合，暫時擱置
- **3.12 文件網站**: 需要新的 `apps/web`（Next.js + Fumadocs），延至專用 sprint

### 關鍵檔案
- `AGENTS.md` — 開發指引、changeset 規則、鐵律（中文）
- `README.md` / `README.zh-TW.md` — 完整專案說明（英文／繁體中文）
- `packages/cli/` — CLI 套件（init scaffold、模板）
- `packages/core/src/vite/` — Vite 外掛（虛擬模組、API 路由）
- `packages/core/src/locale/` — i18n（4 語系）
- `packages/core/src/lib/design.ts` — 設計系統型別＋CSS vars 工具
- `packages/core/skills/` — 5 個內建 skills
- `apps/demo-viewer/src/components/ui/` — 共用 UI 元件
- `apps/demo-viewer/src/export.ts` — 匯出模組
- `vitest.config.ts` + `vitest.setup.ts` — 測試設定
