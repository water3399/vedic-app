'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import SouthIndianChart from '@/components/vedic/SouthIndianChart';
import { readStoredLocale, translations, type Locale } from '@/lib/i18n';
import { getReport } from '@/lib/vedic/reportStore';
import type { StoredVedicReport } from '@/lib/vedic/types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function ChatPage() {
  const params = useParams();
  const id = params.id as string;
  const [report, setReport] = useState<StoredVedicReport | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locale, setLocale] = useState<Locale>('zh-Hant');
  const endRef = useRef<HTMLDivElement>(null);
  const t = translations[locale];

  useEffect(() => {
    setReport(getReport(id));
    setLocale(readStoredLocale());
  }, [id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function send(text: string) {
    if (!text.trim() || !report) return;
    const user: Message = { role: 'user', content: text.trim() };
    const history = [...messages, user];
    setMessages([...history, { role: 'assistant', content: '' }]);
    setInput('');
    setStreaming(true);
    setError(null);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chart: report.chart,
          messages: history,
          reportSummary: report.reportSummary || report.analysis,
        }),
      });

      if (!response.ok || !response.body) {
        const payload = await response.text();
        throw new Error(payload || 'Chat stream failed');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const data = trimmed.slice(5).trim();
          if (data === '[DONE]') break;

          try {
            const payload = JSON.parse(data);
            if (payload.error) throw new Error(payload.error);
            if (payload.text) {
              setMessages((current) => {
                const next = [...current];
                const last = next[next.length - 1];
                if (last?.role === 'assistant') {
                  next[next.length - 1] = { ...last, content: last.content + payload.text };
                }
                return next;
              });
            }
          } catch (err) {
            if (err instanceof Error) throw err;
          }
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Chat stream failed';
      setError(message);
      setMessages((current) => {
        const next = [...current];
        const last = next[next.length - 1];
        if (last?.role === 'assistant' && !last.content) {
          next[next.length - 1] = {
            ...last,
            content: `${locale === 'zh-Hant' ? 'AI 聊天暫時未連上：' : 'AI 聊天暂时未连上：'}${message}`,
          };
        }
        return next;
      });
    } finally {
      setStreaming(false);
    }
  }

  if (!report) {
    return (
      <main className="mystic-shell mandala-grid flex min-h-screen items-center justify-center px-4">
        <div className="mystic-panel rounded-[24px] p-8 text-center">
          <p className="text-temple-ivory/70">{t.reportNotFound}</p>
          <Link href="/" className="mt-4 inline-block rounded-full bg-temple-gold px-4 py-2 text-sm font-bold text-temple-ink">
            {t.back}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mystic-shell mandala-grid flex min-h-screen flex-col">
      <div className="cosmic-veil" aria-hidden="true" />
      <header className="border-b border-temple-gold/20 px-4 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="font-display text-2xl text-temple-gold">{t.brand}</Link>
          <span className="text-sm text-temple-ivory/55">{report.chart.birthData.name}</span>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-4 px-4 py-5 lg:grid-cols-[420px_1fr]">
        <aside className="hidden lg:block">
          <SouthIndianChart chart={report.chart} t={t} />
        </aside>

        <section className="mystic-panel flex min-h-[calc(100vh-120px)] flex-col rounded-[24px]">
          <div className="border-b border-temple-gold/15 p-4">
            <h1 className="font-display text-2xl text-temple-gold">{t.consultation}</h1>
            <div className="mt-3 flex flex-wrap gap-2">
              {t.quickQuestions.map((question) => (
                <button
                  key={question}
                  disabled={streaming}
                  onClick={() => send(question)}
                  className="rounded-full border border-temple-gold/20 px-3 py-1.5 text-xs text-temple-ivory/72 transition hover:border-temple-gold/60 hover:text-temple-gold disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {messages.length === 0 && (
              <div className="max-w-xl rounded-2xl border border-temple-gold/15 bg-temple-blue/55 p-4 text-sm leading-7 text-temple-ivory/68">
                {report.analysis}
              </div>
            )}
            {error && (
              <div className="max-w-xl rounded-2xl border border-temple-ruby/40 bg-temple-ruby/15 p-4 text-sm leading-7 text-red-100">
                {error}
              </div>
            )}
            {messages.map((message, index) => (
              <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-7 ${message.role === 'user' ? 'bg-temple-emerald text-white' : 'border border-temple-gold/15 bg-temple-blue/65 text-temple-ivory/82'}`}>
                  {message.content}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          <div className="border-t border-temple-gold/15 p-4">
            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                send(input);
              }}
            >
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                className="min-w-0 flex-1 rounded-full border border-temple-gold/25 bg-temple-blue/80 px-4 py-3 text-sm text-temple-ivory outline-none focus:border-temple-gold/70"
                placeholder={t.askPlaceholder}
              />
              <button className="rounded-full bg-temple-gold px-5 text-sm font-bold text-temple-ink" type="submit">
                {streaming ? (locale === 'zh-Hans' ? '生成中' : '生成中') : t.send}
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
