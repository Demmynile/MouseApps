import 'server-only';
import { Redis } from '@upstash/redis';

/**
 * First-party page analytics stored in Upstash Redis.
 *
 * Keys are bucketed by day (Africa/Lagos):
 *   a:{day}         hash   pv, clicks, bookings
 *   a:{day}:uv      HLL    unique visitor ids
 *   a:{day}:pages   hash   path -> views
 *   a:{day}:clicks  hash   click name -> count
 *   a:{day}:ref     hash   referrer host -> views
 *   a:{day}:dev     hash   mobile | tablet | desktop -> views
 */

const TTL_SECONDS = 400 * 24 * 60 * 60;
const TIME_ZONE = 'Africa/Lagos';

export function analyticsConfigured(): boolean {
  return Boolean(
    (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL) &&
      (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN),
  );
}

let client: Redis | null = null;
function redis(): Redis {
  client ??= Redis.fromEnv();
  return client;
}

/** YYYY-MM-DD in Lagos time. */
export function dayKey(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export type TrackEvent =
  | { type: 'pageview'; path: string; visitorId: string; referrer?: string; device: string }
  | { type: 'click'; name: string; path: string }
  | { type: 'booking'; path: string };

export async function recordEvent(event: TrackEvent): Promise<void> {
  const day = dayKey(new Date());
  const base = `a:${day}`;
  const p = redis().pipeline();

  if (event.type === 'pageview') {
    p.hincrby(base, 'pv', 1);
    p.pfadd(`${base}:uv`, event.visitorId);
    p.hincrby(`${base}:pages`, event.path, 1);
    p.hincrby(`${base}:ref`, event.referrer || 'Direct', 1);
    p.hincrby(`${base}:dev`, event.device, 1);
    for (const suffix of ['', ':uv', ':pages', ':ref', ':dev']) p.expire(`${base}${suffix}`, TTL_SECONDS);
  } else if (event.type === 'click') {
    p.hincrby(base, 'clicks', 1);
    p.hincrby(`${base}:clicks`, event.name, 1);
    p.expire(base, TTL_SECONDS);
    p.expire(`${base}:clicks`, TTL_SECONDS);
  } else {
    p.hincrby(base, 'bookings', 1);
    p.expire(base, TTL_SECONDS);
  }

  await p.exec();
}

export interface DailyPoint {
  day: string;
  views: number;
  visitors: number;
  clicks: number;
  bookings: number;
}

export interface AnalyticsSummary {
  daily: DailyPoint[];
  totals: { views: number; visitors: number; clicks: number; bookings: number };
  topPages: { label: string; value: number }[];
  topClicks: { label: string; value: number }[];
  referrers: { label: string; value: number }[];
  devices: { label: string; value: number }[];
}

function toNumberMap(h: Record<string, unknown> | null): Record<string, number> {
  const out: Record<string, number> = {};
  if (!h) return out;
  for (const [k, v] of Object.entries(h)) out[k] = Number(v) || 0;
  return out;
}

function merge(into: Record<string, number>, from: Record<string, number>) {
  for (const [k, v] of Object.entries(from)) into[k] = (into[k] ?? 0) + v;
}

function top(map: Record<string, number>, n: number) {
  return Object.entries(map)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([label, value]) => ({ label, value }));
}

export function lastDays(range: number): string[] {
  const days: string[] = [];
  const now = Date.now();
  for (let i = range - 1; i >= 0; i--) days.push(dayKey(new Date(now - i * 86_400_000)));
  return [...new Set(days)];
}

export async function getAnalytics(range: number): Promise<AnalyticsSummary> {
  const days = lastDays(range);
  const p = redis().pipeline();
  for (const d of days) {
    p.hgetall(`a:${d}`);
    p.pfcount(`a:${d}:uv`);
    p.hgetall(`a:${d}:pages`);
    p.hgetall(`a:${d}:clicks`);
    p.hgetall(`a:${d}:ref`);
    p.hgetall(`a:${d}:dev`);
  }
  p.pfcount(...(days.map((d) => `a:${d}:uv`) as [string, ...string[]]));
  const results = (await p.exec()) as unknown[];

  const pages: Record<string, number> = {};
  const clicks: Record<string, number> = {};
  const refs: Record<string, number> = {};
  const devs: Record<string, number> = {};
  const daily: DailyPoint[] = days.map((day, i) => {
    const o = i * 6;
    const base = toNumberMap(results[o] as Record<string, unknown> | null);
    merge(pages, toNumberMap(results[o + 2] as Record<string, unknown> | null));
    merge(clicks, toNumberMap(results[o + 3] as Record<string, unknown> | null));
    merge(refs, toNumberMap(results[o + 4] as Record<string, unknown> | null));
    merge(devs, toNumberMap(results[o + 5] as Record<string, unknown> | null));
    return {
      day,
      views: base.pv ?? 0,
      visitors: Number(results[o + 1]) || 0,
      clicks: base.clicks ?? 0,
      bookings: base.bookings ?? 0,
    };
  });

  return {
    daily,
    totals: {
      views: daily.reduce((s, d) => s + d.views, 0),
      visitors: Number(results[results.length - 1]) || 0,
      clicks: daily.reduce((s, d) => s + d.clicks, 0),
      bookings: daily.reduce((s, d) => s + d.bookings, 0),
    },
    topPages: top(pages, 8),
    topClicks: top(clicks, 8),
    referrers: top(refs, 6),
    devices: top(devs, 3),
  };
}
