# WATER 的英文學習計畫（量身版）

> 建立日期：2026-08-13
> 版本：v1
> 適用對象：WATER（台北，45 歲，繁中母語）

---

## 0. 這份計畫是根據什麼寫的

我對你的了解，來自這個 repo 和你的工作痕跡：

| 觀察 | 來源 | 對計畫的影響 |
|------|------|-------------|
| 深度研究印度占星（Parashari + Jaimini，SJC / PVR Narasimha Rao 體系） | `CODEX-BRIEF.md`、`systemPrompt.ts` | 學習素材全部用 Jyotish，不用通用教材 |
| 手上有《印度占星手冊 1/2》Lesson 1–77 中譯，共 850KB | `CODEX-BRIEF.md` 知識庫表 | **這是整份計畫的核心資產**，見 §1 槓桿 A |
| 同時鑽研紫微斗數，已完成 ziwei-app | `CODEX-BRIEF.md` 對照表 | 你習慣「兩套系統互相印證」的學法，計畫沿用 |
| 自建工具：Next.js 14 + TS + Tailwind + FastAPI + PyJHora | repo 結構 | 產出軌直接掛在這個專案上，不另外造場景 |
| 跟 Claude Code / Codex 協作，寫得出極結構化的交接文件 | 三份 handoff 文件 | 你不缺紀律和系統性，缺的是「英文輸出的啟動」 |
| Obsidian 重度使用者 | 知識庫路徑 | 詞庫、複習系統都放 Obsidian，不另外裝 App |
| 專案文件全繁中，但 `systemPrompt.ts` 已經是全英文 | `src/lib/vedic/systemPrompt.ts` | 你「讀寫英文」的天花板比你以為的高 |
| `i18n.ts` 只有 `zh-Hant` / `zh-Hans` | `src/lib/i18n.ts:1` | 加 `en` locale 是現成的實戰任務，見 §4 軌道 2 |

**我做的假設**（如果不準，跟我說，我改）：

- 能力排序：**讀 > 聽 ≈ 寫 > 說**
- 技術文件看得懂，但需要「掃過去抓關鍵字」而不是逐句讀
- 幾乎沒有主動口語輸出的場合
- 可投入時間：每天 30–45 分鐘，週末可以多一點
- 動機不是考試、不是移民，是**想直接讀懂原典、聽懂英文占星課、能跟國外同好對話**

---

## 1. 核心策略：不要「學英文」，要把已有的知識換上英文外殼

45 歲從頭背單字、刷文法題，投報率很低，而且你不需要。你的處境非常特殊——你手上有三個別人花錢也買不到的槓桿。

### 槓桿 A：你擁有一份完美的平行文本（最重要）

你的《印度占星手冊 Vol.I / Vol.II》Lesson 1–77，就是 **P.V.R. Narasimha Rao 英文原始教材的中譯本**（`systemPrompt.ts` 裡你自己標了 "as taught by Sri P.V.R. Narasimha Rao (SJC lineage)"、"PVR Lesson 23"）。英文原文在 vedicastrologer.org 上是公開的。

這代表：**你可以拿到同一份內容的中英雙版本。**

二語習得裡最貴、最難取得的東西叫 comprehensible input（可理解輸入）——你要讀懂 95% 才能自然學會剩下的 5%。一般人讀原文書卡在「內容不懂 + 英文不懂」雙重負擔，讀三頁就放棄。

但你讀 PVR 的英文原文時，**內容你已經百分之百懂了**。你的大腦不用花任何資源在理解概念上，全部認知資源都拿去處理語言。這是語言學習的作弊模式，而你剛好免費擁有。

> 這一條就是整份計畫的地基。如果只做一件事，就做這件。

### 槓桿 B：你的專業詞彙已經內建，而且英文原樣不變

Nakshatra、Dasha、Karaka、Lagna、Argala、Arudha、Shadbala、Neecha Bhanga、Ayanamsa……這些梵文術語在英文文獻裡是**原樣出現的**。你已經掌握 500+ 個專業詞彙。

結果是：一頁英文 Jyotish 文本裡，對一般英語學習者最難的那些詞，你反而全會。你真正缺的不是名詞，是**串起這些名詞的「論述動詞與句型」**（見 §5 詞庫二）。

### 槓桿 C：你每天已經在英文環境裡，只是沒有把它當成練習

- 你每天跟 Claude Code / Codex 打字對話 —— 現在是中文
- 你的 `systemPrompt.ts` 已經是英文
- 你的 commit message 是英文
- 你讀 PyJHora、Next.js、Anthropic API 的文件都是英文

**把跟 AI 的對話改成英文，是這份計畫裡投報率最高的一條，而且零額外時間成本。** 你本來就要打那些字。差別只在打哪一種語言，而且你有一個 24 小時待命、不會不耐煩、會即時糾正你的對話對象。

