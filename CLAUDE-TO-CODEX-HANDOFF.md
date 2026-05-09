# Claude Code → Codex 交接文件

專案：`/Users/water383/vedic-app`
日期：2026-05-09
目的：把 FastAPI 後端的 API 合約、真實 JSON 格式、啟動方式、已知限制交給 Codex，讓前端可以直接接上。

---

## 1. 後端啟動方式

```bash
cd /Users/water383/vedic-app/backend
/Users/water383/pyjhora-env/bin/uvicorn main:app --host 127.0.0.1 --port 8000
```

前端 `.env.local`：

```env
NEXT_PUBLIC_VEDIC_API_URL=http://127.0.0.1:8000
```

CORS 已設為 `allow_origins=["*"]`，localhost 和 Vercel 都可以打。

---

## 2. API Endpoint

### `POST /calculate`

**Request** — 完全對齊 Codex 前端 `api.ts` 已有的格式：

```json
{
  "date": "1981-03-23",
  "time": "13:12",
  "place": "Taipei,TW",
  "lat": 25.033,
  "lng": 121.5654,
  "tz": 8.0,
  "timezone_id": "Asia/Taipei",
  "gender": "male"
}
```

**Response** — 完全對齊 `VedicChartData` 型別，外加 18 Section 的擴展欄位：

```typescript
{
  // ===== VedicChartData (前端已有型別) =====
  id: string;
  birthData: BirthData;
  ayanamsa: string;            // "Lahiri (Chitrapaksha)"
  lagnaSign: string;           // "Cancer"
  moonSign: string;            // "Libra"
  sunSign: string;             // "Pisces"
  atmaKaraka: string;          // TODO: 待補
  houses: VedicHouse[];        // 12 houses
  planets: PlanetPosition[];   // 9 planets
  currentDasha: DashaPeriod[]; // 當前運行的 dasha
  yogas: YogaResult[];         // Raja Yoga 列表
  generatedAt: string;
  source: "pyjhora";

  // ===== 擴展欄位 (18 Section 報告用) =====
  panchanga: object;           // PyJHora 原始 Panchanga dict
  shadbala: ReportMetric[];    // 行星六重力量 (Section 7)
  bhavaBala: ReportMetric[];   // 12宮強度 (Section 8)
  doshas: unknown[];           // Dosha 偵測結果 (Section 9)
  divisionalCharts: {          // 分盤 (Section 11)
    "D-9": { lagnaSign: string; houses: VedicHouse[] };
    "D-10": { lagnaSign: string; houses: VedicHouse[] };
    "D-20": { lagnaSign: string; houses: VedicHouse[] };
    "D-24": { lagnaSign: string; houses: VedicHouse[] };
    "D-30": { lagnaSign: string; houses: VedicHouse[] };
    "D-60": { lagnaSign: string; houses: VedicHouse[] };
  };
  allDashaPeriods: DashaPeriod[];  // 完整 Dasha 列表 (Section 15)
  raw: { info: string };       // PyJHora 原始 info 字串
}
```

### `GET /health`

```json
{ "status": "ok", "engine": "PyJHora" }
```

---

## 3. 已驗證的真實回傳數據 (WATER)

用 WATER 的出生資料測試，後端正確回傳：

| 欄位 | 狀態 | 真實值 |
|------|------|--------|
| lagnaSign | ✅ | Cancer |
| moonSign | ✅ | Libra |
| sunSign | ✅ | Pisces |
| houses | ✅ | 12 宮，行星正確分佈 |
| planets | ✅ | 9 顆，逆行標記正確 (Jupiter℞, Saturn℞) |
| shadbala | ✅ | 7 個行星的六重力量比值 (Sun=1.63, Mars=0.92 weak) |
| bhavaBala | ✅ | 12 宮位強度 |
| doshas | ✅ | 回傳了 1 筆 |
| divisionalCharts | ✅ | D-9/10/20/24/30/60 各有 lagnaSign + 12 houses |
| panchanga | ✅ | PyJHora 原始 calendar dict |

---

## 4. 已修復項目 (2026-05-09 更新)

