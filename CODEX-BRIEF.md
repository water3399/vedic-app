# Vedic Astrology Web App — CODEX 執行 Brief

## 專案目標

建一個印度占星（Jyotish）AI 分析網站，類似 WATER 已完成的紫微斗數網站 (ziwei-app)，但針對吠陀占星體系。用戶輸入出生日期時間地點 → 排出星盤 → AI 分析解讀 → 互動聊天。

---

## 技術架構

### 紫微 App（參考）vs 印度占星 App

| | 紫微 App (已完成) | 印度占星 App (待建) |
|---|---|---|
| 排盤引擎 | iztro (npm) — 純前端 | PyJHora (Python) — 需要後端 |
| AI 模型 | MiniMax M2.7 | Claude API (Sonnet) |
| 前端 | Next.js 14 + React 18 + Tailwind | Next.js 14 + React 18 + Tailwind |
| 後端 | 無（API routes 直連 AI） | FastAPI (Python, 包裝 PyJHora) |
| 部署 | Vercel | 前端 Vercel + 後端 Render/Railway/Fly.io |

### 為什麼需要後端

PyJHora 是 Python 庫，無法在瀏覽器運行。需要一個 Python API 服務接收出生資料、調用 PyJHora 計算、返回結構化星盤數據。

### 建議架構

```
┌─────────────────────────────────────────────┐
│  前端 (Vercel)                                │
│  Next.js 14 + Tailwind                       │
│  - 出生資料輸入表單                             │
│  - 星盤 SVG 視覺化 (南印/北印格式)              │
│  - AI 分析報告頁                               │
│  - AI 聊天頁                                   │
│                                               │
│  /api/analyze → 調用 Claude API               │
│  /api/chat → 調用 Claude API (streaming)      │
└────────────────┬────────────────────────────┘
                 │ fetch
┌────────────────▼────────────────────────────┐
│  後端 (Render/Railway/Fly.io)                 │
│  FastAPI + PyJHora                            │
│  - POST /calculate → 完整星盤計算              │
│    入參: date, time, place, lat, lng, tz      │
│    回傳: 行星位置, 宮位, Dasha, Shadbala,      │
│           Dosha, Yoga, 分盤 等結構化 JSON      │
└───────────────────────────────────────────────┘
```

---

## 資料檔案位置

### 知識庫（給 AI 做 context）

| 檔案 | 路徑 | 大小 | 用途 |
|------|------|------|------|
| 教學手冊 Vol.I | `/Users/water383/Documents/Obsidian Vault/印度占星/印度占星手冊1.md` | 488KB | Lesson 1-45, 行星/星座/宮位/尊貴/相位/Argala/Karaka/分盤 |
| 教學手冊 Vol.II | `/Users/water383/Documents/Obsidian Vault/印度占星/印度占星手冊2.md` | 364KB | Lesson 46-77, Dasha/Panchanga/Arudha/進階技法 |
| GEM System Prompt | `/Users/water383/Documents/Obsidian Vault/印度占星/vedic-astrology-gem-prompt.md` | 33KB | 完整的 AI 分析師人設+知識體系+分析流程+禁忌事項 |

### 測試用星盤數據

| 案主 | 路徑 | 出生資料 |
|------|------|---------|
| WATER | `/Users/water383/Documents/Obsidian Vault/印度占星/water-chart-data.md` (27KB) | 1981-03-23 13:12 Taipei |
| Fiona | `/Users/water383/Documents/Obsidian Vault/印度占星/fiona-chart-data.md` (21KB) | 1980-07-02 22:06 Taipei |

這兩份是 PyJHora 預計算好的完整星盤，包含：行星位置、宮位分析、Shadbala、Bhava Bala、Dosha、Raja Yoga、MKS、逆行分析、Arudha Pada、6 張分盤 (D-1/9/10/20/24/30/60)、Vimsottari Dasha、Sade Sati、行運、年度預測、補救措施。

### PyJHora 環境

- 虛擬環境：`/Users/water383/pyjhora-env/`
- Python：3.14
- 啟動：`source ~/pyjhora-env/bin/activate`
- 已驗證可正常運作

---

## PyJHora API 使用方法

