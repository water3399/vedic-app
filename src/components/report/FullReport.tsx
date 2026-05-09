import SouthIndianChart from '@/components/vedic/SouthIndianChart';
import type { Translation } from '@/lib/i18n';
import type { VedicChartData, VedicFullReport, VedicReportSection } from '@/lib/vedic/types';

interface FullReportProps {
  report: VedicFullReport;
  chart: VedicChartData;
  t: Translation;
}

function statusClass(status?: string): string {
  if (status === 'good') return 'border-emerald-400/40 text-emerald-300';
  if (status === 'warn') return 'border-red-400/40 text-red-200';
  if (status === 'accent') return 'border-temple-gold/50 text-temple-gold';
  return 'border-temple-gold/20 text-temple-ivory/78';
}

function SectionTable({ section }: { section: VedicReportSection }) {
  if (!section.table) return null;

  return (
    <div className="mt-5 overflow-x-auto rounded-2xl border border-temple-gold/15 report-table-wrap">
      <table className="min-w-full border-collapse text-left text-sm">
        <thead className="bg-temple-gold/10 text-temple-gold">
          <tr>
            {section.table.headers.map((header) => (
              <th key={header} className="whitespace-nowrap px-4 py-3 font-semibold">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {section.table.rows.map((row, rowIndex) => (
            <tr key={rowIndex} className={rowIndex % 2 === 0 ? 'bg-temple-ink/34' : 'bg-temple-blue/28'}>
              {row.map((cell, cellIndex) => (
                <td key={`${rowIndex}-${cellIndex}`} className="whitespace-nowrap border-t border-temple-gold/10 px-4 py-3 text-temple-ivory/76">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MetricBars({ section }: { section: VedicReportSection }) {
  if (!section.metrics) return null;

  return (
    <div className="mt-5 space-y-3">
      {section.metrics.map((metric) => (
        <div key={metric.label} className="grid grid-cols-[86px_1fr_64px] items-center gap-3 text-sm">
          <div className="font-semibold text-temple-ivory/82">{metric.label}</div>
          <div className="h-5 overflow-hidden rounded-full bg-temple-ink/80 ring-1 ring-temple-gold/10">
            <div
              className={`h-full rounded-full ${metric.status ? 'bg-gradient-to-r from-temple-ruby to-temple-copper' : 'bg-gradient-to-r from-temple-gold to-temple-emerald'}`}
              style={{ width: `${Math.max(8, Math.min(100, (metric.ratio || 0) * 100))}%` }}
            />
          </div>
          <div className="text-right font-semibold text-temple-gold">{metric.value}</div>
        </div>
      ))}
    </div>
  );
}

function ReportCards({ section }: { section: VedicReportSection }) {
  if (!section.cards) return null;

  return (
    <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {section.cards.map((card) => (
        <div key={card.title} className={`rounded-2xl border bg-temple-ink/38 p-4 report-mini-card ${statusClass(card.status)}`}>
          <div className="text-base font-bold">{card.title}</div>
          {card.subtitle && <div className="mt-1 text-xs uppercase tracking-wide text-temple-ivory/45">{card.subtitle}</div>}
          <p className="mt-3 text-sm leading-6 text-temple-ivory/68">{card.body}</p>
          {card.items && (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-temple-ivory/65">
              {card.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}

function ReportSection({ section, chart, t }: { section: VedicReportSection; chart: VedicChartData; t: Translation }) {
  const isRasi = section.id === 'rasi';

  return (
    <section id={section.id} className="report-section rounded-[28px] p-5 md:p-6">
      <div className="flex flex-col gap-3 border-b border-temple-gold/15 pb-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-temple-gold/30 bg-temple-gold/10 text-xl text-temple-gold">{section.icon}</span>
          <div>
            <div className="text-xs uppercase tracking-[0.3em] text-temple-gold/65">Section {section.index.toString().padStart(2, '0')}</div>
            <h2 className="mt-1 font-display text-2xl text-temple-gold md:text-3xl">{section.title}</h2>
            <p className="mt-1 text-sm text-temple-ivory/45">{section.englishTitle}</p>
          </div>
        </div>
      </div>

      <p className="mt-5 text-sm leading-7 text-temple-ivory/76 md:text-base">{section.summary}</p>

      {isRasi && (
        <div className="mt-5">
          <SouthIndianChart chart={chart} t={t} />
        </div>
      )}

      <SectionTable section={section} />
      <MetricBars section={section} />
      <ReportCards section={section} />
    </section>
  );
}

export default function FullReport({ report, chart, t }: FullReportProps) {
  return (
    <div className="space-y-5">
      <section className="report-hero rounded-[30px] p-5 md:p-7">
        <div className="text-xs uppercase tracking-[0.36em] text-temple-gold/70">Comprehensive Jyotish Report</div>
        <h2 className="mt-3 font-display text-3xl text-temple-ivory md:text-5xl">{t.fullReportTitle}</h2>
        <p className="mt-3 text-sm leading-7 text-temple-ivory/62 md:text-base">{report.birthLine}</p>

        <div className="mt-5 grid gap-2 md:grid-cols-3">
          {report.sections.slice(0, 6).map((section) => (
            <a key={section.id} href={`#${section.id}`} className="rounded-full border border-temple-gold/18 bg-temple-ink/42 px-4 py-2 text-sm text-temple-ivory/65 transition hover:border-temple-gold/55 hover:text-temple-gold">
              {section.index}. {section.title}
            </a>
          ))}
        </div>
      </section>

      {report.sections.map((section) => (
        <ReportSection key={section.id} section={section} chart={chart} t={t} />
      ))}
    </div>
  );
}