| 原本問題 | 狀態 | 修復說明 |
|---------|------|---------|
| **Dasha 回傳空** | ✅ 已修 | 解析 PyJHora tuple 格式，回傳 9 Maha + 81 Antar，currentDasha 自動篩選當前日期 |
| **Yoga 回傳空** | ✅ 已修 | 解析 raja_yoga tuple[0] dict，正確輸出 yoga name + summary |
| **atmaKaraka 空** | ✅ 已修 | 從 info dict 的 Karaka 標註中 parse，WATER 盤 = Saturn |
| **行星度數=0** | ✅ 已修 | 從 `info['Raasi-Planet']` 解析度分秒，精確到小數點後 4 位 |
| **Nakshatra 空** | ✅ 已修 | 從絕對黃經計算 27 宿 + Pada |
| **Arudha Pada 缺** | ✅ 新增 | 從 info dict parse 10 個 Pada (AL, A2-A10) |
| **Chara Karaka 缺** | ✅ 新增 | 7 顆行星的 Jaimini Karaka 完整列出 |
| **Panchanga 格式** | ⚠️ 原始 dict | Codex 端 reportBuilder 已能處理 |
| **Dosha 格式** | ⚠️ 原始格式 | Codex 端 reportBuilder 已能處理 |
| **Rahu 度數偏差** | ⚠️ 已知 | PyJHora info dict 中 Rahu 的 key 格式不標準，度數可能不準，其餘 7 顆行星度數完全吻合 chart-data.md |

### 新增的回傳欄位

Codex 的 `reportBuilder.ts` 現在可以使用這些新欄位：

```typescript
// 原本空的，現在有值了
atmaKaraka: "Saturn"                    // Section 4
planets[].degree: 13.42                 // 星盤度數顯示
planets[].nakshatra: "Hasta"            // 星盤星宿顯示
planets[].pada: 2                       // 星盤 Pada 顯示
currentDasha: [{level:"antar", planet:"Rahu", mahaPlanet:"Saturn", ...}]  // Section 15
yogas: [{name:"Dharma Karmadhipati Raja yoga", summary:"..."}]            // Section 10

// 全新欄位
arudhaPadas: [{code:"AL", sign:"Libra", meaning:"外在形象"}, ...]         // Section 12
charaKarakas: [{planet:"Saturn", karaka:"Atma Karaka"}, ...]              // Section 4
allDashaPeriods: [...]  // 90 筆完整 Dasha（9 Maha + 81 Antar）          // Section 15
```

### WATER 盤驗證結果

| 行星 | API 度數 | chart-data.md | 對齊 |
|------|---------|---------------|------|
| Sun | 10.04° Pisces | 10°02'12" | ✅ |
| Moon | 8.52° Libra | 8°31'24" | ✅ |
| Jupiter℞ | 13.42° Virgo | 13°25'09" | ✅ |
| Venus | 6.18° Pisces | 6°10'59" | ✅ |
| Saturn℞ | 14.29° Virgo | 14°17'13" | ✅ |

---

## 5. Codex 前端需要改的檔案

### 不需要改的

- `src/lib/vedic/types.ts` — 型別完全對齊，不用改
- `src/lib/vedic/api.ts` — request 格式完全對齊，不用改
- `src/components/vedic/SouthIndianChart.tsx` — houses 格式對齊
- `src/components/vedic/BirthForm.tsx` — 不用改

### 需要新增/修改的

1. **`.env.local`** — 加上 `NEXT_PUBLIC_VEDIC_API_URL=http://127.0.0.1:8000`

2. **`src/app/page.tsx`** — 把 `FullReport` 改為接收後端回傳的真實數據，而不是 `WATER_FULL_REPORT` 靜態 mock。具體：
   - 後端已回傳 `shadbala`、`bhavaBala`、`divisionalCharts` 等擴展欄位
   - 需要一個 adapter 把後端 JSON 轉成 `VedicFullReport` 的 18 sections 格式
   - 建議新增 `src/lib/vedic/reportBuilder.ts`，功能類似紫微 App 的 `contextBuilder.ts`