```python
from jhora.horoscope.main import Horoscope
from jhora.panchanga import drik

# 建立 Horoscope 物件
dob = drik.Date(1981, 3, 23)
h = Horoscope(
    place_with_country_code="Taipei,TW",
    latitude=25.033, longitude=121.5654,
    timezone_offset=8.0,
    date_in=dob, birth_time="13:12:00"
)

# D-1 星盤（3 個返回值）
info, chart, count = h.get_horoscope_information_for_chart(divisional_chart_factor=1)
# chart = list[12], index 0=Aries to 11=Pisces

# 分盤（D-9 Navamsa, D-10 Dasamsa 等）
d9_info, d9_chart, d9_count = h.get_horoscope_information_for_chart(divisional_chart_factor=9)

# Panchanga
cal = h.get_calendar_information()

# Shadbala（行星六種力量）
from jhora.horoscope.chart import strength
sb = strength.shad_bala(h.julian_day, h.Place)  # 9 lists

# Bhava Bala（宮位力量）
bb = strength.bhava_bala(h.julian_day, h.Place)  # 3 lists × 12 values

# Dosha 偵測
from jhora.horoscope.chart import dosha
dd = dosha.get_dosha_details(h.julian_day, h.Place)

# Raja Yoga
from jhora.horoscope.chart import raja_yoga
ry = raja_yoga.get_raja_yoga_details(h.julian_day, h.Place)

# Vimsottari Dasha
from jhora.horoscope.dhasa.graha import vimsottari
result = vimsottari.get_vimsottari_dhasa_bhukthi(
    h.julian_day, h.Place, dhasa_level_index=3  # 1=maha, 2=antar, 3=pratyantar
)
```

### 已知問題
- `vaara()` 函數星期計算有誤（本地時間當 UT），行星位置計算正確
- Ashtakavarga API 的參數格式與新版不相容
- Dosha 函數用 `(jd, place)` 不是 `(planet_positions)`

### 行星 ID
```
{0:'Sun', 1:'Moon', 2:'Mars', 3:'Mercury', 4:'Jupiter', 5:'Venus', 6:'Saturn', 7:'Rahu', 8:'Ketu'}
```

---

## MVP 功能範圍（Phase 1）

### 頁面結構

1. **首頁** — 出生資料輸入 + 星盤視覺化（已有）
2. **完整分析報告頁** — 18 個 Section 的結構化報告（❌ 缺！這是重點）
3. **AI 聊天頁** — 基於已排盤的互動對話（已有基礎）

### 排盤輸入表單（已完成）

- 出生年月日（西曆）
- 出生時間（時:分）
- 出生地點（城市名 + 經緯度）
- 性別

### 星盤視覺化（已完成 SouthIndianChart）

- 南印度格式 3×4 網格 ✅

---

### ⚠️ 核心缺失：完整分析報告

CODEX 目前只有一段 mock 文字分析和簡單的 Yoga 卡片。但之前我們做過的 HTML 報告有 **18 個深度 Section**，這才是完整產品。

**參考報告檔案（CODEX 必看）：**
- WATER 報告（最完整版）：`/Users/water383/Desktop/吠陀占星報告/vedic-astrology-report-v2.html`（112KB, 18 sections）
- Fiona 報告：`/Users/water383/Desktop/吠陀占星報告/fiona-vedic-report.html`（114KB, 18 sections）
- Chloe 報告：`/Users/water383/Desktop/吠陀占星報告/vedic-astrology-report-chloe.html`（34KB）
- Chloe 教養建議：`/Users/water383/Desktop/吠陀占星報告/chloe-vedic-guidance.html`（43KB）
- 家族合盤：`/Users/water383/Desktop/吠陀占星報告/family-vedic-synastry.html`（34KB）

### 報告必須包含的 18 個 Section

每個 Section 都是一張視覺化卡片，內含表格、圖表、解讀文字。以下是完整結構：

