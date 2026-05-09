/**
 * Vedic Astrology Context Builder
 * Converts structured chart data into text context for Claude AI analysis.
 */

import type { VedicChartData, VedicHouse } from './types';

type ExtendedChart = VedicChartData & {
  panchanga?: Record<string, unknown>;
  shadbala?: Array<{ label: string; value: string; ratio?: number; status?: string | null }>;
  bhavaBala?: Array<{ label: string; value: string; ratio?: number; status?: string | null }>;
  doshas?: unknown[];
  divisionalCharts?: Record<string, { lagnaSign?: string; houses?: VedicHouse[] }>;
  allDashaPeriods?: Array<{ planet: string; start: string; end: string; level: string; mahaPlanet?: string }>;
  arudhaPadas?: Array<{ code: string; sign: string; meaning: string }>;
  charaKarakas?: Array<{ karaka: string; planet: string }>;
};

function planetLine(p: { name: string; sign: string; degree: number; house: number; nakshatra: string; pada: number; retrograde?: boolean; dignity?: string }): string {
  const parts = [`${p.name} in ${p.sign} ${p.degree.toFixed(1)}° (${p.house}H)`];
  if (p.nakshatra) parts.push(`${p.nakshatra} P${p.pada}`);
  if (p.retrograde) parts.push('℞');
  if (p.dignity) parts.push(`[${p.dignity}]`);
  return parts.join(' · ');
}

export function buildAnalysisContext(chart: ExtendedChart): string {
  const s: string[] = [];

  // 1. Birth data
  s.push('===== BIRTH DATA =====');
  s.push(`Date: ${chart.birthData.date}`);
  s.push(`Time: ${chart.birthData.time}`);
  s.push(`Place: ${chart.birthData.city}, ${chart.birthData.countryCode} (${chart.birthData.latitude}°N, ${chart.birthData.longitude}°E)`);
  s.push(`Ayanamsa: ${chart.ayanamsa}`);
  s.push(`Gender: ${chart.birthData.gender}`);

  // 2. Tripod
  s.push('');
  s.push('===== TRIPOD (Lagna-Sun-Moon) =====');
  s.push(`Lagna: ${chart.lagnaSign}`);
  s.push(`Sun: ${chart.sunSign}`);
  s.push(`Moon: ${chart.moonSign}`);
  if (chart.atmaKaraka) s.push(`Atma Karaka: ${chart.atmaKaraka}`);

  // 3. Planet positions
  s.push('');
  s.push('===== PLANETARY POSITIONS (D-1) =====');
  for (const p of chart.planets) {
    s.push(`  ${planetLine(p)}`);
  }

  // 4. Houses
  s.push('');
  s.push('===== 12 HOUSES =====');
  for (const h of chart.houses) {
    const planets = h.planets.map(p => `${p.name}${p.retrograde ? '℞' : ''}`).join(', ') || '(empty)';
    s.push(`  ${h.house}H ${h.sign}: ${planets}`);
  }

  // 5. Chara Karaka
  if (chart.charaKarakas?.length) {
    s.push('');
    s.push('===== CHARA KARAKA (Jaimini) =====');
    for (const k of chart.charaKarakas) {
      s.push(`  ${k.planet}: ${k.karaka}`);
    }
  }

  // 6. Shadbala
  if (chart.shadbala?.length) {
    s.push('');
    s.push('===== SHADBALA (Planetary Strength) =====');
    for (const m of chart.shadbala) {
      const flag = m.status === 'weak' ? ' ⚠️WEAK' : '';
      s.push(`  ${m.label}: ${m.value}${flag}`);
    }
  }

  // 7. Bhava Bala
  if (chart.bhavaBala?.length) {
    s.push('');
    s.push('===== BHAVA BALA (House Strength) =====');
    for (const m of chart.bhavaBala) {
      s.push(`  ${m.label}: ${m.value}`);
    }
  }

  // 8. Dosha
  if (chart.doshas?.length) {
    s.push('');
    s.push('===== DOSHA DETECTION =====');
    for (const d of chart.doshas) {
      s.push(`  ${JSON.stringify(d).substring(0, 300)}`);
    }
  }

  // 9. Yogas
  if (chart.yogas?.length) {
    s.push('');
    s.push('===== RAJA YOGA =====');
    for (const y of chart.yogas) {
      s.push(`  ${y.name}: ${y.summary}`);
    }
  }

  // 10. Dasha
  if (chart.currentDasha?.length) {
    s.push('');
    s.push('===== CURRENT DASHA =====');
    for (const d of chart.currentDasha) {
      const maha = (d as { mahaPlanet?: string }).mahaPlanet;
      s.push(`  [${d.level}] ${maha ? maha + '/' : ''}${d.planet}: ${d.start} to ${d.end}`);
    }
  }

  // Maha Dasha timeline
  if (chart.allDashaPeriods?.length) {
    const mahas = chart.allDashaPeriods.filter(d => d.level === 'maha');
    if (mahas.length) {
      s.push('');
      s.push('===== MAHA DASHA TIMELINE =====');
      for (const d of mahas) {
        s.push(`  ${d.planet}: ${d.start} to ${d.end}`);
      }
    }
  }

  // 11. Divisional charts
  if (chart.divisionalCharts) {
    s.push('');
    s.push('===== DIVISIONAL CHARTS =====');
    for (const [key, dc] of Object.entries(chart.divisionalCharts)) {
      const planets = dc.houses?.flatMap(h => h.planets.map(p => `${p.name}→${h.sign}`)).join(', ') || '';
      s.push(`  ${key}: Lagna=${dc.lagnaSign || '?'} ${planets ? '| ' + planets : ''}`);
    }
  }

  // 12. Arudha Pada
  if (chart.arudhaPadas?.length) {
    s.push('');
    s.push('===== ARUDHA PADAS =====');
    for (const a of chart.arudhaPadas) {
      s.push(`  ${a.code}: ${a.sign} (${a.meaning})`);
    }
  }

  // 13. Retrograde planets
  const retrogrades = chart.planets.filter(p => p.retrograde);
  if (retrogrades.length) {
    s.push('');
    s.push('===== RETROGRADE PLANETS =====');
    for (const p of retrogrades) {
      s.push(`  ${p.name}℞ in ${p.sign} ${p.house}H`);
    }
  }

  return s.join('\n');
}

export function buildChatContext(chart: ExtendedChart, reportSummary: string): string {
  const lines: string[] = [];
  lines.push('【命盤摘要】');
  lines.push(`Lagna: ${chart.lagnaSign} | Sun: ${chart.sunSign} | Moon: ${chart.moonSign}`);
  if (chart.atmaKaraka) lines.push(`Atma Karaka: ${chart.atmaKaraka}`);

  if (chart.currentDasha?.length) {
    const parts = chart.currentDasha.map(d => {
      const maha = (d as { mahaPlanet?: string }).mahaPlanet;
      return maha ? `${maha}/${d.planet}` : `${d.planet} ${d.level}`;
    });
    lines.push(`Current Dasha: ${parts.join(', ')}`);
  }

  if (chart.yogas?.length) {
    lines.push(`Yogas: ${chart.yogas.map(y => y.name).join(', ')}`);
  }

  lines.push('');
  lines.push('【分析報告摘要】');
  lines.push(reportSummary.substring(0, 3000));

  return lines.join('\n');
}
