import { NextRequest, NextResponse } from 'next/server';
import { callMiniMax } from '@/lib/minimax';
import { buildAnalysisContext } from '@/lib/vedic/contextBuilder';
import { VEDIC_SYSTEM_PROMPT } from '@/lib/vedic/systemPrompt';

const MINIMAX_MODEL = 'MiniMax-M2.7-highspeed';

const SECTION_PROMPTS: Record<string, string> = {
  identity: `請針對命主的「自我認同」進行深度分析：
- 三腳架分析（Lagna + Sun + Moon 的交互）
- Rahu/Ketu 軸線對身份認同的影響
- Atma Karaka 靈魂課題的具體展開
- 命盤核心格局總結
用繁體中文，語氣像資深占星師跟案主深入解說。`,

  career: `請針對命主的「事業與財富」進行深度分析：
- 第10宮（事業）、第2宮（財富）、第11宮（收益）的分析
- 第10宮宮主的落點和狀態
- Amatya Karaka（AmK）在命盤中的表現
- D-10 分盤的事業方向指引
- A10（Karma Pada）的事業形象
- 最適合的職業方向建議
用繁體中文，具體而不泛泛。`,

  relationship: `請針對命主的「感情與婚姻」進行深度分析：
- 第7宮（配偶）的完整分析，含宮主落點
- Ketu 在第7宮的特殊意義（前世業力）
- D-9 Navamsa 的婚姻指引
- Dara Karaka / Dhatha Karaka 的表現
- A7（伴侶形象）分析
- 婚姻時機與伴侶特質預測
用繁體中文，溫暖但誠實。`,

  health: `請針對命主的「健康」進行深度分析：
- 第6宮（疾病）、第8宮（壽命）的分析
- Dosha 偵測結果的解讀（Manglik、Pitru、Kala Sarpa 等）
- D-30 Trimsamsa 的弱點分析
- Shadbala 弱勢行星對健康的影響
- 具體的健康建議和預防措施
用繁體中文，謹慎負責，提醒就醫。`,

  spiritual: `請針對命主的「靈性修行」進行深度分析：
- 第9宮（法）、第12宮（解脫）的分析
- Ishta Devata 識別（從 D-9 第12宮主推導）
- Palana Devata 與 Dharma Devata
- D-20 Vimsamsa 的靈修方向
- 具體的修持建議（Mantra、崇拜、禁食）
- MKS 行星的靈性功課
用繁體中文，尊重但不迷信。`,

  yearly: `請針對命主的「2025-2030 逐年運勢」進行深度分析：
每一年都必須包含：
1. 當年的 Dasha（大運/中運/小運的具體子期和日期）
2. 當年的 Jupiter/Saturn/Rahu 行運位置（Transit）
3. 年度主題（一句話總結）
4. 機會與挑戰（具體事項）
5. 趨吉避凶建議

特別標注高峰期和轉折點。如果有 Raja Yoga 被觸發的年份，要重點說明。
格式要清晰，每年用獨立段落，包含子期時間表。
用繁體中文。`,

  remedies: `請針對命主提供「完整補救措施」：
分類列出：
A. 行星補救（針對 Shadbala < 1.0 的弱勢行星）
   - Mantra（梵文 + 中文音譯 + 每日持誦次數）
   - 寶石建議（只推薦功能吉星的寶石，絕不推薦功能凶星）
   - 慈善行為
   - 禁食日

B. Dosha 補救（針對偵測到的 Dosha）

C. Ishta Devata 崇拜

D. 健康補救（基於 D-30 弱點盤）

E. 寶石總表（哪些能戴、哪些不能戴、原因）

用繁體中文，實用可行。`,

  houses: `請對命主的十二宮位進行逐宮深度分析：
每個有行星入住的宮位都要深入解讀：
- 行星在該宮的表現（考慮尊貴度、逆行、相位）
- 宮主星的狀態和落點
- 對命主生活的具體影響
- 空宮也要簡述宮主落在哪裡，對該宮事務的影響

重點宮位（1, 3, 4, 7, 8, 9 宮有行星入住）要特別詳細。
用繁體中文。`,

  retrograde: `請對命主的逆行行星進行深度分析（依 PVR Narasimha Rao Lesson 23）：
每顆逆行行星都要分析：
1. 前世渴望（Purvabhava Samskara）是什麼
2. 今生如何表現（非常規的表達方式）
3. Neecha Bhanga 效應（如果落陷+逆行）
4. 對命主日常生活的具體影響
5. 如何善用逆行能量

用繁體中文，深度但不恐嚇。`,
};

export async function POST(req: NextRequest) {
  try {
    if (!process.env.MINIMAX_API_KEY) {
      return NextResponse.json({ error: 'Missing MINIMAX_API_KEY in .env.local' }, { status: 500 });
    }

    const { chart, sectionId } = await req.json();
    if (!chart || !sectionId) {
      return NextResponse.json({ error: 'Missing chart or sectionId' }, { status: 400 });
    }

    const sectionPrompt = SECTION_PROMPTS[sectionId];
    if (!sectionPrompt) {
      return NextResponse.json({ error: `Unknown section: ${sectionId}` }, { status: 400 });
    }

    const context = buildAnalysisContext(chart);

    const text = await callMiniMax({
      model: MINIMAX_MODEL,
      max_tokens: 8000,
      temperature: 0.7,
      messages: [
        { role: 'system', content: VEDIC_SYSTEM_PROMPT },
        {
          role: 'user',
          content: `以下是命主的完整星盤資料（PyJHora 計算，Lahiri Ayanamsa）。

${sectionPrompt}

命盤資料：
${context}`,
        },
      ],
    });

    return NextResponse.json({
      analysis: text,
      sectionId,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Section analysis failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