| # | Section | 中文名 | 內容說明 | 資料來源 |
|---|---------|--------|---------|---------|
| 1 | **Panchanga** | 曆法五要素 | Tithi/Nakshatra/Yoga/Karana/Vara 表格 | `h.get_calendar_information()` |
| 2 | **Rasi Chart D-1** | 本命盤 | 南印度星盤 SVG + 行星位置表 | `h.get_horoscope_information_for_chart(1)` |
| 3 | **House Analysis** | 12宮分析 | 每宮的星座、宮主、入住行星、宮位分類（Dharma/Artha/Kama/Moksha）、意義解讀 | chart data + AI |
| 4 | **Chara Karaka** | 變動指標星 | 8顆 Jaimini Karaka 表格（AK/AmK/BK/MK/PK/GK/DK） | chart data |
| 5 | **MKS Analysis** | 死亡指標位置 | 哪些行星在 Marana Karaka Sthana，影響評估 | chart data |
| 6 | **Retrograde Analysis** | 逆行分析 | 逆行行星的前世慾望解讀（PVR Lesson 23） | chart data + AI |
| 7 | **Shadbala** | 六種力量 | 9維力量數據的柱狀圖 + 比值 | `strength.shad_bala()` |
| 8 | **Bhava Bala** | 宮位強度 | 12宮力量柱狀圖 + 比值 | `strength.bhava_bala()` |
| 9 | **Dosha Detection** | 缺陷偵測 | Manglik/Pitru/Kaal Sarpa 等 8 種 Dosha 檢測結果 | `dosha.get_dosha_details()` |
| 10 | **Raja Yoga** | 皇家組合 | 所有偵測到的 Yoga 列表 + 行星 + 解讀 | `raja_yoga.get_raja_yoga_details()` |
| 11 | **Divisional Charts** | 分盤 | D-9(婚姻), D-10(事業), D-7(子女), D-20(靈修), D-24(教育), D-30(弱點), D-60(前世) | `h.get_horoscope_information_for_chart(n)` |
| 12 | **Arudha Pada** | 虛象宮位 | AL(外在形象), A7(伴侶), A10(事業) 等 12 個 Pada 進階分析 | chart data + AI |
| 13 | **Ishta Devata** | 守護神 | Ishta/Palana/Dharma Devata 識別 + 對應神祇 + 修持建議 | D-9 12宮主 + AI |
| 14 | **Yearly Predictions** | 年度預測 | 2025-2030 逐年主題 + Dasha + 行運交叉分析 | Dasha + Transit + AI |
| 15 | **Vimsottari Dasha** | 行星大運 | Maha/Antar/Pratyantar 三層時間線 + 當前運勢高亮 | `vimsottari.get_vimsottari_dhasa_bhukthi()` |
| 16 | **Expanded Remedies** | 補救措施 | A.行星補救 B.Dosha補救 C.Ishta Devata崇拜 D.Mantra分析 E.健康補救 F.寶石總表 | AI 綜合 |
| 17 | **Sade Sati** | 土星行運 | 7.5年土星過月亮期間分析 + 當前狀態 | Transit data |
| 18 | **Transit Analysis** | 行運分析 | 木星/土星/Rahu 當前行運位置 + 影響 | Transit data |

### 視覺設計參考

報告 V2 的設計語言（CODEX 請直接看 `vedic-astrology-report-v2.html`）：
- 配色：深靛藍背景 `#0a0e1a`、金色強調 `#f59e0b`、紫色輔助 `#8b5cf6`、青色 `#06b6d4`
- 每個 Section 是圓角卡片 (`border-radius: 16px`)
- 表格交替行底色
- 行星力量用水平 bar chart 或圓環圖
- 好/壞用綠 `#10b981` / 紅 `#ef4444` 標記
- 四元素用不同色：火 `#ef4444`、地 `#84cc16`、風 `#38bdf8`、水 `#818cf8`

### AI System Prompt

直接複用 `vedic-astrology-gem-prompt.md`，移除 Gemini 專屬段落，改為 Claude 適配。核心知識體系（行星、星座、宮位、尊貴、相位、Argala、Karaka、分盤、Dasha、Yoga、補救）全部保留。

---

## 設計方向

### 氛圍

印度占星的氣質和紫微完全不同：
- 紫微 = 東方宮廷、紫色金色
- 吠陀 = **古印度寺廟、深藍靛色、金色梵文裝飾、星空感**

### 配色建議（CODEX 可自行發揮）

