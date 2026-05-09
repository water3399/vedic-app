import { WATER_FULL_REPORT } from './fullReportMock';
import type { Locale } from '../i18n';
import type { BirthData, ReportCard, ReportMetric, VedicAiSections, VedicChartData, VedicFullReport, VedicHouse, VedicReportSection } from './types';

type ExtendedVedicChartData = VedicChartData & {
  panchanga?: Record<string, unknown>;
  shadbala?: ReportMetric[];
  bhavaBala?: ReportMetric[];
  doshas?: unknown[];
  divisionalCharts?: Record<string, { lagnaSign?: string; houses?: VedicHouse[] }>;
  allDashaPeriods?: ReportDashaPeriod[];
  arudhaPadas?: Array<{ code: string; sign: string; meaning: string }>;
  charaKarakas?: Array<{ karaka: string; planet: string }>;
  raw?: { info?: string };
};

type ReportDashaPeriod = {
  planet: string;
  start: string;
  end: string;
  level: string;
  mahaPlanet?: string;
};

const HOUSE_THEMES = [
  '自我、身體、生命方向',
  '財富、語言、家庭資源',
  '學習、表達、手足與勇氣',
  '內在安全、母親、居所',
  '創造力、子女、智慧與功德',
  '健康、服務、競爭與障礙',
  '婚姻、合作、公開關係',
  '轉化、壽元、共同資源',
  '信念、導師、遠行與法',
  '事業、名聲、責任與行動',
  '收益、社群、願望與網絡',
  '退隱、靈修、損耗與解脫',
];

