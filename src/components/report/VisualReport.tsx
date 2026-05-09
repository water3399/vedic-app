'use client';

import type { VedicChartData, VedicHouse } from '@/lib/vedic/types';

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

const PLANET_COLORS: Record<string, string> = {
  Sun: '#f97316', Moon: '#94a3b8', Mars: '#ef4444', Mercury: '#22c55e',
  Jupiter: '#eab308', Venus: '#f0f0f0', Saturn: '#6366f1', Rahu: '#38bdf8', Ketu: '#9ca3af',
};
const PLANET_SYMBOLS: Record<string, string> = {
  Sun: '☉', Moon: '☾', Mars: '♂', Mercury: '☿', Jupiter: '♃', Venus: '♀', Saturn: '♄', Rahu: '☊', Ketu: '☋',
};
const HOUSE_THEMES = [
  '自我、身體、人格', '財富、語言、家庭', '兄弟、勇氣、溝通', '母親、家、幸福',
  '子女、才能、功德', '敵人、疾病、服務', '配偶、合作、慾望', '壽命、轉化、隱密',
  '幸運、法、導師', '事業、名聲、行動', '收益、願望、社群', '解脫、損耗、靈修',
];
const CATEGORY_BADGES: Record<number, { label: string; color: string }> = {
  1: { label: 'Dharma · Kendra', color: '#f59e0b' },
  2: { label: 'Artha', color: '#06b6d4' },
  3: { label: 'Kama · Upachaya', color: '#8b5cf6' },
  4: { label: 'Moksha · Kendra', color: '#f59e0b' },
  5: { label: 'Dharma · Trikona', color: '#f59e0b' },
  6: { label: 'Artha · Dusthana', color: '#ef4444' },
  7: { label: 'Kama · Kendra', color: '#8b5cf6' },
  8: { label: 'Moksha · Dusthana', color: '#ef4444' },
  9: { label: 'Dharma · Trikona', color: '#f59e0b' },
  10: { label: 'Artha · Kendra', color: '#06b6d4' },
  11: { label: 'Kama · Upachaya', color: '#8b5cf6' },
  12: { label: 'Moksha · Dusthana', color: '#ef4444' },
};

function PlanetSpan({ name }: { name: string }) {
  const clean = name.replace('℞', '').trim();
  const color = PLANET_COLORS[clean] || '#9ca3af';
  const symbol = PLANET_SYMBOLS[clean] || '';
  return <span style={{ color, fontWeight: 600 }}>{symbol} {name}</span>;
}

function Badge({ label, color }: { label: string; color: string }) {
  return (
    <span className="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ background: `${color}20`, color, border: `1px solid ${color}40` }}>
      {label}
    </span>
  );
}

function SectionHeader({ icon, title, en }: { icon: string; title: string; en: string }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <span className="text-2xl">{icon}</span>
      <div>
        <h2 className="text-lg font-bold text-[#f59e0b]">{title}</h2>
        <span className="text-xs text-[#9ca3af]">{en}</span>
      </div>
    </div>
  );
}