- 背景：深靛藍/藏青 (#0a0e27)
- 主色：金色/琥珀 (#d4a843)
- 輔助：暖銅色 (#b87333)
- 強調：寶石紅 (#9b1b30) 或 祖母綠 (#1b7a4a)
- 文字：象牙白 (#f0e6d3)

### 星盤渲染

- SVG 實現（D3.js 或純 SVG）
- 南印度格式為主（3×4 固定格，PVR 系統標準）
- 行星圖標用天文符號（☉☾♂☿♃♀♄☊☋）
- 旺相行星用金色高亮，落陷用暗紅

---

## 參考：紫微 App 的程式碼結構

CODEX 可參考 `/Users/water383/ziwei-app/` 的結構：

```
src/
├── app/
│   ├── page.tsx              # 首頁
│   ├── analysis/page.tsx     # 排盤+分析
│   ├── fortune/[id]/page.tsx # 運勢（印度占星對應 Dasha 時間線）
│   ├── chat/[id]/page.tsx    # AI 聊天
│   └── api/
│       ├── analyze/route.ts  # AI 分析 endpoint
│       ├── chat/route.ts     # AI 聊天 endpoint
│       └── fortune/route.ts  # 運勢 endpoint
├── components/
│   ├── chart/                # 星盤 SVG 組件
│   └── analysis/             # 分析相關組件
└── lib/
    ├── vedic/
    │   ├── types.ts          # 類型定義
    │   ├── engine.ts         # 與 FastAPI 後端通訊
    │   ├── knowledge.ts      # 知識庫
    │   └── contextBuilder.ts # AI context 組裝
    └── claude.ts             # Claude API client
```

---

## 已有的測試數據（Mock Data 來源）

CODEX 可以用這兩份預計算數據來建 mock，不需要等後端：

- **WATER**: `/Users/water383/Desktop/吠陀占星報告/water-chart-data.md`（27KB）
  - Cancer Lagna, Venus exalted 9H, Jupiter℞ debilitated 3H, Saturn℞ AK
  - 完整：行星位置 + Panchanga + 12宮 + Karaka + Shadbala + Dosha + Yoga + Dasha + 分盤 + Arudha + 年度預測 + 補救

- **Fiona**: `/Users/water383/Desktop/吠陀占星報告/fiona-chart-data.md`（21KB）
  - Aquarius Lagna, Venus℞ own sign 4H, Ju+Sa 7H Raja Yoga
  - 同上完整結構

這兩份 `.md` 是結構化數據，可以直接 parse 成 JSON 用於前端開發。

## 分工

| 負責人 | 範圍 |
|--------|------|
| **CODEX** | 前端 UI：18 Section 報告頁面、星盤 SVG、Shadbala/Bhava Bala 圖表、Dasha 時間線、分盤視覺化、整體美術風格 |
| **Claude (本體)** | FastAPI 後端（PyJHora 封裝）、AI prompt 適配（GEM prompt → Claude 版）、contextBuilder、知識庫整理 |

---

## CODEX 的下一步（優先順序）

### 第一優先：完整報告頁

目前 `AnalysisPanel.tsx` 只是一段文字 + Yoga 卡片。需要改造成 18 個 Section 的結構化報告。

1. **先看 `vedic-astrology-report-v2.html`**（直接瀏覽器打開），理解每個 Section 的視覺呈現
2. **用 `water-chart-data.md` 建 mock data**，讓每個 Section 都有真實數據可顯示
3. **逐個 Section 實作組件**，按報告的順序

建議的組件拆分：
```
src/components/report/
├── PanchangaSection.tsx      # Section 1
├── RasiChartSection.tsx      # Section 2 (已有 SouthIndianChart，包進去)
├── HouseAnalysis.tsx         # Section 3
├── CharaKaraka.tsx           # Section 4
├── MKSAnalysis.tsx           # Section 5
├── RetrogradeAnalysis.tsx    # Section 6
├── ShadbalaChart.tsx         # Section 7 (需要 bar chart)
├── BhavaBalaChart.tsx        # Section 8 (需要 bar chart)
├── DoshaDetection.tsx        # Section 9
├── RajaYoga.tsx              # Section 10 (已有基礎)
├── DivisionalCharts.tsx      # Section 11 (多張小星盤)
├── ArudhaPada.tsx            # Section 12
├── IshtaDevata.tsx           # Section 13
├── YearlyPredictions.tsx     # Section 14
├── DashaTimeline.tsx         # Section 15 (需要時間線視覺化)
├── RemediesSection.tsx       # Section 16
├── SadeSati.tsx              # Section 17
└── TransitAnalysis.tsx       # Section 18
```

### 第二優先：聊天頁增強

目前聊天頁功能待確認，需要：
- 把報告數據注入聊天 context
- 串流回應（SSE）

### 第三優先：接後端 API

等 Claude 本體完成 FastAPI 後，替換 mock data。
