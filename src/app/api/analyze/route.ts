import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { buildAnalysisContext } from '@/lib/vedic/contextBuilder';
import { VEDIC_SYSTEM_PROMPT } from '@/lib/vedic/systemPrompt';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY || '' });

export async function POST(req: NextRequest) {
  try {
    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json({ error: 'Missing ANTHROPIC_API_KEY in .env.local' }, { status: 500 });
    }

    const { chart } = await req.json();
    if (!chart) {
      return NextResponse.json({ error: 'Missing chart data' }, { status: 400 });
    }

    const context = buildAnalysisContext(chart);

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 12000,
      system: VEDIC_SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `以下是命主的完整星盤資料（由 PyJHora 計算，Lahiri Ayanamsa）。

請根據這些資料，撰寫一份**完整的深度吠陀占星分析報告**。

報告要求：
- 使用繁體中文，Sanskrit 術語保留並加中文註解
- 每個 Section 都要有**深度敘述性分析**，不是只列數據
- 語氣像一位資深占星師在跟案主深入解說，溫暖但專業
- 引用 PVR Narasimha Rao 的教學方法論
- 每個宮位、每顆重要行星都要有具體的解讀，不要泛泛而談
- 逐年預測要像之前的報告一樣，寫出每年的 Dasha 子期、Transit 交叉、具體主題

報告結構（18 個 Section，每個都要寫）：

## 1. Panchanga 曆法五要素
解讀出生時間的五大時間質地：Tithi、Nakshatra、Yoga、Karana、Vara 的含義和影響。

## 2. 本命盤概覽 Rasi Chart D-1
三腳架分析（Lagna + Sun + Moon），整體命盤格局的核心敘述。

## 3. 十二宮位深度分析 Bhava Analysis
每個有行星入住的宮位都要深入解讀：行星在該宮的表現、宮主的狀態、對命主的具體影響。空宮可以簡述宮主落在哪裡。

## 4. 變動指標星 Chara Karaka
每個 Karaka 的含義和在命盤中的具體表現。Atma Karaka 要重點展開。

## 5. 死亡指標位置 MKS Analysis
哪些行星落入 MKS，具體影響是什麼，如何化解。

## 6. 逆行分析 Retrograde Analysis
每顆逆行行星的前世慾望解讀（依 PVR Lesson 23）。

## 7. 六重行星強度 Shadbala
最強和最弱的行星，對人生的影響。

## 8. 宮位強度 Bhava Bala
最強和最弱的宮位，人生哪些領域最有優勢。

## 9. 缺陷偵測 Dosha Detection
偵測到的 Dosha（Manglik、Pitru、Kala Sarpa 等），具體影響和嚴重程度。

## 10. 皇家組合 Raja Yoga
每個 Yoga 的組成行星、形成條件、具體影響和觸發時機。

## 11. 分盤解讀 Divisional Charts
D-9（婚姻/靈魂）、D-10（事業）、D-20（靈修）等重要分盤的解讀。

## 12. 虛象宮位 Arudha Pada
AL（外在形象）、A7（伴侶形象）、A10（事業形象）等重要 Pada 的解讀。

## 13. 守護神 Ishta Devata
從 D-9 識別 Ishta Devata、Palana Devata、Dharma Devata，推薦修持方式。

## 14. 2025-2030 逐年預測 Yearly Predictions
每一年都要寫：Dasha 主星/子星、該年 Transit 位置、年度主題、具體機會和挑戰。2029-2030 如果是高峰期要特別標注。

## 15. 行星大運 Vimsottari Dasha
當前 Maha Dasha → Antar Dasha 的詳細解讀，未來重要轉換點。

## 16. 補救措施 Expanded Remedies
分類：行星補救（Mantra + 寶石 + 慈善）、Dosha 補救、Ishta Devata 崇拜、健康建議、寶石總表。

## 17. 土星行運 Sade Sati
判斷當前是否在 Sade Sati，如果是，哪個階段，影響和對策。

## 18. 行運分析 Transit Analysis
2025-2026 木星、土星、Rahu/Ketu 的行運位置和影響。

---

命盤資料：
${context}`,
        },
      ],
    });

    const text = message.content[0].type === 'text' ? message.content[0].text : '';

    return NextResponse.json({
      analysis: text,
      usage: message.usage,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Analysis failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
