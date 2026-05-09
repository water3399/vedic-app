import type { VedicChartData } from '@/lib/vedic/types';
import type { Translation } from '@/lib/i18n';

interface AnalysisPanelProps {
  chart: VedicChartData;
  analysis: string;
  t: Translation;
}

export default function AnalysisPanel({ chart, analysis, t }: AnalysisPanelProps) {
  return (
    <section className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
      <div className="mystic-panel rounded-[24px] p-5">
        <h2 className="font-display text-2xl text-temple-gold">{t.chartKeys}</h2>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-temple-ivory/55">{t.lagna}</dt>
            <dd className="font-semibold text-temple-ivory">{chart.lagnaSign}</dd>
          </div>
          <div>
            <dt className="text-temple-ivory/55">{t.moon}</dt>
            <dd className="font-semibold text-temple-ivory">{chart.moonSign}</dd>
          </div>
          <div>
            <dt className="text-temple-ivory/55">{t.sun}</dt>
            <dd className="font-semibold text-temple-ivory">{chart.sunSign}</dd>
          </div>
          <div>
            <dt className="text-temple-ivory/55">{t.atmaKaraka}</dt>
            <dd className="font-semibold text-temple-ivory">{chart.atmaKaraka}</dd>
          </div>
        </dl>

        <div className="mt-5">
          <h3 className="text-sm font-semibold text-temple-gold">{t.dasha}</h3>
          <div className="mt-2 space-y-2">
            {chart.currentDasha.map((period) => (
              <div key={`${period.level}-${period.planet}`} className="rounded-xl border border-temple-gold/15 bg-temple-ink/45 px-3 py-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-temple-ivory">{period.planet}</span>
                  <span className="text-xs uppercase tracking-wide text-temple-gold">{period.level}</span>
                </div>
                <div className="mt-1 text-xs text-temple-ivory/55">{period.start} to {period.end}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="scroll-panel rounded-[24px] p-5">
        <h2 className="font-display text-2xl text-temple-gold">{t.aiReport}</h2>
        <div className="mt-4 whitespace-pre-wrap text-sm leading-7 text-temple-ivory/86">{analysis}</div>

        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {chart.yogas.map((yoga) => (
            <div key={yoga.name} className="rounded-2xl border border-temple-gold/15 bg-temple-blue/60 p-3">
              <div className="text-sm font-semibold text-temple-gold">{yoga.name}</div>
              <div className="mt-1 text-xs uppercase tracking-wide text-temple-emerald">{yoga.strength}</div>
              <p className="mt-2 text-xs leading-5 text-temple-ivory/70">{yoga.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
