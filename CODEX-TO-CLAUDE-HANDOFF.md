# Codex → Claude Code 交接文件

專案：`/Users/water383/vedic-app`  
日期：2026-05-08  
目的：讓 Claude Code 快速知道 Codex 目前已完成的前端進度，以及後端 / PyJHora / AI 分析要如何交接回前端。

---

## 目前狀態總覽

Codex 這邊已經把印度占星網站的前端基底做起來，重點不是工程師報表風，而是偏「印度占星 / 古印度寺廟 / 深靛藍 + 金色 / 星空玄學感」的網站體驗。

目前已完成：

- Next.js 14 + React 18 + TypeScript + Tailwind 專案骨架
- 中文介面，預設繁體
- 繁體 / 簡體切換
- 出生資料表單
- 城市 / 國家輸入後自動帶入經緯度、時區與時區 ID
- 南印度格式星盤 SVG
- 首頁排盤流程
- 18 Section 完整報告前端骨架
- AI 聊天頁基礎版
- 手機版比例檢查，390px 寬度無頁面橫向爆版
- `npm run build` 已通過

本機預覽：

```bash
cd /Users/water383/vedic-app
npm run dev -- --hostname 127.0.0.1 --port 3010
```

網址：

```text
http://127.0.0.1:3010
```

注意：之前 `3000` port 看到的是另一個 JBC 網站，所以目前請用 `3010`。

---

## Codex 已新增 / 修改的主要檔案

### App 頁面

| 檔案 | 狀態 | 說明 |
|---|---|---|
| `src/app/page.tsx` | 已完成基礎版 | 首頁：語言切換、出生表單、星盤、完整報告 |
| `src/app/analysis/page.tsx` | 已調整 | 目前 redirect 到 `/`，避免 Next build 對 re-export page 出錯 |
| `src/app/chat/[id]/page.tsx` | 已完成基礎版 | 讀取 localStorage 報告，提供聊天 UI |
| `src/app/globals.css` | 已大幅設計 | 印度占星玄學風格、星空背景、temple/altar/report/card 樣式 |

### Vedic Components

| 檔案 | 說明 |
|---|---|
| `src/components/vedic/BirthForm.tsx` | 出生資料表單，自動查詢城市地理資訊，進階校正欄位可展開 |
| `src/components/vedic/SouthIndianChart.tsx` | 南印度 3x4 星盤 SVG，可接收翻譯函式 `t` |
| `src/components/vedic/AnalysisPanel.tsx` | 舊的簡易分析 panel，目前不是首頁核心 |

### Report Components

| 檔案 | 說明 |
|---|---|
| `src/components/report/FullReport.tsx` | 18 Section 完整報告渲染器，支援表格、metrics、cards、星盤嵌入 |

### Lib / Data

| 檔案 | 說明 |
|---|---|
| `src/lib/i18n.ts` | 繁中 / 簡中翻譯、locale localStorage |
| `src/lib/vedic/types.ts` | BirthData、ChartData、FullReport 型別 |
| `src/lib/vedic/mockData.ts` | 預設出生資料與 mock chart |
| `src/lib/vedic/api.ts` | `calculateChart()`，目前有 mock fallback，可接後端 API |
| `src/lib/vedic/places.ts` | 城市 geocoding、timezone offset / timeZoneId 自動帶入 |
| `src/lib/vedic/reportStore.ts` | localStorage 儲存報告 |
| `src/lib/vedic/fullReportMock.ts` | WATER 的 18 Section mock report |

---

## 目前前端資料流

首頁流程：

1. 使用者填出生資料
2. `BirthForm` 依城市 / 國家自動補：
   - latitude
   - longitude
   - timezone offset
   - timeZoneId
3. Submit 後呼叫 `calculateChart(birthData)`
4. 如果有 `NEXT_PUBLIC_VEDIC_API_URL`，會嘗試 POST 到後端：

```text
POST {NEXT_PUBLIC_VEDIC_API_URL}/calculate
```

5. 若後端不可用，前端使用 mock chart
6. 首頁顯示：
   - `SouthIndianChart`
   - `FullReport`

目前 `FullReport` 使用 `WATER_FULL_REPORT` 靜態 mock。這是下一步最需要跟 Claude 後端接上的地方。

---

## Claude Code 需要交接給 Codex 的核心內容

### 1. FastAPI 後端 URL 與啟動方式

請提供：

- 後端專案路徑
- 啟動指令
- 本機 URL，例如 `http://127.0.0.1:8000`
- 部署 URL，如果已有
- CORS 是否允許前端 localhost / Vercel

前端會透過：

```env
NEXT_PUBLIC_VEDIC_API_URL=http://127.0.0.1:8000
```

接到後端。

### 2. `/calculate` API 合約

前端目前預期送出 `BirthData`：

```ts
type BirthData = {
  name: string;
  gender: 'male' | 'female' | 'other';
  date: string;       // YYYY-MM-DD
  time: string;       // HH:mm
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: number;   // e.g. 8
  timeZoneId?: string; // e.g. Asia/Taipei
};
```

建議後端回傳至少分兩層：

```ts
type CalculateResponse = {
  chart: VedicChartData;
  report?: FullReportData;
  raw?: unknown;
};
```