---

## 2. 三軌並行架構

每天 45 分鐘，拆成三條軌道。三條都是「用英文做你本來就要做的事」，不是額外的功課。

| 軌道 | 時間 | 內容 | 解決什麼 |
|------|------|------|---------|
| **軌道 1｜輸入** | 20 min | PVR 英文原文對照閱讀 + 英文 Jyotish 影音 | 讀 + 聽 |
| **軌道 2｜產出** | 15 min | 用英文做 vedic-app 的實際工作 | 寫 |
| **軌道 3｜口說** | 10 min | 朗讀 / 跟讀 / 對自己講盤 | 說 |

**不要在同一天做完三軌就覺得結束了。** 這三軌的真正效果來自「同一個知識點在三個模態裡各出現一次」——早上讀到 `Saturn aspects the 7th house from its position`，中午在 commit message 裡用到 `aspect`，晚上開口講一次。同一個東西過三遍不同通道，記憶強度是單通道的好幾倍。

---

## 3. 12 週課表

### Phase 1（W1–W4）：對照閱讀 + 耳朵開機

目標：建立「英文 Jyotish 文本不可怕」的體感，把耳朵從零打開。

| 週 | 軌道 1（輸入） | 軌道 2（產出） | 軌道 3（口說） |
|---|---|---|---|
| W1 | PVR Lesson 1–3 英文原文，**先讀中文再讀英文**，逐句對照。標出「意思我懂但英文說不出來」的句子 | 把跟 Claude Code 的對話全部改成英文（從今天起，不回頭） | 每天朗讀 PVR 原文 1 段，錄音，自己回聽 |
| W2 | PVR Lesson 4–7，改成**先讀英文，卡住才翻中文** | 開始寫英文 commit message（不用 AI 代寫，自己寫完再請 AI 挑錯） | 朗讀 + 開始 shadowing（跟讀）一支英文 Jyotish 影片 5 分鐘 |
| W3 | PVR Lesson 8–12 + 每天 1 支英文 Jyotish 影片（開英文字幕） | 幫 `i18n.ts` 加 `en` locale，自己翻譯全部 UI 字串 | shadowing 10 分鐘 |
| W4 | PVR Lesson 13–18 + 影片改成**先不開字幕聽一遍**，再開字幕確認 | 用英文寫這個 repo 的 `README.md` | 對著手機講 2 分鐘：「今天讀到的一個概念」 |

**W4 驗收**：PVR Lesson 1–10 的英文原文，不查字典理解率 ≥ 80%。

### Phase 2（W5–W8）：脫離中文 + 開始寫長文

目標：切斷中譯依賴，從「讀得懂」進到「寫得出」。

| 週 | 軌道 1 | 軌道 2 | 軌道 3 |
|---|---|---|---|
| W5 | **中譯本收起來。** PVR Lesson 19–25 純英文。改讀 BPHS（Santhanam 譯本）對應章節做交叉驗證 | 用英文寫一段 200 字的 chart 解讀（拿 Fiona 或 Chloe 的盤） | 每天 3 分鐘即席英文講盤，不寫稿 |
| W6 | PVR Lesson 26–33 + BV Raman《How to Judge a Horoscope》選讀 | 300 字解讀。開始用 §5 詞庫二的論述動詞 | 3 分鐘 + 開始用 Claude 語音模式對話 |
| W7 | PVR Lesson 34–45（Vol.I 收尾） | 500 字。挑一個 Section（例如 Retrograde Analysis）寫成完整英文分析 | 5 分鐘英文對話 |
| W8 | 開始 Vol.II：Lesson 46–52（Dasha / Panchanga） | 把 `systemPrompt.ts` 的 18 個 Section 說明**自己重寫一遍**英文（現在是 Claude 寫的，換你寫） | 5 分鐘 |

**W8 驗收**：用英文寫完一份 3 頁（約 1200 字）的完整 chart reading，不靠翻譯工具。

### Phase 3（W9–W12）：開口 + 對外交付

目標：從「自己練」進到「有真實讀者 / 聽眾」。

| 週 | 軌道 1 | 軌道 2 | 軌道 3 |
|---|---|---|---|
| W9 | Lesson 53–60 + 開始聽**無字幕**印度口音講座 | 在 r/vedicastrology 或 SJC 社群發第一篇英文貼文 | 10 分鐘英文對話，主題不限 |
| W10 | Lesson 61–68 + Sanjay Rath《Crux of Vedic Astrology》選讀 | 回覆社群裡 3 則別人的提問（英文） | 錄一段 5 分鐘英文解盤 |
| W11 | Lesson 69–77（Vol.II 收尾） | 把 vedic-app 的英文版報告輸出跑通，人工校對 | 錄 10 分鐘英文解盤 |
| W12 | 自選：Jaimini 或 Nadi 系統的英文原典 | 寫一篇 1500 字的英文文章：〈Zi Wei Dou Shu 與 Jyotish 的結構對照〉 | 找一個真人做一次英文線上交流 |