function stripHtml(value: string): string {
  return value
    .replace(/<br\s*\/?>(\s*)/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(value: string, max = 180): string {
  return value.length > max ? `${value.slice(0, max)}...` : value;
}

function parseMaybeJson(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) return value;

  try {
    return JSON.parse(trimmed);
  } catch {
    return value;
  }
}

function fmt(value: unknown, fallback = '待後端補齊'): string {
  if (value === null || value === undefined || value === '') return fallback;
  if (Array.isArray(value)) return value.map((item) => fmt(item, '')).filter(Boolean).join('、') || fallback;
  if (typeof value === 'object') return Object.entries(value as Record<string, unknown>)
    .map(([key, item]) => `${key}: ${fmt(item, '')}`)
    .join('；');
  return stripHtml(String(value));
}

function planetNames(house?: VedicHouse): string {
  if (!house?.planets?.length) return '—';
  return house.planets.map((p) => `${p.name}${p.retrograde ? '℞' : ''}`).join(', ');
}

function houseByNumber(chart: VedicChartData, house: number): VedicHouse | undefined {
  return chart.houses.find((item) => item.house === house);
}

function strongest(metrics: ReportMetric[] = []): ReportMetric | undefined {
  return [...metrics].sort((a, b) => Number(b.ratio || 0) - Number(a.ratio || 0))[0];
}

function weakest(metrics: ReportMetric[] = []): ReportMetric | undefined {
  return [...metrics].sort((a, b) => Number(a.ratio || 0) - Number(b.ratio || 0))[0];
}

function buildBirthLine(birthData: BirthData, ayanamsa: string): string {
  return `${birthData.date} · ${birthData.time} · ${birthData.city}, ${birthData.countryCode} · ${ayanamsa}`;
}

function panchangaRows(panchanga?: Record<string, unknown>): string[][] {
  if (!panchanga || Object.keys(panchanga).length === 0) {
    return [['Panchanga', '後端暫無格式化資料', '等待 Claude 格式化 PyJHora calendar dict']];
  }

  return Object.entries(panchanga)
    .slice(0, 10)
    .map(([key, value]) => [key, fmt(value, '—'), 'PyJHora']);
}

function houseRows(chart: VedicChartData): string[][] {
  return chart.houses.map((house) => [
    `${house.house}`,
    house.sign,
    planetNames(house),
    HOUSE_THEMES[house.house - 1] || '—',
  ]);
}

function planetRows(chart: VedicChartData): string[][] {
  return chart.planets.map((planet) => [
    planet.name,
    planet.sign || '—',
    `${planet.house}`,
    planet.degree ? `${planet.degree.toFixed(2)}°` : '待補',
    planet.nakshatra || '待補',
    planet.retrograde ? '逆行' : '順行',
  ]);
}

function retrogradeCards(chart: VedicChartData): ReportCard[] {
  const retrogrades = chart.planets.filter((planet) => planet.retrograde);
  if (!retrogrades.length) {
    return [{ title: '未偵測到逆行行星', status: 'good', body: '後端目前沒有標示逆行行星，或此盤逆行壓力較低。' }];
  }

  return retrogrades.map((planet) => ({
    title: `${planet.name}℞ in ${planet.sign}`,
    status: 'accent',
    body: `${planet.name} 逆行，表示這顆行星的議題更內化、反覆，需要透過經驗修正後才會穩定外顯。`,
  }));
}

function doshaCards(doshas?: unknown[]): ReportCard[] {
  if (!doshas?.length) {
    return [{ title: '未偵測到主要 Dosha', status: 'good', body: '目前後端沒有回傳明確 Dosha。若 Claude 後續結構化，可在此呈現細項。' }];
  }

  const first = parseMaybeJson(doshas[0]);
  if (first && typeof first === 'object' && !Array.isArray(first)) {
    return Object.entries(first as Record<string, unknown>).map(([name, raw]) => {
      const body = fmt(raw, '後端回傳一筆 Dosha 訊號。');
      const lowered = body.toLowerCase();
      const hasDosha = !lowered.includes('there is no') && (
        lowered.includes('there is ') ||
        lowered.includes('is present') ||
        lowered.includes('dosha is created') ||
        lowered.includes('following reasons')
      );
      return {
        title: name,
        status: hasDosha ? 'warn' : 'good',
        body: hasDosha ? truncate(body, 220) : '未偵測到此項 Dosha。',
      };
    });
  }

  return doshas.slice(0, 6).map((dosha, index) => ({
    title: `Dosha ${index + 1}`,
    status: 'warn',
    body: truncate(fmt(parseMaybeJson(dosha), '後端回傳一筆 Dosha 訊號。'), 220),
  }));
}

function yogaCards(chart: VedicChartData): ReportCard[] {
  if (!chart.yogas.length) {
    return [{ title: 'Yoga 資料待補', status: 'neutral', body: 'Claude 交接中標註 Raja Yoga parser 尚待修正。此區會在後端補齊後自動顯示。' }];
  }

  return chart.yogas.map((yoga) => ({
    title: yoga.name,
    status: yoga.strength === 'strong' ? 'accent' : 'neutral',
    body: yoga.summary || '後端已偵測到此 Yoga，詳細解讀待 AI 補文。',
  }));
}

function divisionalCards(divisionalCharts?: ExtendedVedicChartData['divisionalCharts']): ReportCard[] {
  if (!divisionalCharts || Object.keys(divisionalCharts).length === 0) {
    return [{ title: '分盤資料待補', body: '目前沒有收到 divisionalCharts。' }];
  }

  return Object.entries(divisionalCharts).map(([key, chart]) => ({
    title: key,
    subtitle: chart?.lagnaSign ? `${chart.lagnaSign} Lagna` : undefined,
    status: 'accent',
    body: `${key} 已回傳 ${chart?.houses?.length || 0} 宮資料，可用於婚姻、事業、靈修、教育、弱點與前世業力等細項分析。`,
  }));
}

function dashaRows(chart: ExtendedVedicChartData): string[][] {
  const periods: ReportDashaPeriod[] = chart.allDashaPeriods?.length ? chart.allDashaPeriods : chart.currentDasha;
  if (!periods.length) return [['Dasha', '待補', '待補', '待補', 'Claude 正在修正 Vimsottari 參數格式']];

  return periods.slice(0, 18).map((period) => [
    period.mahaPlanet || (period.level === 'maha' ? period.planet : '—'),
    period.planet,
    period.start,
    period.end || '—',
    period.level,
  ]);
}

function currentDashaText(chart: ExtendedVedicChartData): string {
  if (!chart.currentDasha.length) return '目前後端沒有回傳當前 Dasha。';
  return chart.currentDasha
    .map((period) => {
      const reportPeriod = period as ReportDashaPeriod;
      return reportPeriod.mahaPlanet ? `${reportPeriod.mahaPlanet}/${period.planet}` : `${period.planet} ${period.level}`;
    })
    .join('、');
}

function charaKarakaRows(chart: ExtendedVedicChartData): string[][] {
  if (chart.charaKarakas?.length) {
    return chart.charaKarakas.map((item) => [
      item.karaka,
      item.planet,
      item.karaka === 'Atma Karaka' ? '靈魂核心課題' : 'Jaimini 變動指標',
    ]);
  }

  return [['Atma Karaka', chart.atmaKaraka || '待補', chart.atmaKaraka ? '後端已提供' : '待修']];
}

function arudhaRows(chart: ExtendedVedicChartData): string[][] {
  if (chart.arudhaPadas?.length) {
    return chart.arudhaPadas.map((pada) => [pada.code, pada.sign || '待補', pada.meaning]);
  }

  return [
    ['AL', '待補', '需後端計算'],
    ['A7', '待補', '需後端計算'],
    ['A10', '待補', '需後端計算'],
    ['UL', '待補', '需後端計算'],
  ];
}

const MKS_RULES: Record<string, number> = {
  Sun: 12,
  Moon: 8,
  Mars: 7,
  Mercury: 4,
  Jupiter: 3,
  Venus: 6,
  Saturn: 1,
  Rahu: 9,
};

function mksCards(chart: VedicChartData): ReportCard[] {
  const matches = chart.planets.filter((planet) => MKS_RULES[planet.name] === planet.house);

  if (!matches.length) {
    return [{ title: '未觸發主要 MKS', status: 'good', body: '依目前前端規則表，未看到主要行星落入 Marana Karaka Sthana。' }];
  }

  return matches.map((planet) => ({
    title: `${planet.name} in ${planet.house}H`,
    status: 'warn',
    body: `${planet.name} 落入第 ${planet.house} 宮 MKS。這是前端依公開規則推導的初步訊號，適合交給 AI 或老師做進一步判讀。`,
  }));
}

function textCard(title: string, body?: string, status: ReportCard['status'] = 'accent'): ReportCard[] | undefined {
  if (!body) return undefined;
  return [{ title, status, body }];
}

function yearlyCards(predictions?: VedicAiSections['yearly_predictions']): ReportCard[] | undefined {
  if (!predictions?.length) return undefined;
  return predictions.map((item) => ({
    title: `${item.year} ${item.theme}`,
    status: 'accent',
    body: item.details,
  }));
}

function remedyCards(remedies?: VedicAiSections['remedies']): ReportCard[] | undefined {
  if (!remedies) return undefined;

  const groups: Array<[string, string[] | undefined, ReportCard['status']]> = [
    ['Mantra', remedies.mantras, 'accent'],
    ['Gemstones', remedies.gemstones, 'warn'],
    ['Charity', remedies.charity, 'neutral'],
    ['Fasting', remedies.fasting, 'neutral'],
  ];

  return groups
    .filter(([, items]) => items?.length)
    .map(([title, items, status]) => ({
      title,
      status,
      body: items!.join('、'),
    }));
}

function transitCards(transit?: VedicAiSections['transit']): ReportCard[] | undefined {
  if (!transit) return undefined;
  const cards: ReportCard[] = [];

  if (transit.jupiter) {
    cards.push({
      title: `Jupiter ${transit.jupiter.sign || ''}${transit.jupiter.house ? ` / ${transit.jupiter.house}H` : ''}`,
      status: 'accent',
      body: transit.jupiter.interpretation || 'AI 已回傳 Jupiter 行運訊號。',
    });
  }
  if (transit.saturn) {
    cards.push({
      title: `Saturn ${transit.saturn.sign || ''}${transit.saturn.house ? ` / ${transit.saturn.house}H` : ''}`,
      status: 'neutral',
      body: transit.saturn.interpretation || 'AI 已回傳 Saturn 行運訊號。',
    });
  }
  if (transit.rahu_ketu) {
    cards.push({
      title: `Rahu ${transit.rahu_ketu.rahu_sign || ''} / Ketu ${transit.rahu_ketu.ketu_sign || ''}`,
      status: 'warn',
      body: transit.rahu_ketu.interpretation || 'AI 已回傳 Rahu/Ketu 行運訊號。',
    });
  }

  return cards.length ? cards : undefined;
}

export function summarizeFullReport(report: VedicFullReport): string {
  return report.sections
    .map((section) => {
      const cards = section.cards?.map((card) => `${card.title}: ${card.body}`).join('\n') || '';
      return `Section ${section.index} ${section.title}\n${section.summary}${cards ? `\n${cards}` : ''}`;
    })
    .join('\n\n')
    .slice(0, 6000);
}

function makeSection(section: VedicReportSection): VedicReportSection {
  return section;
}

const SIMPLIFIED_MAP: Record<string, string> = {
  體: '体', 靈: '灵', 圖: '图', 國: '国', 時: '时', 資: '资', 訊: '讯', 線: '线', 覺: '觉', 見: '见',
  後: '后', 顯: '显', 區: '区', 這: '这', 會: '会', 個: '个', 來: '来', 對: '对', 點: '点', 應: '应',
  強: '强', 弱: '弱', 檢: '检', 測: '测', 項: '项', 寫: '写', 語: '语', 學: '学', 習: '习', 與: '与',
  門: '门', 開: '开', 關: '关', 實: '实', 盤: '盘', 宮: '宫', 運: '运', 補: '补', 齊: '齐', 待: '待',
  曆: '历', 要: '要', 素: '素', 本: '本', 命: '命', 分: '分', 析: '析', 變: '变', 動: '动', 指: '指',
  標: '标', 死: '死', 亡: '亡', 位: '位', 逆: '逆', 行: '行', 六: '六', 重: '重', 星: '星', 度: '度',
  缺: '缺', 陷: '陷', 偵: '侦', 皇: '皇', 組: '组', 合: '合', 虛: '虚', 象: '象', 守: '守', 護: '护',
  神: '神', 年: '年', 預: '预', 措: '措', 施: '施', 土: '土', 查: '查', 綜: '综', 構: '构',
  質: '质', 類: '类', 療: '疗', 淨: '净', 觸: '触', 發: '发', 順: '顺', 維: '维', 繫: '系',
};

function toSimplifiedText(value: string): string {
  return value.replace(/[\u4e00-\u9fff]/g, (char) => SIMPLIFIED_MAP[char] || char);
}

function localizeReport(report: VedicFullReport, locale: Locale): VedicFullReport {
  if (locale !== 'zh-Hans') return report;

  return {
    nativeName: report.nativeName,
    birthLine: toSimplifiedText(report.birthLine),
    sections: report.sections.map((section) => ({
      ...section,
      title: toSimplifiedText(section.title),
      summary: toSimplifiedText(section.summary),
      table: section.table
        ? {
            headers: section.table.headers.map(toSimplifiedText),
            rows: section.table.rows.map((row) => row.map(toSimplifiedText)),
          }
        : undefined,
      metrics: section.metrics?.map((metric) => ({ ...metric, label: toSimplifiedText(metric.label), status: metric.status ? toSimplifiedText(metric.status) : metric.status })),
      cards: section.cards?.map((card) => ({
        ...card,
        title: toSimplifiedText(card.title),
        subtitle: card.subtitle ? toSimplifiedText(card.subtitle) : undefined,
        body: toSimplifiedText(card.body),
        items: card.items?.map(toSimplifiedText),
      })),
    })),
  };
}

export function buildFullReport(chart: ExtendedVedicChartData, locale: Locale = 'zh-Hant', aiSections?: VedicAiSections): VedicFullReport {
  if (chart.source === 'mock') return localizeReport(WATER_FULL_REPORT, locale);

  const shadbala = chart.shadbala || [];
  const bhavaBala = chart.bhavaBala || [];
  const strongestPlanet = strongest(shadbala);
  const weakestPlanet = weakest(shadbala);
  const strongestHouse = strongest(bhavaBala);
  const weakestHouse = weakest(bhavaBala);
  const retrogrades = chart.planets.filter((planet) => planet.retrograde);
  const ninthHouse = houseByNumber(chart, 9);
  const tenthHouse = houseByNumber(chart, 10);

  const sections: VedicReportSection[] = [
    makeSection({
      id: 'panchanga',
      index: 1,
      title: '曆法五要素',
      englishTitle: 'Panchanga',
      icon: '☽',
      summary: '此區直接讀取 PyJHora Panchanga。後端目前回傳原始 calendar dict，前端先以表格保留全部可用訊息。',
      table: { headers: ['要素', '值', '來源'], rows: panchangaRows(chart.panchanga) },
    }),
    makeSection({
      id: 'rasi',
      index: 2,
      title: '本命盤',
      englishTitle: 'Rasi Chart D-1',
      icon: '☉',
      summary: `${chart.lagnaSign} 上升，月亮在 ${chart.moonSign || '待補'}，太陽在 ${chart.sunSign || '待補'}。此區使用後端真實 D-1 宮位與行星分佈。`,
      table: { headers: ['行星', '星座', '宮位', '度數', '星宿', '狀態'], rows: planetRows(chart) },
    }),
    makeSection({
      id: 'houses',
      index: 3,
      title: '十二宮分析',
      englishTitle: 'House Analysis',
      icon: '⌂',
      summary: aiSections?.houses_interpretation || `第 9 宮為 ${ninthHouse?.sign || '待補'}，第 10 宮為 ${tenthHouse?.sign || '待補'}。宮位表已接入 PyJHora 真實資料，文字解讀之後可由 AI 補強。`,
      table: { headers: ['宮位', '星座', '入住行星', '主題'], rows: houseRows(chart) },
    }),
    makeSection({
      id: 'karaka',
      index: 4,
      title: '變動指標星',
      englishTitle: 'Chara Karaka',
      icon: '♛',
      summary: chart.atmaKaraka ? `Atma Karaka 為 ${chart.atmaKaraka}。後端已從 PyJHora info 解析出 Jaimini Chara Karaka，可直接進入靈魂課題與角色分工判讀。` : 'Atma Karaka 尚待 Claude 從 PyJHora info 中 parse；目前先保留 section 位置。',
      table: { headers: ['Karaka', '行星', '含義'], rows: charaKarakaRows(chart) },
    }),
    makeSection({
      id: 'mks',
      index: 5,
      title: '死亡指標位置',
      englishTitle: 'Marana Karaka Sthana',
      icon: '⚠',
      summary: aiSections?.mks_interpretation || 'MKS 目前由前端依行星落宮與公開規則做初步推導。這一段屬於輔助訊號，後續仍適合交給 AI 或老師校正。',
      cards: mksCards(chart),
    }),
    makeSection({
      id: 'retrograde',
      index: 6,
      title: '逆行分析',
      englishTitle: 'Retrograde Analysis',
      icon: '℞',
      summary: aiSections?.retrograde_interpretation || (retrogrades.length ? `偵測到 ${retrogrades.map((p) => `${p.name}℞`).join('、')}。逆行行星代表更內化、反覆與前世延續的願望。` : '此盤目前未收到逆行行星標記。'),
      cards: retrogradeCards(chart),
    }),
    makeSection({
      id: 'shadbala',
      index: 7,
      title: '六重行星強度',
      englishTitle: 'Shadbala',
      icon: '▰',
      summary: shadbala.length ? `最強行星為 ${strongestPlanet?.label}，較弱行星為 ${weakestPlanet?.label}。此區已接後端真實 Shadbala metrics。` : 'Shadbala 尚未回傳。',
      metrics: shadbala.length ? shadbala : WATER_FULL_REPORT.sections.find((s) => s.id === 'shadbala')?.metrics,
    }),
    makeSection({
      id: 'bhava-bala',
      index: 8,
      title: '宮位強度',
      englishTitle: 'Bhava Bala',
      icon: '▣',
      summary: bhavaBala.length ? `最強宮位為 ${strongestHouse?.label}，最弱宮位為 ${weakestHouse?.label}。此區已接後端真實 Bhava Bala metrics。` : 'Bhava Bala 尚未回傳。',
      metrics: bhavaBala.length ? bhavaBala : WATER_FULL_REPORT.sections.find((s) => s.id === 'bhava-bala')?.metrics,
    }),
    makeSection({
      id: 'dosha',
      index: 9,
      title: '缺陷偵測',
      englishTitle: 'Dosha Detection',
      icon: '◇',
      summary: chart.doshas?.length ? `後端回傳 ${chart.doshas.length} 筆 Dosha 訊號，前端先保留原始內容，等待進一步結構化。` : '目前沒有明確 Dosha 訊號。',
      cards: doshaCards(chart.doshas),
    }),
    makeSection({
      id: 'raja-yoga',
      index: 10,
      title: '皇家組合',
      englishTitle: 'Raja Yoga',
      icon: '✦',
      summary: chart.yogas.length ? `後端偵測到 ${chart.yogas.length} 個 Yoga。` : 'Raja Yoga parser 尚待 Claude 修正；此區會自動吃後端 yogas。',
      cards: yogaCards(chart),
    }),
    makeSection({
      id: 'varga',
      index: 11,
      title: '分盤',
      englishTitle: 'Divisional Charts',
      icon: '✧',
      summary: chart.divisionalCharts ? `後端已回傳 ${Object.keys(chart.divisionalCharts).join('、')}。` : '分盤資料尚未回傳。',
      cards: divisionalCards(chart.divisionalCharts),
    }),
    makeSection({
      id: 'arudha',
      index: 12,
      title: '虛象宮位',
      englishTitle: 'Arudha Pada',
      icon: '☌',
      summary: chart.arudhaPadas?.length ? `後端已回傳 ${chart.arudhaPadas.length} 個 Arudha Pada，可用來看外在形象、財富投射、伴侶形象與事業形象。` : 'Arudha Pada 仍待後端新增。此區保留為之後呈現 AL、A7、A10、UL 等社會投射與外在形象。',
      table: { headers: ['Pada', 'Sign', '含義'], rows: arudhaRows(chart) },
    }),
    makeSection({
      id: 'ishta',
      index: 13,
      title: '守護神',
      englishTitle: 'Ishta Devata',
      icon: 'ॐ',
      summary: aiSections?.ishta_devata?.interpretation || 'Ishta Devata 需要 D-9 與 AI 綜合判讀。前端已保留位置，待 AI contextBuilder 接入。',
      cards: aiSections?.ishta_devata
        ? [
            { title: aiSections.ishta_devata.deity || 'Ishta Devata', status: 'accent', body: aiSections.ishta_devata.mantra || 'AI 已生成守護神訊號。' },
          ]
        : [{ title: 'Ishta Devata 待 AI 生成', status: 'accent', body: '建議由 D-9 第 12 宮主與 Karakamsa 結構推導，再讓 AI 生成修持建議。' }],
    }),
    makeSection({
      id: 'yearly',
      index: 14,
      title: '年度預測',
      englishTitle: 'Yearly Predictions',
      icon: '◷',
      summary: aiSections?.yearly_predictions?.length ? 'AI 已依 Dasha、Transit 與本命盤交叉生成年度主題。' : '年度預測需要 Dasha、Transit 與 AI 交叉分析。等 Dasha 修好後此區會更完整。',
      cards: yearlyCards(aiSections?.yearly_predictions) || [{ title: '年度預測待 AI 生成', body: '目前先保留 2025-2030 的報告入口，避免前端結構之後再大改。' }],
    }),
    makeSection({
      id: 'dasha',
      index: 15,
      title: '行星大運',
      englishTitle: 'Vimsottari Dasha',
      icon: '☊',
      summary: chart.allDashaPeriods?.length || chart.currentDasha.length ? `當前 Dasha：${currentDashaText(chart)}。後端已回傳 Maha / Antar 時間線，可直接顯示。` : 'Claude 交接標註 Dasha 目前回傳空，正在修參數格式。',
      table: { headers: ['Maha', '行星', '開始', '結束', '層級'], rows: dashaRows(chart) },
    }),
    makeSection({
      id: 'remedies',
      index: 16,
      title: '補救措施',
      englishTitle: 'Expanded Remedies',
      icon: '✺',
      summary: aiSections?.remedies ? 'AI 已綜合 Shadbala、Dosha、Dasha 與守護神訊號生成補救建議。' : '補救措施需由 AI 綜合 Shadbala、Dosha、Dasha 與守護神訊號生成。前端先列出可用依據。',
      cards: remedyCards(aiSections?.remedies) || [
        { title: '弱勢行星', status: 'warn', body: weakestPlanet ? `${weakestPlanet.label} 的 Shadbala ratio 較低，可作為補救候選。` : '等待 Shadbala 資料。' },
        { title: 'Dosha 依據', body: chart.doshas?.length ? `目前有 ${chart.doshas.length} 筆 Dosha 訊號。` : '目前沒有明確 Dosha。' },
      ],
    }),
    makeSection({
      id: 'sade-sati',
      index: 17,
      title: '土星行運檢查',
      englishTitle: 'Sade Sati',
      icon: '♄',
      summary: aiSections?.sade_sati?.interpretation || `Moon sign 為 ${chart.moonSign || '待補'}。Sade Sati 需要 Transit engine 補齊後才能正式判斷。`,
      cards: aiSections?.sade_sati
        ? [{ title: aiSections.sade_sati.active ? 'Sade Sati 作用中' : 'No Sade Sati', subtitle: aiSections.sade_sati.phase, status: aiSections.sade_sati.active ? 'warn' : 'good', body: aiSections.sade_sati.interpretation || 'AI 已完成 Sade Sati 判斷。' }]
        : [{ title: 'Sade Sati 待行運資料', status: 'neutral', body: '目前前端先保留月亮星座與 section 位置，等待後端提供 Saturn transit。' }],
    }),
    makeSection({
      id: 'transit',
      index: 18,
      title: '行運分析',
      englishTitle: 'Transit Analysis',
      icon: '☍',
      summary: aiSections?.transit ? 'AI 已生成當前 Jupiter、Saturn、Rahu/Ketu 行運重點。' : 'Transit Analysis 需要當前年份的 Jupiter、Saturn、Rahu/Ketu 行運資料。此區待 Claude 後端或 AI 生成。',
      cards: transitCards(aiSections?.transit),
      table: aiSections?.transit ? undefined : { headers: ['行運項目', '狀態', '說明'], rows: [['Jupiter', '待補', '需後端 transit'], ['Saturn', '待補', '需後端 transit'], ['Rahu/Ketu', '待補', '需後端 transit']] },
    }),
  ];

  return localizeReport({
    nativeName: chart.birthData.name || '未命名命盤',
    birthLine: buildBirthLine(chart.birthData, chart.ayanamsa),
    sections,
  }, locale);
}