如果 Claude 後端已經有不同格式，請把完整 JSON sample 交給 Codex，我再調前端 adapter。

### 3. `VedicChartData` 最低需求

`SouthIndianChart` 目前至少需要：

```ts
type VedicChartData = {
  id: string;
  birthData: BirthData;
  ascendant: string;
  moonSign: string;
  sunSign: string;
  nakshatra: string;
  houses: Array<{
    number: number;
    sign: string;
    planets: Array<{
      name: string;
      degree: number;
      nakshatra?: string;
      pada?: number;
      retrograde?: boolean;
    }>;
  }>;
  dashas: Array<{
    planet: string;
    startDate: string;
    endDate: string;
    level: 'maha' | 'antar' | 'pratyantar';
  }>;
  yogas: Array<{
    name: string;
    description: string;
    strength: 'low' | 'medium' | 'high';
  }>;
};
```

### 4. `FullReportData` 完整報告需求

Codex 已經建好 `FullReport` 的資料結構，請 Claude 優先輸出可以對應這個型別的資料。

18 個 section：

1. Panchanga
2. Rasi Chart D-1
3. House Analysis
4. Chara Karaka
5. MKS Analysis
6. Retrograde Analysis
7. Shadbala
8. Bhava Bala
9. Dosha Detection
10. Raja Yoga
11. Divisional Charts
12. Arudha Pada
13. Ishta Devata
14. Yearly Predictions
15. Vimsottari Dasha
16. Expanded Remedies
17. Sade Sati
18. Transit Analysis

目前前端 mock 在：

```text
src/lib/vedic/fullReportMock.ts
```

型別在：

```text
src/lib/vedic/types.ts
```

請 Claude 直接依這兩個檔案提供後端輸出的 JSON sample，或告訴 Codex 要改成 Claude 後端的格式。

### 5. AI 分析 / Prompt 交接

原 brief 提到：

```text
/Users/water383/Documents/Obsidian Vault/印度占星/vedic-astrology-gem-prompt.md
```

需要 Claude Code 提供：

- Claude system prompt 最終版本
- contextBuilder 輸入格式
- 18 Section 中哪些是 PyJHora 純計算，哪些需要 AI 補文
- 聊天 API 是否 streaming
- `/api/analyze` 與 `/api/chat` 要放前端 Next API route，還是後端 FastAPI 統一處理

Codex 建議：

- PyJHora 後端只負責計算與結構化資料
- AI 分析可放 Next API routes，方便使用 Vercel env 管 Claude key
- 但如果 Claude Code 已經在 FastAPI 做好，也可以直接以前端 fetch FastAPI 的方式接

---

## 已做的手機檢查

使用 Playwright 檢查：

- viewport：`390x844`
- URL：`http://127.0.0.1:3010`
- 結果：`document.documentElement.scrollWidth === 390`

代表整個頁面沒有水平爆版。

目前報告內的大表格在手機上是「區塊內水平 scroll」，不是整頁 overflow。後續如果要更精緻，可以把表格在 mobile 改成 stacked cards。

---

## 已知限制 / 下一步建議

### Codex 前端這邊待做

1. 把 `FullReport` 拆成更細的 18 個 section components
2. 手機版表格改成 card layout，提升閱讀體驗
3. 新增真正的 `/report/[id]` 報告頁
4. Chat context 改讀完整 18 Section report，而不是只讀簡單 analysis
5. 城市輸入改成 autocomplete dropdown
6. 增加載入狀態、API 錯誤狀態、重新生成報告狀態

### 需要 Claude Code 優先補的內容

1. FastAPI `/calculate` 可跑版本
2. 一份 WATER 真實 JSON output
3. 一份 Fiona 真實 JSON output
4. PyJHora 欄位命名說明
5. D-1 / D-9 / D-10 / D-20 / D-24 / D-30 / D-60 的統一資料結構
6. Shadbala / Bhava Bala / Dosha / Raja Yoga / Dasha / Transit 的實際回傳格式
7. AI contextBuilder 的輸出範例

---

## 給 Claude Code 的建議交接格式

請 Claude Code 回交一份文件，例如：

```text
/Users/water383/vedic-app/CLAUDE-TO-CODEX-HANDOFF.md
```

內容包含：

1. 後端啟動方式
2. API endpoint 列表
3. request / response JSON sample
4. PyJHora 欄位對照
5. 哪些 section 已完成真實資料，哪些仍是 mock
6. Codex 前端應該修改哪幾個檔案來串接
7. 已知 bug / 限制

如果 API 已經可以跑，請附：

```bash
curl -X POST http://127.0.0.1:8000/calculate \
  -H "Content-Type: application/json" \
  -d '{...}'
```

以及完整 response sample。

---

## Codex 結論

前端現在已經不是空殼，已經有可視覺展示的印度占星產品雛形。下一步關鍵不在 UI，而是把 Claude Code 的 PyJHora 真實資料與 AI context 接進來。

最重要的交接點是：

```text
後端 /calculate 的 response JSON 格式
```

只要這個定下來，Codex 就可以把目前的 mock report 換成真實 report，並繼續優化手機版與完整聊天分析。
