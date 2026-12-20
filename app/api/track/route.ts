import { analyticsConfigured, recordEvent, type TrackEvent } from '@/lib/analytics';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const BOT_UA = /bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|monitor|curl|wget|python|axios/i;

// Best-effort, per-instance limit: 120 events per IP per minute.
const hits = new Map<string, { n: number; t: number }>();
function limited(ip: string): boolean {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now - h.t > 60_000) {
    hits.set(ip, { n: 1, t: now });
    if (hits.size > 5000) hits.clear();
    return false;
  }
  h.n += 1;
  return h.n > 120;
}

const clean = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, '').trim().slice(0, max) : '';

function cleanPath(v: unknown): string {
  const s = clean(v, 200);
  if (!s.startsWith('/')) return '/';
  return s.split('?')[0].split('#')[0] || '/';
}

function referrerHost(v: unknown, ownHost: string | null): string | undefined {
  const s = clean(v, 500);
  if (!s) return undefined;
  try {
    const host = new URL(s).hostname.replace(/^www\./, '');
    if (ownHost && host === ownHost.replace(/^www\./, '').split(':')[0]) return undefined;
    return host.slice(0, 100);
  } catch {
    return undefined;
  }
}

function device(ua: string): string {
  if (/ipad|tablet/i.test(ua)) return 'Tablet';
  if (/mobi|android|iphone/i.test(ua)) return 'Mobile';
  return 'Desktop';
}

export async function POST(req: Request) {
  // Always answer 204 so tracking never affects the visitor's page.
  const done = new Response(null, { status: 204 });
  if (!analyticsConfigured()) return done;

  const ua = req.headers.get('user-agent') ?? '';
  if (!ua || BOT_UA.test(ua)) return done;
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (limited(ip)) return done;

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return done;
  }

  const path = cleanPath(body.path);
  if (path.startsWith('/dashboard') || path.startsWith('/admin') || path.startsWith('/api')) return done;

  let event: TrackEvent | null = null;
  if (body.type === 'pageview') {
    const visitorId = clean(body.visitorId, 64);
    if (!/^[a-zA-Z0-9-]{8,64}$/.test(visitorId)) return done;
    event = {
      type: 'pageview',
      path,
      visitorId,
      referrer: referrerHost(body.referrer, req.headers.get('host')),
      device: device(ua),
    };
  } else if (body.type === 'click') {
    const name = clean(body.name, 80);
    if (!name) return done;
    event = { type: 'click', name, path };
  } else if (body.type === 'booking') {
    event = { type: 'booking', path };
  }
  if (!event) return done;

  try {
    await recordEvent(event);
  } catch (error) {
    console.error('[track] failed to record event', error);
  }
  return done;
}
