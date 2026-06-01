# open-resume

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**專為 AI Agent 設計的履歷框架。** 用自然語言描述你的履歷 — coding agent 幫你寫 React。open-resume 處理 A4 畫布、溢出檢測、Inspector 視覺編輯以及 PDF/Word 匯出，讓 agent 專注於內容本身。

每份履歷渲染在固定的 **A4 (210mm × 297mm)** 畫布上。頁面是任意的 React 元件，不是受限的 DSL。

```bash
pnpm dev:demo
```

## 為什麼用 open-resume

履歷是視覺化的程式碼。Agent 很擅長寫程式。open-resume 提供了遺失的 runtime，將「幫我寫一份履歷」變成精美、可列印、ATS 友善的成品 — 而你不用離開對話框。

## 特色

### 🤖 Agent-native 創作

與任何 coding agent（Claude Code、Codex、Cursor …）協作。專案內建多個 skill：

- **`create-resume`** — 端到端起草履歷。詢問主題、風格偏好、內容要點，自動規劃版面並生成頁面。
- **`resume-authoring`** — A4 畫布的技術參考（210×297mm、字級比例、調色盤、排版規則、ATS 規範）。
- **`template-development`** — 建立或修改內建版型（classic、technical、executive、creative）。

一行提示到一份完整履歷，零樣板。

### 📄 A4 硬性畫布 + 溢出檢測

`<A4Page>` 元件嚴格鎖定 210mm × 297mm 邊界，使用 `ResizeObserver` 即時偵測內容是否溢出：

- 溢出時邊緣顯示紅色視覺警告
- `onOverflow` 回呼輸出精確的溢位像素值
- 隱藏 `data-agent-overflow` 屬性讓 agent 可程式化讀取

確保履歷永遠剛好一頁 A4 — 不需手動調整。

### 🎨 15 種內建版型

所有版型共用統一的 `ResumeData` 介面，切換風格無需重寫內容。

| # | 版型 | 風格 | 字型 | 色調 |
|---|----------|-------|------|---------|
| 1 | **classic** | 傳統典雅、襯線字、金色點綴 | `Noto Serif SC, Georgia, serif` | 海軍藍 + 金 on 白 |
| 2 | **technical** | 終端機駭客風格 | `JetBrains Mono, Fira Code, monospace` | 綠底黑字（矩陣風） |
| 3 | **executive** | 高端雙欄、深藍側欄 | `Optima, Georgia, serif` | 海軍藍 + 金 on 暖白 |
| 4 | **creative** | 現代雙欄、靛藍側欄 | `Inter, sans-serif` | 深靛藍 on 白 |
| 5 | **minimal** | 極簡純淨、大留白、輕量字重 | `Inter, sans-serif` | 藍色點綴 on 白 |
| 6 | **modern-blue** | 卡片式、藍色主色、標籤徽章 | `Inter, sans-serif` | 藍色 on 淺藍 |
| 7 | **academic** | 學術正式、暗紅標題 | `Noto Serif SC, Georgia, serif` | 暗紅 on 白 |
| 8 | **luxury-dark** | 深色奢華、金黑搭配 | `Cormorant Garamond, Georgia, serif` | 金色 on 近黑 |
| 9 | **midnight** | 暗黑科技風、琥珀星飾 | `Inter, SF Mono, sans-serif` | 琥珀 on 近黑 |
| 10 | **nature** | 自然有機、苔綠漸層 | `Noto Sans SC, sans-serif` | 苔綠 on 奶油白 |
| 11 | **newspaper** | 老報紙風格、紅標題、雙欄 | `PT Serif, Georgia, serif` | 紅 on 新聞紙 |
| 12 | **retro** | 打字機復古、做舊紙張 | `Courier Prime, IBM Plex Mono, monospace` | 赭褐 on 舊紙 |
| 13 | **brutalist** | 粗獷高對比、厚重邊框 | `Helvetica Neue, Impact, sans-serif` | 純黑 on 白 |
| 14 | **vibrant** | 繽紛漸層、紫粉紅 | `Inter, Plus Jakarta Sans, sans-serif` | 紫到粉漸層 on 白 |
| 15 | **warm** | 溫暖親切、蜜桃橘漸層 | `Inter, sans-serif` | 橘 on 暖奶油 |