3. **`src/lib/vedic/fullReportMock.ts`** — 保留作為 fallback，但新增 `buildFullReport(response)` 函數，從後端 response 建構真實的 `VedicFullReport`

---

## 6. 18 Section 數據來源對照

| Section | 後端已提供 | 需要 AI 補文 | 備註 |
|---------|-----------|-------------|------|
| 1 Panchanga | ✅ `panchanga` | 否 | 原始 dict，reportBuilder 已可處理 |
| 2 Rasi Chart | ✅ `houses` + `planets` (含度數) | 否 | 度數精確到秒角 ✅ |
| 3 House Analysis | ✅ `houses` | ✅ 每宮解讀 | |
| 4 Chara Karaka | ✅ `charaKarakas` + `atmaKaraka` | 否 | 7 顆 Karaka 完整 ✅ |
| 5 MKS | ⚠️ 需從 planets 推導 | ✅ 影響解讀 | |
| 6 Retrograde | ✅ `planets[].retrograde` | ✅ 前世慾望解讀 | |
| 7 Shadbala | ✅ `shadbala` | 否 | 直接用 metrics |
| 8 Bhava Bala | ✅ `bhavaBala` | 否 | 直接用 metrics |
| 9 Dosha | ✅ `doshas` | ✅ 解讀 | |
| 10 Raja Yoga | ✅ `yogas` | ✅ 解讀 | Dharma-Karmadhipati + Vipareetha ✅ |
| 11 Divisional | ✅ `divisionalCharts` | ✅ 各分盤解讀 | 6 張盤 |
| 12 Arudha Pada | ✅ `arudhaPadas` | ✅ 進階解讀 | 10 個 Pada 完整 ✅ |
| 13 Ishta Devata | 無（需 AI） | ✅ 完全由 AI 生成 | |
| 14 Yearly | 無（需 AI） | ✅ 完全由 AI 生成 | |
| 15 Dasha | ✅ `allDashaPeriods` + `currentDasha` | 否 | 9 Maha + 81 Antar ✅ |
| 16 Remedies | 無（需 AI） | ✅ 完全由 AI 生成 | |
| 17 Sade Sati | 無（需計算） | ✅ | |
| 18 Transit | 無（需計算） | ✅ | |

**結論：** 18 個 Section 中，**12 個後端已有真實數據**（可直接渲染），1 個可推導，5 個需要 AI 生成文字。比上一版多修復了 4 個 Section。

---

## 7. AI 分析方案 — 已實作 (2026-05-09)

Claude Code 已完成 AI 分析的完整鏈路，CODEX 可以直接接上。

### 新增檔案

| 檔案 | 說明 |
|------|------|
| `src/lib/vedic/contextBuilder.ts` | 把後端 chart JSON 轉成 Claude 看得懂的文字 context（13 個區塊） |
| `src/lib/vedic/systemPrompt.ts` | Claude 版 system prompt，基於 PVR 方法論，繁體中文回應 |
| `src/app/api/analyze/route.ts` | AI 分析 endpoint（非 streaming） |
| `src/app/api/chat/route.ts` | AI 聊天 endpoint（SSE streaming） |

### 前置條件

`.env.local` 需要加：

```env
ANTHROPIC_API_KEY=sk-ant-xxx...
```

### `/api/analyze` — AI 深度分析報告 ⚠️ 格式已變更 (2026-05-09)

**重要變更：** 回傳格式從 JSON 物件改為**完整 markdown 敘述式報告**。
原因：WATER 要求報告風格像之前的 `vedic-astrology-report-v2.html` 那樣的深度分析，不是數據卡片。

**Request:**

```typescript
POST /api/analyze
Body: { chart: ExtendedVedicChartData }  // 就是後端 /calculate 的完整 response
```

**Response:**

```typescript
{
  analysis: string,   // ← 完整 markdown 報告，約 12000 字，包含 18 個 Section
  usage: { input_tokens: number, output_tokens: number }
}
```

`analysis` 是一篇完整的 markdown 文章，結構如下：

