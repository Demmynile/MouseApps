import 'server-only';

const API = 'https://api.calendly.com';
const TIME_ZONE = 'Africa/Lagos';

export function calendlyConfigured(): boolean {
  return Boolean(process.env.CALENDLY_TOKEN);
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(path.startsWith('http') ? path : `${API}${path}`, {
    headers: { Authorization: `Bearer ${process.env.CALENDLY_TOKEN}` },
    next: { revalidate: 300 },
  });
  if (!res.ok) throw new Error(`Calendly ${res.status}`);
  return res.json() as Promise<T>;
}

interface ScheduledEvent {
  uri: string;
  name: string;
  status: 'active' | 'canceled';
  start_time: string;
  end_time: string;
  created_at: string;
}

interface Page<T> {
  collection: T[];
  pagination: { next_page: string | null };
}

export interface MeetingSummary {
  daily: { day: string; held: number; cancelled: number }[];
  totals: { scheduled: number; held: number; upcoming: number; cancelled: number };
  upcoming: { name: string; start: string; invitee?: string }[];
}

const dayOf = (iso: string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(
    new Date(iso),
  );

export async function getMeetings(days: string[]): Promise<MeetingSummary> {
  const me = await get<{ resource: { uri: string } }>('/users/me');
  const now = new Date();
  const min = new Date(now.getTime() - days.length * 86_400_000).toISOString();
  const max = new Date(now.getTime() + 60 * 86_400_000).toISOString();

  const events: ScheduledEvent[] = [];
  let url: string | null =
    `/scheduled_events?${new URLSearchParams({
      user: me.resource.uri,
      min_start_time: min,
      max_start_time: max,
      count: '100',
      sort: 'start_time:asc',
    })}`;
  for (let i = 0; url && i < 10; i++) {
    const page: Page<ScheduledEvent> = await get<Page<ScheduledEvent>>(url);
    events.push(...page.collection);
    url = page.pagination.next_page;
  }

  const byDay = new Map(days.map((d) => [d, { day: d, held: 0, cancelled: 0 }]));
  let held = 0;
  let cancelled = 0;
  let scheduled = 0;
  const upcomingEvents: ScheduledEvent[] = [];
  const rangeStart = new Date(min);

  for (const e of events) {
    const start = new Date(e.start_time);
    if (new Date(e.created_at) >= rangeStart && e.status === 'active') scheduled++;
    if (e.status === 'canceled') {
      if (start <= now) {
        cancelled++;
        const b = byDay.get(dayOf(e.start_time));
        if (b) b.cancelled++;
      }
      continue;
    }
    if (start > now) {
      upcomingEvents.push(e);
    } else {
      held++;
      const b = byDay.get(dayOf(e.start_time));
      if (b) b.held++;
    }
  }

  // Invitee names for the next few meetings (one request each).
  const next = upcomingEvents.slice(0, 5);
  const invitees = await Promise.all(
    next.map((e) =>
      get<Page<{ name: string }>>(`${e.uri}/invitees?count=1`)
        .then((r) => r.collection[0]?.name)
        .catch(() => undefined),
    ),
  );

  return {
    daily: [...byDay.values()],
    totals: { scheduled, held, upcoming: upcomingEvents.length, cancelled },
    upcoming: next.map((e, i) => ({ name: e.name, start: e.start_time, invitee: invitees[i] })),
  };
}
