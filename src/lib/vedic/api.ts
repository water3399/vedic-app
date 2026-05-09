import { buildMockChart } from './mockData';
import type { Locale } from '../i18n';
import type { BirthData, VedicChartData } from './types';

const API_BASE = process.env.NEXT_PUBLIC_VEDIC_API_URL;

export async function calculateChart(birthData: BirthData): Promise<VedicChartData> {
  if (!API_BASE) {
    return buildMockChart(birthData);
  }

  const response = await fetch(`${API_BASE}/calculate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      date: birthData.date,
      time: birthData.time,
      place: `${birthData.city},${birthData.countryCode}`,
      lat: birthData.latitude,
      lng: birthData.longitude,
      tz: birthData.timezone,
      timezone_id: birthData.timeZoneId,
      gender: birthData.gender,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Chart calculation failed');
  }

  return response.json() as Promise<VedicChartData>;
}

export function buildMockAnalysis(chart: VedicChartData, locale: Locale = 'zh-Hant'): string {
  const maha = chart.currentDasha.find((d) => d.level === 'maha')?.planet || 'Rahu';
  const antar = chart.currentDasha.find((d) => d.level === 'antar')?.planet || 'Mercury';

  if (locale === 'zh-Hans') {
    return [
      `上升落在 ${chart.lagnaSign}，太阳在 ${chart.sunSign}，月亮在 ${chart.moonSign}。这三点构成解读的主轴：身体进入世界的方式、意识光源，以及内在情绪节律。`,
      `灵魂指示星为 ${chart.atmaKaraka}。这通常提示此生需要把行动力、欲望与决断力炼成更清明的方向感。`,
      `当前运行 ${maha} 大运、${antar} 中运。这个时期会强化探索、语言、系统、异地网络与心智弹性。`,
      '正式后端接上后，AI 会进一步纳入 D-1、D-9、D-10、Shadbala、Yoga、Dosha 与 Vimsottari Dasha，形成完整解读。',
    ].join('\n\n');
  }

  return [
    `上升落在 ${chart.lagnaSign}，太陽在 ${chart.sunSign}，月亮在 ${chart.moonSign}。這三點構成解讀的主軸：身體進入世界的方式、意識光源，以及內在情緒節律。`,
    `靈魂指示星為 ${chart.atmaKaraka}。這通常提示此生需要把行動力、欲望與決斷力煉成更清明的方向感。`,
    `當前運行 ${maha} 大運、${antar} 中運。這個時期會強化探索、語言、系統、異地網絡與心智彈性。`,
    '正式後端接上後，AI 會進一步納入 D-1、D-9、D-10、Shadbala、Yoga、Dosha 與 Vimsottari Dasha，形成完整解讀。',
  ].join('\n\n');
}
