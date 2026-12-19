import Anthropic from '@anthropic-ai/sdk';
import { ASSISTANT_SYSTEM_PROMPT } from '@/lib/assistantPrompt';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Requests go through Vercel AI Gateway, which uses provider/model IDs.
const MODEL = 'anthropic/claude-opus-5.5';
const MAX_MESSAGES = 20; // conversation turns kept per request
const MAX_CHARS = 2000; // per visitor message

// Best-effort, per-server-instance rate limit: 20 requests per IP per 10 minutes.
const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= RATE_WINDOW_MS)) hits.delete(key);
    }
  }
  return recent.length > RATE_LIMIT;
}

function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

/** Validates the client's history and returns it as SDK message params, or null. */
function parseMessages(body: unknown): Anthropic.MessageParam[] | null {
  if (!body || typeof body !== 'object' || !Array.isArray((body as { messages?: unknown }).messages)) {
    return null;
  }
  const raw = (body as { messages: unknown[] }).messages;
  const cleaned: Anthropic.MessageParam[] = [];
  for (const m of raw) {
    if (!m || typeof m !== 'object') return null;
    const { role, content } = m as { role?: unknown; content?: unknown };
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') return null;
    const text = content.trim().slice(0, MAX_CHARS);
    if (!text) continue;
    cleaned.push({ role, content: text });
  }
  // Keep the most recent turns, starting with a visitor message and ending on one.
  let recent = cleaned.slice(-MAX_MESSAGES);
  while (recent.length && recent[0].role !== 'user') recent = recent.slice(1);
  if (!recent.length || recent[recent.length - 1].role !== 'user') return null;
  return recent;
}

const client = new Anthropic({
  apiKey: process.env.AI_GATEWAY_API_KEY,
  baseURL: 'https://ai-gateway.vercel.sh',
});

export async function POST(req: Request) {
  if (!process.env.AI_GATEWAY_API_KEY) {
    return jsonError('The assistant is not configured yet.', 503);
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (rateLimited(ip)) {
    return jsonError('You are sending messages too quickly. Please wait a few minutes and try again.', 429);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError('Invalid request.', 400);
  }
  const messages = parseMessages(body);
  if (!messages) return jsonError('Invalid request.', 400);

  const stream = client.messages.stream({
    model: MODEL,
    max_tokens: 4096,
    output_config: { effort: 'low' },
    system: [{ type: 'text', text: ASSISTANT_SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
    messages,
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      let wroteText = false;
      try {
        for await (const event of stream) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            wroteText = true;
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === 'refusal' || !wroteText) {
          controller.enqueue(
            encoder.encode(
              (wroteText ? '\n\n' : '') +
                "Sorry, I can't help with that one. For anything about MouseApps, email admin@mouseapps.tech or book a free call.",
            ),
          );
        }
      } catch (error) {
        if (error instanceof Anthropic.RateLimitError) {
          console.error('[chat] Anthropic rate limit', error.message);
        } else if (error instanceof Anthropic.APIError) {
          console.error(`[chat] Anthropic API error ${error.status}`, error.message);
        } else {
          console.error('[chat] stream failed', error);
        }
        controller.enqueue(
          encoder.encode(
            (wroteText ? '\n\n' : '') +
              'Sorry, something went wrong on my side. Please try again, or email admin@mouseapps.tech.',
          ),
        );
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