**W12 驗收**：
1. 錄一支 10 分鐘英文解盤影片，能連續講不中斷
2. 英文社群發文 ≥ 1 篇、回覆 ≥ 3 則，且有人回你
3. vedic-app 有可用的英文版

---

## 4. 每日 45 分鐘怎麼安排

```
早上（20 min）  軌道 1：PVR 對照閱讀
                 ↓ 標出 3 個「意思懂但說不出」的句型，丟進 Obsidian 詞庫二

工作中（15 min） 軌道 2：本來就要做的事，改用英文做
                 - 跟 Claude Code 的對話（零成本，最高 ROI）
                 - commit message / PR description
                 - 當週的英文寫作任務

睡前（10 min）   軌道 3：朗讀今天讀到的段落 → 錄音 → 回聽一次
                 或：對手機講 3 分鐘今天學到的概念
```

**回聽自己的錄音是整份計畫裡最不舒服、但效果最強的一步。** 不用天天聽，但每週至少聽一次上週的錄音——你會直接聽到自己的問題，比任何人糾正你都有效。

---

## 5. 兩本詞庫（放 Obsidian，不用背單字書）

不要買單字書。你需要的不是 GRE 字彙，是**這兩類詞**。

### 詞庫一：`EN/jyotish-discourse.md` — 占星論述的黏著語

梵文名詞你都會了，缺的是把名詞串起來的動詞和句型。這 100 個左右的詞，佔英文占星文本 80% 的敘述骨架：

```
afflicted by / aspected by / conjoined with / placed in / posited in
lord of the 7th / dispositor / significator (karaka) for
exalted / debilitated / in own sign / in dignity / cancellation of debilitation
bestows / denotes / signifies / indicates / confers / negates / mitigates
mitigating factor / affliction / benefic influence / malefic influence
is subject to / gives rise to / is prone to / tends toward
in the event that / provided that / all other things being equal
```

**收集方式**：讀 PVR 原文時，凡是「這句話中文我完全懂，但英文我自己寫不出來」的，整句抄進來，標粗體那個關鍵動詞。一週 15 句，12 週就有 180 個真實例句——比任何單字書都貼你。

### 詞庫二：`EN/dev-phrases.md` — 開發協作語

你跟 AI 協作、寫 PR、讀 issue 會用到的：

```
deprecate / backward-compatible / edge case / race condition / regression
fall back to / roll back / out of scope / nice to have / blocker
ship it / land the change / flaky test / breaking change / dogfooding
Let's hold off on X for now / This is orthogonal to / I'd rather we
```

### 複習節奏

Obsidian 裝 **Spaced Repetition** plugin，句子做成卡片。每天 5 分鐘，不要多。
複習的時候**唸出來，不要默看**——這是把「讀」的詞彙轉成「說」的詞彙唯一的辦法。

---

## 6. 素材清單

### Jyotish 英文原典（軌道 1 主食）

| 優先 | 素材 | 為什麼給你 |
|---|---|---|
| ★★★ | **P.V.R. Narasimha Rao 的 lessons（vedicastrologer.org 免費）** | 你手上就是它的中譯本。平行文本，無可取代 |
| ★★★ | **《Vedic Astrology: An Integrated Approach》— PVR Narasimha Rao** | 同一位作者的成書版本 |
| ★★ | **BPHS（Brihat Parashara Hora Shastra）— R. Santhanam 英譯** | 原典。句子古老但結構重複性高，讀熟三章後速度會跳一階 |
| ★★ | **《How to Judge a Horoscope》Vol. I & II — B.V. Raman** | 英文乾淨現代，最好讀的入門 |
| ★★ | **《Three Hundred Important Combinations》— B.V. Raman** | 短條目，適合零碎時間 |
| ★ | **《Crux of Vedic Astrology》— Sanjay Rath** | Phase 3 再讀，難度高 |

### 聽力（由易到難，照順序）

| 順序 | 頻道 | 口音 / 語速 | 說明 |
|---|---|---|---|
| 1 | **Vic DiCara（Vraja Kishor）** | 美國口音，慢，用詞精準 | 起步用這個 |
| 2 | **Ryan Kurczak** | 美國口音，中速，教學結構清楚 | W3 開始 |
| 3 | **KRSchannel（Kapiel Raaj）** | 印度口音，快 | W5 開始。**這個口音一定要練** |
| 4 | 任何印度本地占星講座 / SJC 錄影 | 重印度口音，無字幕 | W9 開始 |

> 印度口音是 Jyotish 圈的主流口音。避開它等於放棄大半資源，早點適應。

### 技術英文（軌道 2 順帶吃掉）

