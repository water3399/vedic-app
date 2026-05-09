import { SIGN_GLYPHS } from '@/lib/vedic/mockData';
import type { Translation } from '@/lib/i18n';
import type { VedicChartData, VedicHouse } from '@/lib/vedic/types';

interface SouthIndianChartProps {
  chart: VedicChartData;
  t: Translation;
}

const cellWidth = 210;
const cellHeight = 148;
const columns = 4;
const rows = 3;

function dignityColor(dignity: VedicHouse['planets'][number]['dignity']) {
  if (dignity === 'exalted' || dignity === 'own' || dignity === 'moolatrikona') return '#d4a843';
  if (dignity === 'debilitated') return '#9b1b30';
  return '#f0e6d3';
}

export default function SouthIndianChart({ chart, t }: SouthIndianChartProps) {
  const activeDasha = new Set(chart.currentDasha.map((period) => period.planet));

  return (
    <div className="chart-altar overflow-hidden rounded-[32px] p-4">
      <div className="mb-3 flex items-end justify-between px-2">
        <div>
          <div className="text-xs uppercase tracking-[0.32em] text-temple-gold/70">Rasi Chakra</div>
          <h2 className="font-display text-2xl text-temple-gold">{t.chartTitle}</h2>
        </div>
        <p className="hidden text-xs text-temple-ivory/50 md:block">{t.chartSubtitle}</p>
      </div>
      <svg viewBox={`0 0 ${cellWidth * columns} ${cellHeight * rows}`} role="img" aria-label="South Indian Vedic chart" className="h-auto w-full">
        <defs>
          <linearGradient id="cellFill" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#141a3a" />
            <stop offset="100%" stopColor="#0a0e27" />
          </linearGradient>
          <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x="0" y="0" width={cellWidth * columns} height={cellHeight * rows} rx="18" fill="#070b1f" />
        <circle cx="420" cy="222" r="164" fill="none" stroke="rgba(212,168,67,0.11)" strokeWidth="1" />
        <circle cx="420" cy="222" r="108" fill="none" stroke="rgba(212,168,67,0.14)" strokeWidth="1" />
        <path d="M420 58 L584 222 L420 386 L256 222 Z" fill="none" stroke="rgba(212,168,67,0.1)" strokeWidth="1.5" />
        {chart.houses.map((house) => {
          const x = (house.signIndex % columns) * cellWidth;
          const y = Math.floor(house.signIndex / columns) * cellHeight;
          const isLagna = house.sign === chart.lagnaSign;

          return (
            <g key={house.sign}>
              <rect
                x={x + 5}
                y={y + 5}
                width={cellWidth - 10}
                height={cellHeight - 10}
                rx="14"
                fill="url(#cellFill)"
                stroke={isLagna ? '#d4a843' : 'rgba(212,168,67,0.32)'}
                strokeWidth={isLagna ? 3 : 1.4}
              />
              <text x={x + 17} y={y + 29} fill="#d4a843" fontSize="15" fontWeight="700">
                {SIGN_GLYPHS[house.signIndex]}
              </text>
              <text x={x + 17} y={y + 50} fill="#f0e6d3" opacity="0.68" fontSize="12">
                {t.house}{house.house} · {house.sign}
              </text>
              {isLagna && (
                <text x={x + cellWidth - 54} y={y + 29} fill="#1b7a4a" fontSize="12" fontWeight="700" filter="url(#softGlow)">
                  {t.lagna}
                </text>
              )}

              {house.planets.map((planet, index) => {
                const py = y + 78 + index * 19;
                const active = activeDasha.has(planet.name);
                return (
                  <g key={planet.id}>
                    <text x={x + 18} y={py} fill={active ? '#d4a843' : dignityColor(planet.dignity)} fontSize="16" fontWeight={active ? 800 : 600}>
                      {planet.symbol}
                    </text>
                    <text x={x + 42} y={py} fill={active ? '#d4a843' : '#f0e6d3'} fontSize="12" fontWeight={active ? 700 : 500}>
                      {planet.name} {planet.degree.toFixed(1)}°{planet.retrograde ? ' R' : ''}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
