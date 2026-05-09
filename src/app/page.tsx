'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import BirthForm from '@/components/vedic/BirthForm';
import SouthIndianChart from '@/components/vedic/SouthIndianChart';
import VisualReport from '@/components/report/VisualReport';
import { calculateChart } from '@/lib/vedic/api';
import { readStoredLocale, translations, writeStoredLocale, type Locale } from '@/lib/i18n';
import { DEFAULT_BIRTH_DATA } from '@/lib/vedic/mockData';
import { saveReport } from '@/lib/vedic/reportStore';
import type { BirthData, VedicChartData } from '@/lib/vedic/types';

// Section definitions organized by what clients care about
const REPORT_SECTIONS = [
  {
    id: 'overview',
    icon: '🔱',
    title: '命盤總覽',
    en: 'Chart Overview',
    description: '星盤視覺化、行星位置、宮位、力量分析',
    type: 'visual' as const, // rendered by VisualReport component
  },
  {
    id: 'identity',
    icon: '🪷',
    title: '我是誰 — 靈魂身份',
    en: 'Soul Identity',
    description: '三腳架分析、Atma Karaka 靈魂課題、Rahu/Ketu 軸線、人生核心格局',
    type: 'ai' as const,
  },
  {
    id: 'houses',
    icon: '🏠',
    title: '十二宮位深度解讀',
    en: 'House Analysis',
    description: '每個宮位的行星、宮主、具體影響',
    type: 'ai' as const,
  },
  {
    id: 'career',
    icon: '💼',
    title: '事業與財富',
    en: 'Career & Wealth',
    description: '事業方向、財富模式、D-10 分盤、Amatya Karaka',
    type: 'ai' as const,
  },
  {
    id: 'relationship',
    icon: '💕',
    title: '感情與婚姻',
    en: 'Love & Marriage',
    description: '伴侶特質、婚姻時機、D-9 分盤、第7宮分析',
    type: 'ai' as const,
  },
  {
    id: 'health',
    icon: '🌿',
    title: '健康分析',
    en: 'Health',
    description: 'Dosha 偵測、體質弱點、D-30 弱點盤',
    type: 'ai' as const,
  },
  {
    id: 'retrograde',
    icon: '℞',
    title: '逆行與前世業力',
    en: 'Retrograde & Past Life',
    description: '逆行行星的前世渴望、Neecha Bhanga 效應',
    type: 'ai' as const,
  },
  {
    id: 'spiritual',
    icon: 'ॐ',
    title: '靈性修行',
    en: 'Spirituality',
    description: '守護神 Ishta Devata、修持方式、靈性使命',
    type: 'ai' as const,
  },
  {
    id: 'yearly',
    icon: '📅',
    title: '2025-2030 逐年運勢',
    en: 'Yearly Predictions',
    description: '每年 Dasha + Transit 交叉分析、趨吉避凶',
    type: 'ai' as const,
  },
  {
    id: 'remedies',
    icon: '✺',
    title: '補救措施',
    en: 'Remedies',
    description: 'Mantra、寶石、慈善、禁食、完整處方',
    type: 'ai' as const,
  },
];

