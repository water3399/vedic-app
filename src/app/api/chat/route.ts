import { NextRequest } from 'next/server';
import { streamMiniMax } from '@/lib/minimax';
import { buildChatContext } from '@/lib/vedic/contextBuilder';
import { VEDIC_CHAT_SYSTEM_PROMPT } from '@/lib/vedic/systemPrompt';

const MINIMAX_MODEL = 'MiniMax-M2.7-highspeed';

export async function POST(req: NextRequest) {
  try {
    if (!process.env.MINIMAX_API_KEY) {
      return new Response(JSON.stringify({ error: 'Missing MINIMAX_API_KEY in .env.local' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { chart, messages, reportSummary } = await req.json();

    if (!chart || !messages) {
      return new Response(JSON.stringify({ error: 'Missing chart or messages' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const context = buildChatContext(chart, reportSummary || '');
    const systemPrompt = `${VEDIC_CHAT_SYSTEM_PROMPT}\n\n${context}`;

    const stream = streamMiniMax({
      model: MINIMAX_MODEL,
      max_tokens: 2000,
      temperature: 0.7,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map((m: { role: string; content: string }) => ({
          role: m.role as 'system' | 'user' | 'assistant',
          content: m.content,
        })),
      ],
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        const reader = stream.getReader();
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: value })}\n\n`));
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (err) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: String(err) })}\n\n`));
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Chat failed';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