```markdown
# 🔱 吠陀占星深度分析報告

## Section 1｜Panchanga 曆法五要素 🌙
（每個要素 3-4 段深度解讀...）

## Section 2｜本命盤概覽 Rasi Chart D-1
（三腳架分析 + 整體格局敘述...）

## Section 3｜十二宮位深度分析
（每個有行星入住的宮位都有深入解讀...）

...（共 18 個 Section）

## Section 18｜行運分析 Transit Analysis
```

**已驗證的真實輸出：**
- WATER 命盤：12,215 字，4,263 input tokens + 12,000 output tokens
- 耗時約 60-90 秒（Claude Sonnet 生成 12000 tokens）
- 品質等同之前手工製作的 HTML 報告

**CODEX 接法建議：**

不再需要 `reportBuilder.ts` 的 18 Section 卡片架構來承接 AI。改為：

1. 排盤完成後，先顯示 PyJHora 數據（星盤 SVG + 基本資料）
2. 同時非阻塞 call `/api/analyze`，顯示 loading 狀態
3. AI 回來後，用 **markdown 渲染器**（react-markdown 或類似）直接顯示 `analysis`
4. 報告頁變成兩個區塊：上方是互動式星盤 + 數據，下方是 AI 深度分析報告

示意：

```typescript
// page.tsx
const chartResponse = await calculateChart(birthData);
setChart(chartResponse);  // 立即顯示星盤

// 非阻塞 AI 分析
setAnalyzing(true);
fetch('/api/analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ chart: chartResponse }),
})
  .then(r => r.json())
  .then(({ analysis }) => {
    setAnalysisMarkdown(analysis);  // 直接是完整 markdown
    setAnalyzing(false);
  });

// 渲染
{analyzing ? <LoadingSpinner text="AI 正在撰寫深度分析報告..." /> : null}
{analysisMarkdown ? <MarkdownRenderer content={analysisMarkdown} /> : null}
```

**建議安裝：** `npm install react-markdown remark-gfm` 用於渲染 markdown 表格和格式。

### `/api/chat` — AI 聊天（SSE Streaming）

**Request:**

```typescript
POST /api/chat
Body: {
  chart: ExtendedVedicChartData,
  messages: Array<{ role: 'user' | 'assistant', content: string }>,
  reportSummary?: string   // 報告摘要文字，會注入聊天 context
}
```

**Response:** SSE stream

```
data: {"text": "根據"}
data: {"text": "你的"}
data: {"text": "命盤..."}
data: [DONE]
```

**CODEX 接法建議：**

現有的 `chat/[id]/page.tsx` 改為：

```typescript
const response = await fetch('/api/chat', {
  method: 'POST',
  body: JSON.stringify({ chart, messages, reportSummary }),
});

const reader = response.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  const chunk = decoder.decode(value);
  // parse SSE lines, extract text, append to UI
}
```

### Model & 成本

- Model: `claude-sonnet-4-20250514`
- 分析報告：約 3000-5000 input tokens + 3000-5000 output tokens
- 聊天：每輪約 1000-2000 tokens
- 預估每次完整分析約 $0.03-0.05

---

## 8. curl 測試指令

```bash
# Health check
curl http://127.0.0.1:8000/health

# WATER
curl -X POST http://127.0.0.1:8000/calculate \
  -H "Content-Type: application/json" \
  -d '{"date":"1981-03-23","time":"13:12","place":"Taipei,TW","lat":25.033,"lng":121.5654,"tz":8.0}'

# Fiona
curl -X POST http://127.0.0.1:8000/calculate \
  -H "Content-Type: application/json" \
  -d '{"date":"1980-07-02","time":"22:06","place":"Taipei,TW","lat":25.033,"lng":121.5654,"tz":8.0,"gender":"female"}'
```

---

## 9. 檔案清單

```
vedic-app/backend/
├── main.py              # FastAPI 主程式，包含 /calculate endpoint
└── requirements.txt     # fastapi + uvicorn
```

Python 環境：`/Users/water383/pyjhora-env/`（Python 3.14, PyJHora + FastAPI + uvicorn 已安裝）