function Section({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl bg-[#111827] border border-[#374151] p-5 md:p-6 mb-5">{children}</div>;
}

// ── Shadbala Bar Chart ─────────────────────────
function ShadBalaBar({ data }: { data: ExtendedChart['shadbala'] }) {
  if (!data?.length) return null;
  const maxRatio = Math.max(...data.map(d => d.ratio || 0));
  return (
    <div className="space-y-2.5">
      {data.map(d => {
        const pct = maxRatio > 0 ? ((d.ratio || 0) / maxRatio) * 100 : 0;
        const color = PLANET_COLORS[d.label] || '#9ca3af';
        const isWeak = d.status === 'weak';
        return (
          <div key={d.label} className="flex items-center gap-3 text-sm">
            <div className="w-20 text-right"><PlanetSpan name={d.label} /></div>
            <div className="flex-1 h-5 rounded-full bg-[#1a2236] overflow-hidden">
              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}, ${color}88)` }}>
                <span className="pl-2 text-xs font-bold text-white/90 leading-5">{d.value}x</span>
              </div>
            </div>
            <div className="w-16">
              {isWeak
                ? <Badge label="弱!" color="#ef4444" />
                : <Badge label="良" color="#10b981" />
              }
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Bhava Bala Bar Chart ─────────────────────────
function BhavaBalaBar({ data }: { data: ExtendedChart['bhavaBala'] }) {
  if (!data?.length) return null;
  const maxRatio = Math.max(...data.map(d => d.ratio || 0));
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
      {data.map(d => {
        const pct = maxRatio > 0 ? ((d.ratio || 0) / maxRatio) * 100 : 0;
        const isWeakest = d.status === 'weakest';
        return (
          <div key={d.label} className="rounded-xl bg-[#1a2236] p-3">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-[#f59e0b] font-semibold">{d.label}</span>
              <span className={isWeakest ? 'text-red-400' : 'text-[#9ca3af]'}>{d.value}x</span>
            </div>
            <div className="h-1.5 rounded-full bg-[#0a0e1a] overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${pct}%`, background: isWeakest ? '#ef4444' : '#f59e0b' }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Dasha Timeline ─────────────────────────
function DashaTimeline({ periods }: { periods: ExtendedChart['allDashaPeriods'] }) {
  if (!periods?.length) return <p className="text-sm text-[#9ca3af]">Dasha 資料待補</p>;
  const mahas = periods.filter(p => p.level === 'maha');
  const now = new Date().toISOString().split('T')[0];
  return (
    <div className="space-y-2">
      {mahas.map(d => {
        const isCurrent = d.start <= now && d.end >= now;
        return (
          <div key={`${d.planet}-${d.start}`} className={`flex items-center gap-3 rounded-xl p-3 text-sm ${isCurrent ? 'bg-[#f59e0b]/10 border border-[#f59e0b]/40' : 'bg-[#1a2236]'}`}>
            <PlanetSpan name={d.planet} />
            <span className="text-[#9ca3af] text-xs">{d.start} → {d.end}</span>
            {isCurrent && <Badge label="當前" color="#f59e0b" />}
          </div>
        );
      })}
    </div>
  );
}

// ── Main Component ─────────────────────────
export default function VisualReport({ chart, aiMarkdown }: { chart: ExtendedChart; aiMarkdown?: string }) {
  const retrogrades = chart.planets.filter(p => p.retrograde);

  return (
    <div className="max-w-[1200px] mx-auto">
      {/* Header */}
      <div className="text-center py-8 px-5 rounded-2xl mb-5" style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #0f172a 50%, #1e1b4b 100%)', borderBottom: '2px solid #f59e0b' }}>
        <div className="text-2xl tracking-[20px] text-[#f59e0b]/15 mb-2">☉ ☾ ♂ ☿ ♃ ♀ ♄ ☊ ☋</div>
        <h1 className="text-3xl md:text-4xl font-bold" style={{ background: 'linear-gradient(135deg, #f59e0b, #fbbf24, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          吠陀占星深度分析報告
        </h1>
        <p className="text-[#9ca3af] mt-2">Vedic Astrology Analysis — Parashari + Jaimini System</p>
        <div className="flex justify-center gap-4 mt-4 flex-wrap">
          {[
            `📅 ${chart.birthData.date}`,
            `🕐 ${chart.birthData.time}`,
            `📍 ${chart.birthData.city}`,
            `🔭 ${chart.ayanamsa}`,
          ].map(s => (
            <span key={s} className="rounded-full border border-[#f59e0b]/30 bg-[#f59e0b]/10 px-4 py-1.5 text-sm text-[#e5e7eb]">{s}</span>
          ))}
        </div>
      </div>

      {/* Section 2: Planet Positions Table */}
      <Section>
        <SectionHeader icon="🪐" title="行星位置" en="Planetary Positions (D-1 Rasi Chart)" />
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-sm">
            <thead className="bg-[#f59e0b]/10 text-[#f59e0b]">
              <tr>
                {['行星', '星座', '宮位', '度數', '星宿', 'Pada', '狀態', 'Karaka'].map(h => (
                  <th key={h} className="px-3 py-2.5 text-left text-xs font-semibold whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {chart.planets.map(p => {
                const karaka = chart.charaKarakas?.find(k => k.planet === p.name);
                return (
                  <tr key={p.id} className={`border-t border-[#374151]/50 ${p.id === 'saturn' && chart.atmaKaraka === 'Saturn' ? 'bg-[#f59e0b]/5' : ''}`}>
                    <td className="px-3 py-2.5"><PlanetSpan name={p.name} /></td>
                    <td className="px-3 py-2.5 text-[#e5e7eb]">{p.sign}</td>
                    <td className="px-3 py-2.5 text-[#e5e7eb]">{p.house}H</td>
                    <td className="px-3 py-2.5 text-[#e5e7eb]">{p.degree > 0 ? `${p.degree.toFixed(1)}°` : '—'}</td>
                    <td className="px-3 py-2.5 text-[#e5e7eb]">{p.nakshatra || '—'}</td>
                    <td className="px-3 py-2.5 text-[#e5e7eb]">{p.pada || '—'}</td>
                    <td className="px-3 py-2.5">
                      {p.retrograde && <Badge label="℞ 逆行" color="#8b5cf6" />}
                      {p.dignity === 'exalted' && <Badge label="旺相" color="#f59e0b" />}
                      {p.dignity === 'debilitated' && <Badge label="落陷" color="#ef4444" />}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-[#9ca3af]">{karaka?.karaka || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Section 3: House Analysis */}
      <Section>
        <SectionHeader icon="🏠" title="十二宮位" en="Bhava Analysis — 12 Houses from Lagna" />
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-sm">
            <thead className="bg-[#f59e0b]/10 text-[#f59e0b]">
              <tr>
                {['宮位', '星座', '入住行星', '主題', '分類'].map(h => (
                  <th key={h} className="px-3 py-2.5 text-left text-xs font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {chart.houses.map(h => {
                const hasP = h.planets.length > 0;
                const cat = CATEGORY_BADGES[h.house];
                return (
                  <tr key={h.house} className={`border-t border-[#374151]/50 ${hasP ? 'bg-[#f59e0b]/5' : ''}`}>
                    <td className="px-3 py-2.5 font-semibold text-[#e5e7eb]">{h.house}H</td>
                    <td className="px-3 py-2.5 text-[#e5e7eb]">{h.sign}</td>
                    <td className="px-3 py-2.5">
                      {h.planets.length > 0
                        ? h.planets.map(p => <span key={p.id} className="mr-2"><PlanetSpan name={`${p.name}${p.retrograde ? '℞' : ''}`} /></span>)
                        : <span className="text-[#9ca3af]">—</span>
                      }
                    </td>
                    <td className="px-3 py-2.5 text-xs text-[#9ca3af]">{HOUSE_THEMES[h.house - 1]}</td>
                    <td className="px-3 py-2.5">{cat && <Badge label={cat.label} color={cat.color} />}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Section 7: Shadbala */}
      {chart.shadbala && chart.shadbala.length > 0 && (
        <Section>
          <SectionHeader icon="📊" title="六重行星強度" en="Shadbala — Six-fold Planetary Strength" />
          <ShadBalaBar data={chart.shadbala} />
          <div className="mt-4 rounded-xl border border-red-400/30 bg-red-400/5 p-3">
            <h4 className="text-sm font-semibold text-red-300 mb-1">⚠ 需要強化的行星</h4>
            <ul className="text-xs text-[#9ca3af] space-y-1">
              {chart.shadbala.filter(s => s.status === 'weak').map(s => (
                <li key={s.label}><PlanetSpan name={s.label} /> — 比值 {s.value}，低於門檻 1.0</li>
              ))}
            </ul>
          </div>
        </Section>
      )}

      {/* Section 8: Bhava Bala */}
      {chart.bhavaBala && chart.bhavaBala.length > 0 && (
        <Section>
          <SectionHeader icon="🏛" title="宮位強度" en="Bhava Bala — House Strength" />
          <BhavaBalaBar data={chart.bhavaBala} />
        </Section>
      )}

      {/* Section 10: Yoga */}
      {chart.yogas.length > 0 && (
        <Section>
          <SectionHeader icon="👑" title="皇家組合" en="Raja Yoga — Royal Combinations" />
          <div className="space-y-3">
            {chart.yogas.map((y, i) => (
              <div key={i} className="rounded-xl border-l-4 border-[#f59e0b] bg-[#1a2236] p-4">
                <h4 className="text-[#f59e0b] font-semibold">{y.name}</h4>
                <p className="text-sm text-[#e5e7eb]/80 mt-2 leading-6">{y.summary}</p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Section 6: Retrograde */}
      {retrogrades.length > 0 && (
        <Section>
          <SectionHeader icon="℞" title="逆行分析" en="Retrograde Planets — Past-life Desires (PVR Lesson 23)" />
          <div className="grid gap-3 md:grid-cols-2">
            {retrogrades.map(p => (
              <div key={p.id} className="rounded-xl border border-[#8b5cf6]/30 bg-[#8b5cf6]/5 p-4">
                <h4 className="font-semibold"><PlanetSpan name={`${p.name}℞`} /> in {p.sign} ({p.house}H)</h4>
                <p className="text-xs text-[#9ca3af] mt-2 leading-5">
                  逆行代表前世強烈未完成的慾望。{p.name} 逆行意味著這顆行星的議題需要先內化、反覆修正，才會穩定外顯。
                  {p.dignity === 'debilitated' && ' 落陷+逆行 = Neecha Bhanga（落陷消除），效果等同旺相。'}
                </p>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Section 12: Arudha Pada */}
      {chart.arudhaPadas && chart.arudhaPadas.length > 0 && (
        <Section>
          <SectionHeader icon="☌" title="虛象宮位" en="Arudha Pada — Worldly Perception" />
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {chart.arudhaPadas.map(a => (
              <div key={a.code} className="rounded-xl bg-[#1a2236] p-3 text-center">
                <div className="text-[#f59e0b] font-bold text-sm">{a.code}</div>
                <div className="text-[#e5e7eb] text-sm mt-1">{a.sign}</div>
                <div className="text-[#9ca3af] text-xs mt-0.5">{a.meaning}</div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Section 11: Divisional Charts */}
      {chart.divisionalCharts && Object.keys(chart.divisionalCharts).length > 0 && (
        <Section>
          <SectionHeader icon="✧" title="分盤" en="Divisional Charts — Varga Chakras" />
          <div className="grid gap-3 md:grid-cols-3">
            {Object.entries(chart.divisionalCharts).map(([key, dc]) => (
              <div key={key} className="rounded-xl border border-[#f59e0b]/20 bg-[#1a2236] p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[#f59e0b] font-bold">{key}</span>
                  <span className="text-xs text-[#9ca3af]">{dc.lagnaSign} Lagna</span>
                </div>
                <div className="text-xs text-[#9ca3af] leading-5">
                  {dc.houses?.filter(h => h.planets.length > 0).map(h => (
                    <span key={h.house} className="mr-2">
                      {h.sign}: {h.planets.map(p => p.name).join(',')}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Section 15: Dasha Timeline */}
      <Section>
        <SectionHeader icon="☊" title="行星大運時間線" en="Vimsottari Dasha — Maha Dasha Timeline" />
        <DashaTimeline periods={chart.allDashaPeriods} />
        {chart.currentDasha.length > 0 && (
          <div className="mt-4 rounded-xl border border-[#f59e0b]/30 bg-[#f59e0b]/5 p-4">
            <h4 className="text-[#f59e0b] font-semibold text-sm mb-2">當前運行</h4>
            {chart.currentDasha.map((d, i) => {
              const maha = (d as { mahaPlanet?: string }).mahaPlanet;
              return (
                <p key={i} className="text-sm text-[#e5e7eb]">
                  {maha && <><PlanetSpan name={maha} /> / </>}
                  <PlanetSpan name={d.planet} />
                  <span className="text-[#9ca3af] text-xs ml-2">{d.start} → {d.end}</span>
                </p>
              );
            })}
          </div>
        )}
      </Section>

      {/* Dosha 已移至「健康分析」AI Section，不在此重複顯示 */}
    </div>
  );
}