// Markdown renderer components
const MD_COMPONENTS = {
  h1: ({ children }: { children?: React.ReactNode }) => <h1 className="font-bold text-2xl text-[#f59e0b] mb-4 mt-2 border-b border-[#f59e0b]/20 pb-3">{children}</h1>,
  h2: ({ children }: { children?: React.ReactNode }) => <h2 className="font-bold text-lg text-[#f59e0b] mt-8 mb-3 border-b border-[#f59e0b]/15 pb-2">{children}</h2>,
  h3: ({ children }: { children?: React.ReactNode }) => <h3 className="font-semibold text-base text-[#b87333] mt-5 mb-2">{children}</h3>,
  h4: ({ children }: { children?: React.ReactNode }) => <h4 className="font-semibold text-sm text-[#e5e7eb] mt-3 mb-1">{children}</h4>,
  p: ({ children }: { children?: React.ReactNode }) => <p className="text-sm leading-7 text-[#e5e7eb]/85 mb-3">{children}</p>,
  strong: ({ children }: { children?: React.ReactNode }) => <strong className="text-[#e5e7eb] font-semibold">{children}</strong>,
  em: ({ children }: { children?: React.ReactNode }) => <em className="text-[#f59e0b]/80">{children}</em>,
  blockquote: ({ children }: { children?: React.ReactNode }) => <blockquote className="border-l-2 border-[#f59e0b]/40 pl-4 my-4 text-[#e5e7eb]/70 italic">{children}</blockquote>,
  ul: ({ children }: { children?: React.ReactNode }) => <ul className="list-disc list-inside space-y-1 text-sm text-[#e5e7eb]/80 mb-4 ml-2">{children}</ul>,
  ol: ({ children }: { children?: React.ReactNode }) => <ol className="list-decimal list-inside space-y-1 text-sm text-[#e5e7eb]/80 mb-4 ml-2">{children}</ol>,
  li: ({ children }: { children?: React.ReactNode }) => <li className="leading-6">{children}</li>,
  hr: () => <hr className="border-[#f59e0b]/15 my-6" />,
  table: ({ children }: { children?: React.ReactNode }) => (
    <div className="overflow-x-auto rounded-xl border border-[#f59e0b]/15 my-4">
      <table className="min-w-full border-collapse text-left text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }: { children?: React.ReactNode }) => <thead className="bg-[#f59e0b]/10 text-[#f59e0b]">{children}</thead>,
  th: ({ children }: { children?: React.ReactNode }) => <th className="whitespace-nowrap px-3 py-2 font-semibold text-xs">{children}</th>,
  td: ({ children }: { children?: React.ReactNode }) => <td className="px-3 py-2 text-[#e5e7eb]/80 border-t border-[#f59e0b]/8">{children}</td>,
  code: ({ children }: { children?: React.ReactNode }) => <code className="bg-[#1a2236] text-[#f59e0b] px-1.5 py-0.5 rounded text-xs">{children}</code>,
};

export default function Home() {
  const [birthData, setBirthData] = useState<BirthData>(DEFAULT_BIRTH_DATA);
  const [chart, setChart] = useState<VedicChartData | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locale, setLocale] = useState<Locale>('zh-Hant');

  // Per-section state
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['overview']));
  const [sectionAnalysis, setSectionAnalysis] = useState<Record<string, string>>({});
  const [sectionLoading, setSectionLoading] = useState<Record<string, boolean>>({});

  const t = translations[locale];
  const currentChart = useMemo(() => chart, [chart]);

  useEffect(() => { setLocale(readStoredLocale()); }, []);

  function switchLocale(next: Locale) {
    setLocale(next);
    writeStoredLocale(next);
  }

  async function handleCalculate() {
    setLoading(true);
    setError(null);
    setSectionAnalysis({});
    setExpandedSections(new Set(['overview']));
    try {
      const nextChart = await calculateChart(birthData);
      const id = nextChart.id || crypto.randomUUID();
      const chartWithId = { ...nextChart, id };
      saveReport({ id, createdAt: new Date().toISOString(), chart: chartWithId, analysis: '' });
      setChart(chartWithId);
      setReportId(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to calculate chart');
    } finally {
      setLoading(false);
    }
  }

  const toggleSection = useCallback((id: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  const requestSectionAnalysis = useCallback(async (sectionId: string) => {
    if (!chart || sectionAnalysis[sectionId]) return;
    setSectionLoading(prev => ({ ...prev, [sectionId]: true }));
    try {
      const res = await fetch('/api/analyze-section', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chart, sectionId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSectionAnalysis(prev => ({ ...prev, [sectionId]: data.analysis }));
    } catch {
      setSectionAnalysis(prev => ({ ...prev, [sectionId]: '分析暫時無法完成，請稍後重試。' }));
    } finally {
      setSectionLoading(prev => ({ ...prev, [sectionId]: false }));
    }
  }, [chart, sectionAnalysis]);

  return (
    <main className="min-h-screen" style={{ background: '#0a0e1a' }}>
      <div className="mx-auto max-w-7xl px-4 py-6">
        {/* Header */}
        <header className="text-center py-6 mb-6 rounded-2xl" style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #0f172a 50%, #1e1b4b 100%)', borderBottom: '2px solid #f59e0b' }}>
          <div className="text-xl tracking-[16px] text-[#f59e0b]/15 mb-1">☉ ☾ ♂ ☿ ♃ ♀ ♄ ☊ ☋</div>
          <h1 className="text-3xl md:text-4xl font-bold" style={{ background: 'linear-gradient(135deg, #f59e0b, #fbbf24, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {t.title}
          </h1>
          <p className="text-[#9ca3af] text-sm mt-1">{t.tagline}</p>
          <div className="flex justify-center items-center gap-3 mt-4">
            <div className="rounded-full border border-[#f59e0b]/20 bg-[#111827]/60 p-1">
              {(['zh-Hant', 'zh-Hans'] as const).map(item => (
                <button key={item} onClick={() => switchLocale(item)}
                  className={`rounded-full px-3 py-1 text-xs transition ${locale === item ? 'bg-[#f59e0b] text-[#0a0e1a]' : 'text-[#9ca3af] hover:text-[#f59e0b]'}`}>
                  {item === 'zh-Hant' ? '繁' : '简'}
                </button>
              ))}
            </div>
            {currentChart && (
              <span className="rounded-full border border-[#f59e0b]/20 bg-[#111827]/60 px-3 py-1.5 text-xs text-[#e5e7eb]">
                {currentChart.source === 'pyjhora' ? '✅ PyJHora 已連線' : '⚠️ Mock 模式'}
              </span>
            )}
            {reportId && (
              <Link className="rounded-full bg-[#10b981] px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600" href={`/chat/${reportId}`}>
                {t.openChat}
              </Link>
            )}
          </div>
        </header>

        {/* Birth Form */}
        <div className="grid gap-5 lg:grid-cols-[400px_1fr]">
          <div className="flex flex-col gap-4">
            <BirthForm value={birthData} t={t} onChange={setBirthData} onSubmit={handleCalculate} disabled={loading} />
            {error && <div className="rounded-xl border border-red-400/50 bg-red-400/10 p-3 text-sm text-red-200">{error}</div>}

            {/* Dasha Focus */}
            {currentChart && currentChart.currentDasha.length > 0 && (
              <div className="rounded-2xl bg-[#111827] border border-[#374151] p-4">
                <h2 className="text-lg font-bold text-[#f59e0b] mb-3">{t.dashaFocus}</h2>
                {currentChart.currentDasha.slice(0, 3).map((d, i) => {
                  const maha = (d as { mahaPlanet?: string }).mahaPlanet;
                  return (
                    <p key={i} className="text-sm text-[#e5e7eb]/80">
                      {maha ? `${maha} / ${d.planet}` : `${d.planet} ${d.level}`}
                      <span className="text-xs text-[#9ca3af] ml-2">{d.start} → {d.end}</span>
                    </p>
                  );
                })}
              </div>
            )}
          </div>

          {/* Chart + Sections */}
          <div className="flex flex-col gap-4">
            {currentChart ? (
              <>
                <SouthIndianChart chart={currentChart} t={t} />

                {/* Section Navigation */}
                <div className="space-y-3">
                  {REPORT_SECTIONS.map(section => {
                    const isExpanded = expandedSections.has(section.id);
                    const hasAnalysis = !!sectionAnalysis[section.id];
                    const isLoading = !!sectionLoading[section.id];

                    return (
                      <div key={section.id} className="rounded-2xl bg-[#111827] border border-[#374151] overflow-hidden">
                        {/* Section Header (always visible) */}
                        <button
                          onClick={() => toggleSection(section.id)}
                          className="w-full flex items-center gap-3 p-4 text-left hover:bg-[#1a2236] transition"
                        >
                          <span className="text-2xl flex-shrink-0">{section.icon}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className="text-[#f59e0b] font-semibold">{section.title}</h3>
                              {hasAnalysis && <span className="text-xs rounded-full bg-[#10b981]/20 text-[#10b981] px-2 py-0.5">已分析</span>}
                            </div>
                            <p className="text-xs text-[#9ca3af] mt-0.5">{section.en} — {section.description}</p>
                          </div>
                          <svg className={`w-5 h-5 text-[#9ca3af] transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>

                        {/* Section Content (expandable) */}
                        {isExpanded && (
                          <div className="border-t border-[#374151] p-5">
                            {section.type === 'visual' ? (
                              /* Visual data report */
                              <VisualReport chart={currentChart as Parameters<typeof VisualReport>[0]['chart']} />
                            ) : (
                              /* AI analysis section */
                              <>
                                {!hasAnalysis && !isLoading && (
                                  <div className="text-center py-8">
                                    <p className="text-sm text-[#9ca3af] mb-4">點擊下方按鈕，AI 將針對此主題進行深度分析（約 20-40 秒）</p>
                                    <button
                                      onClick={() => requestSectionAnalysis(section.id)}
                                      className="rounded-full bg-[#f59e0b] px-6 py-2.5 text-sm font-semibold text-[#0a0e1a] hover:bg-[#fbbf24] transition"
                                    >
                                      🔮 開始深度分析
                                    </button>
                                  </div>
                                )}

                                {isLoading && (
                                  <div className="flex items-center justify-center gap-3 py-12">
                                    <svg className="h-5 w-5 animate-spin text-[#f59e0b]" viewBox="0 0 24 24" fill="none">
                                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    <span className="text-[#f59e0b] text-sm">AI 正在深度分析「{section.title}」...</span>
                                  </div>
                                )}

                                {hasAnalysis && (
                                  <div className="prose-vedic">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]} components={MD_COMPONENTS}>
                                      {sectionAnalysis[section.id]}
                                    </ReactMarkdown>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="flex min-h-[500px] items-center justify-center rounded-2xl bg-[#111827] border border-[#374151] p-6">
                <div className="max-w-md text-center">
                  <div className="text-6xl mb-6">🔱</div>
                  <h2 className="text-2xl font-bold text-[#f59e0b]">{t.waitingTitle}</h2>
                  <p className="mt-3 text-sm text-[#9ca3af] leading-7">{t.waitingText}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