### 🔍 Inspector 視覺編輯器

在展示模式中按下 **`I`** 切換 inspector。點擊任一元素即可編輯：

- **樣式面板** — 字型/大小/粗細、顏色、邊距、內距、邊框、陰影、對齊、顯示、溢出
- **資料面板** — 表單方式編輯所有 `ResumeData` 欄位（基本資料、經歷、專案、技能）
- **留言 widget** — 為元素附加註解，形成 agent 反饋迴圈
- **復原 / 重做** — 完整操作歷史（`Ctrl+Z` / `Ctrl+Shift+Z`）
- **複製 / 貼上樣式** — 快照並套用樣式到其他元素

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
- **Word** — 複製 A4 DOM、內聯計算後樣式、下載為 `.doc` 含 Word XML namespace

無需伺服器端處理。

### 🌗 深色 / 淺色主題

完整深色模式，使用 CSS 變數。預設跟隨 `prefers-color-scheme`，切換狀態儲存在 `localStorage`。

## 快速開始

```bash
pnpm install
pnpm dev:demo
```

開啟展示模式在 `http://localhost:6010`。瀏覽範例履歷，開啟任一履歷後按下 **`I`** 進入 inspector。

## 專案結構

```
open-resume/
├── packages/
│   └── core/                    # @open-resume/core
│       └── src/components/
│           ├── A4Page.tsx       # A4 硬性畫布 + 溢出檢測
│           ├── ResumeTemplate.tsx # 4 種版型 + 型別 + 樣例資料
│           └── index.ts         # 公開 API
├── apps/
│   └── demo-viewer/             # Vite + React 18 + Tailwind v4
│       ├── src/
│       │   ├── App.tsx          # 儀表板 + 履歷檢視 + 路由
│       │   ├── index.css        # Tailwind + A4 CSS + 主題變數
│       │   ├── theme.tsx        # 深色/淺色主題 context
│       │   └── inspector/       # 視覺編輯器（8 個檔案）
│       │       ├── types.ts     # 共用型別
│       │       ├── provider.tsx  # Context、復原/重做、編輯緩衝
│       │       ├── overlay.tsx  # 點選元素 overlay
│       │       ├── panel.tsx    # 樣式編輯側欄
│       │       ├── data-panel.tsx # ResumeData 表單編輯器
│       │       ├── data-store.tsx # 資料持久化
│       │       ├── persist.ts   # 樣式覆蓋持久化
│       │       └── comment-widget.tsx # 元素註解
│       ├── resumes/             # 16 個範例履歷（自動發現）
│       └── vite.config.ts      # React + Tailwind v4 + persistPlugin
├── .agents/skills/              # Agent skills
│   ├── create-resume/
│   ├── resume-authoring/
│   ├── template-development/
│   ├── inspector/
│   └── demo-app/
└── demo/                        # 舊版展示
```

## API 端點（開發伺服器）

`persistPlugin` 在 `vite.config.ts` 中新增 5 個中介軟體端點：

| 方法 | 端點 | 用途 |
|--------|----------|-------|
| `POST` | `/__save-resume` | 儲存 ResumeData 到 `data.ts` |
| `POST` | `/__save-styles` | 儲存 inspector 覆蓋到 `style-overrides.json` |
| `GET` | `/__load-resume?resumeId=` | 讀取 `data.ts` 回傳 JSON |
| `GET` | `/__load-styles?resumeId=` | 讀取 `style-overrides.json` |
| `POST` | `/__duplicate-resume` | 複製整個履歷目錄 |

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
|---------|-------------|
| `pnpm dev:demo` | 啟動展示模式在 `:6010` |
| `pnpm build` | 建置所有套件 |
| `pnpm check` | 型別檢查所有套件 |
| `pnpm lint` | Biome 程式碼檢查 |
| `pnpm test` | 執行 vitest |

## License

MIT