Next.js docs、Anthropic API docs、PyJHora source、MDN——你本來就在讀。改變只有一個：**遇到不確定的句子，停 10 秒把它讀完，不要跳過去抓關鍵字。**

### 工具

- **Obsidian + Spaced Repetition plugin** — 詞庫與複習
- **手機錄音 App** — 軌道 3，不需要任何特殊工具
- **Claude 語音模式** — 口說對練，不會尷尬，可以隨時要求它糾正你
- **LanguageTool**（瀏覽器外掛）— 寫作即時挑錯

---

## 7. 把 AI 當老師的四個 prompt 模板

你有 Claude API，也天天用 Claude Code。這四個模板直接用：

**① 寫作糾錯（不要它幫你重寫）**

```
Here's my English draft about a Vedic astrology concept. Do NOT rewrite it for me.
Instead: (1) mark every sentence that a native speaker wouldn't phrase that way,
(2) explain WHY in one line each, (3) give me one alternative phrasing per issue.
Keep my voice.

[你的草稿]
```

**② 平行文本檢查**

```
I'll give you a Chinese passage and my English translation of it.
Tell me what nuance I lost, and what a native Jyotish author would have written instead.
```

**③ 口說對練**

```
Let's have a spoken conversation in English about Vedic astrology.
Speak at a natural pace. When I make a grammar or word-choice mistake,
don't interrupt — note it and give me all corrections at the end of every 5 exchanges.
```

**④ 論述句型萃取**

```
From this English Jyotish passage, extract the 10 most reusable sentence patterns
(not vocabulary — sentence-level structures) that I could use to write my own
chart analyses. Show each pattern as a template with slots.
```

---

## 8. 忙的時候：15 分鐘最小劑量版

不要為了保持連續紀錄而做假動作。忙的日子只做這三件，10–15 分鐘：

1. 讀 PVR 英文原文 **1 段**（不是一課，一段）
2. 抄 **1 個**句型進詞庫
3. 把那一段**唸出來一次**

連續性比單日份量重要得多。真的斷了一天，不要補課，也不要重啟計畫，隔天照課表繼續。

---

## 9. 針對你的三個失敗模式（提前擋掉）

**① 系統潔癖 → 花兩週建完美的 Obsidian 詞庫系統，一課沒讀**
你的交接文件寫得極其結構化，這是優點，但同一個傾向用在學語言上會變成拖延。
**規則：詞庫第一天用最陽春的 markdown 條列開始，第 4 週再談要不要優化。**

**② 用「做工具」代替「練語言」→ 開始寫一個英文學習 App**
這對你來說太有吸引力了，而且它感覺像在進步。
**規則：Phase 1 和 2 期間，禁止為了學英文而寫新專案。軌道 2 只能改既有的 vedic-app。**

**③ 只練讀，永遠不開口 → 12 週後閱讀變強、口說原地不動**
這是最可能發生的一個。讀 PVR 原文很舒服（你懂內容），開口很痛苦（會結巴）。人一定會滑向舒服的那邊。
**規則：軌道 3 是唯一不能砍的一軌。寧可某天只做軌道 3，也不要某天砍掉軌道 3。**

---

## 10. 今天就做的三件事

1. **去 vedicastrologer.org 下載 PVR 的 lessons 英文原文**，跟你 Obsidian 裡的《印度占星手冊 1》放在一起，建一個資料夾 `印度占星/EN-original/`
2. **建兩個空白檔案**：`EN/jyotish-discourse.md`、`EN/dev-phrases.md`（就兩行標題，不要設計格式）
3. **下一次開 Claude Code，用英文打第一句話。** 不用寫得好，寫得爛也送出去。

第三件是真正的起點。前兩件是準備工作，第三件是你已經開始了。

---

## 11. 追蹤表

每週日花 3 分鐘填一格。只記做了沒有，不記做得好不好。

| 週次 | 軌道1（天） | 軌道2（天） | 軌道3（天） | 詞庫新增句型 | 本週最大卡點 |
|---|---|---|---|---|---|
| W1 | /7 | /7 | /7 | | |
| W2 | /7 | /7 | /7 | | |
| W3 | /7 | /7 | /7 | | |
| W4 | /7 | /7 | /7 | | ← W4 驗收 |
| W5 | /7 | /7 | /7 | | |
| W6 | /7 | /7 | /7 | | |
| W7 | /7 | /7 | /7 | | |
| W8 | /7 | /7 | /7 | | ← W8 驗收 |
| W9 | /7 | /7 | /7 | | |
| W10 | /7 | /7 | /7 | | |
| W11 | /7 | /7 | /7 | | |
| W12 | /7 | /7 | /7 | | ← W12 驗收 |

任何一軌連續兩週低於 4/7，就是課表訂得太重，往下調，不要硬撐。
