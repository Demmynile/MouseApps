import { SignOutButton, UserButton } from '@clerk/nextjs';
import { currentUser } from '@clerk/nextjs/server';
import {
  CalendarCheck,
  CalendarClock,
  CalendarX,
  Eye,
  ExternalLink,
  MousePointerClick,
  ShieldAlert,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { MarkAdminBrowser } from '@/components/AnalyticsTracker';
import { BarList, StackedBarChart, TimeSeriesChart } from '@/components/admin/charts';
import ManageAccountButton from '@/components/dashboard/ManageAccountButton';
import ThemeToggle from '@/components/ThemeToggle';
import { isAdmin } from '@/lib/admin';
import { analyticsConfigured, type AnalyticsSummary, getAnalytics, lastDays } from '@/lib/analytics';
import { calendlyConfigured, getMeetings, type MeetingSummary } from '@/lib/calendly';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Admin dashboard | MouseApps',
  robots: { index: false, follow: false },
};

const RANGES = [7, 30, 90] as const;
const card = 'rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6';
const fmt = (n: number) => new Intl.NumberFormat('en-GB').format(n);

function Panel({ title, subtitle, children, className }: { title: string; subtitle?: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn(card, className)}>
      <div className="mb-4">
        <h2 className="text-lg font-bold text-foreground">{title}</h2>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

function Stat({ label, value, icon: Icon, hint }: { label: string; value: string; icon: typeof Eye; hint?: string }) {
  return (
    <div className={card}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <p className="mt-3 text-3xl font-extrabold tracking-tight text-foreground tabular-nums sm:text-4xl">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-muted/40 p-5 text-sm">
      <p className="font-semibold text-foreground">{title}</p>
      <div className="mt-1 space-y-1 text-foreground/75">{children}</div>
    </div>
  );
}

function NotAuthorised({ email }: { email?: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className={cn(card, 'max-w-md space-y-4 text-center')}>
        <ShieldAlert className="mx-auto h-10 w-10 text-primary" />
        <h1 className="text-2xl font-bold text-foreground">No admin access</h1>
        <p className="text-foreground/75">
          {email ? <>The account {email} isn&apos;t allowed into the admin dashboard.</> : 'This account isn’t allowed into the admin dashboard.'}
        </p>
        <SignOutButton redirectUrl="/admin">
          <button type="button" className="w-full rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground">
            Sign out
          </button>
        </SignOutButton>
      </div>
    </main>
  );
}

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const user = await currentUser();
  if (!user) redirect('/admin');
  if (!isAdmin(user)) return <NotAuthorised email={user.primaryEmailAddress?.emailAddress} />;

  const { range: rangeParam } = await searchParams;
  const range = RANGES.find((r) => String(r) === rangeParam) ?? 30;
  const days = lastDays(range);

  const [analytics, meetings] = await Promise.all([
    analyticsConfigured()
      ? getAnalytics(range).catch((e) => {
          console.error('[dashboard] analytics', e);
          return 'error' as const;
        })
      : Promise.resolve(null),
    calendlyConfigured()
      ? getMeetings(days).catch((e) => {
          console.error('[dashboard] calendly', e);
          return 'error' as const;
        })
      : Promise.resolve(null),
  ]);
  const a: AnalyticsSummary | null = analytics && analytics !== 'error' ? analytics : null;
  const m: MeetingSummary | null = meetings && meetings !== 'error' ? meetings : null;

  const lagos = (iso: string) =>
    new Intl.DateTimeFormat('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'Africa/Lagos',
    }).format(new Date(iso));

  return (
    <div className="min-h-screen">
      <MarkAdminBrowser />

      {/* Admin header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="text-lg font-extrabold text-foreground">MouseApps.</span>
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">Admin</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1.5 text-sm font-semibold text-foreground/80 hover:text-foreground sm:inline-flex"
            >
              View site <ExternalLink className="h-4 w-4" />
            </Link>
            <ThemeToggle />
            <UserButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Website insights</h1>
            <p className="mt-1 text-foreground/70">Visits, clicks and meetings for mouseapps.tech.</p>
          </div>
          {/* Range filter */}
          <nav aria-label="Date range" className="inline-flex rounded-xl border border-border bg-card p-1">
            {RANGES.map((r) => (
              <Link
                key={r}
                href={`/dashboard?range=${r}`}
                aria-current={r === range ? 'page' : undefined}
                className={cn(
                  'rounded-lg px-4 py-2 text-sm font-semibold transition-colors',
                  r === range ? 'bg-foreground text-background' : 'text-foreground/70 hover:text-foreground',
                )}
              >
                {r} days
              </Link>
            ))}
          </nav>
        </div>

        {/* Headline numbers */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Stat label="Page views" value={a ? fmt(a.totals.views) : '—'} icon={Eye} hint={`Last ${range} days`} />
          <Stat label="Unique visitors" value={a ? fmt(a.totals.visitors) : '—'} icon={Users} hint={`Last ${range} days`} />
          <Stat label="Clicks" value={a ? fmt(a.totals.clicks) : '—'} icon={MousePointerClick} hint="Buttons and links" />
          <Stat
            label="Meetings booked"
            value={m ? fmt(m.totals.scheduled) : a ? fmt(a.totals.bookings) : '—'}
            icon={CalendarCheck}
            hint={m ? 'From Calendly' : 'From the site’s booking calendar'}
          />
        </div>

        {/* Traffic */}
        <Panel title="Traffic" subtitle="Page views and unique visitors per day">
          {a ? (
            <TimeSeriesChart
              data={a.daily}
              series={[
                { key: 'views', label: 'Page views', color: 'var(--series-1)' },
                { key: 'visitors', label: 'Unique visitors', color: 'var(--series-2)' },
              ]}
            />
          ) : (
            <AnalyticsNotice error={analytics === 'error'} />
          )}
        </Panel>

        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title="Clicks per day" subtitle="Clicks on buttons and links">
            {a ? (
              <TimeSeriesChart data={a.daily} series={[{ key: 'clicks', label: 'Clicks', color: 'var(--series-1)' }]} height={200} />
            ) : (
              <AnalyticsNotice error={analytics === 'error'} />
            )}
          </Panel>
          <Panel title="Most clicked" subtitle="Which buttons and links people use">
            {a ? <BarList items={a.topClicks} empty="No clicks recorded yet." /> : <AnalyticsNotice error={analytics === 'error'} />}
          </Panel>
        </div>

        {/* Meetings */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Panel title="Meetings" subtitle="Calls held and cancelled per day" className="lg:col-span-2">
            {m ? (
              <div className="space-y-5">
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Held', value: m.totals.held, icon: CalendarCheck },
                    { label: 'Upcoming', value: m.totals.upcoming, icon: CalendarClock },
                    { label: 'Cancelled', value: m.totals.cancelled, icon: CalendarX },
                  ].map((s) => (
                    <div key={s.label} className="rounded-2xl border border-border p-3">
                      <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <s.icon className="h-4 w-4" />
                        {s.label}
                      </p>
                      <p className="mt-1 text-2xl font-extrabold text-foreground tabular-nums">{fmt(s.value)}</p>
                    </div>
                  ))}
                </div>
                <StackedBarChart
                  data={m.daily}
                  series={[
                    { key: 'held', label: 'Held', color: 'var(--series-1)' },
                    { key: 'cancelled', label: 'Cancelled', color: 'var(--series-2)' },
                  ]}
                />
              </div>
            ) : (
              <Notice title={meetings === 'error' ? 'Couldn’t reach Calendly' : 'Connect Calendly to see meetings'}>
                {meetings === 'error' ? (
                  <p>Check that CALENDLY_TOKEN is a valid Personal Access Token.</p>
                ) : (
                  <p>
                    Create a Personal Access Token in Calendly (Integrations → API &amp; Webhooks) and add it as
                    CALENDLY_TOKEN in Vercel and .env.local.
                  </p>
                )}
                {a && <p>Bookings made through the site so far: {fmt(a.totals.bookings)}.</p>}
              </Notice>
            )}
          </Panel>
          <Panel title="Upcoming meetings" subtitle="Next five calls (Lagos time)">
            {m ? (
              m.upcoming.length ? (
                <ul className="divide-y divide-border">
                  {m.upcoming.map((u) => (
                    <li key={u.start + u.name} className="py-3">
                      <p className="font-semibold text-foreground">{u.invitee ?? 'Guest'}</p>
                      <p className="text-sm text-muted-foreground">
                        {lagos(u.start)} · {u.name}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-6 text-center text-sm text-muted-foreground">No upcoming meetings.</p>
              )
            ) : (
              <p className="py-6 text-center text-sm text-muted-foreground">Connect Calendly to see this.</p>
            )}
          </Panel>
        </div>

        {/* Breakdown */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Panel title="Top pages">
            {a ? <BarList items={a.topPages} empty="No page views yet." /> : <AnalyticsNotice error={analytics === 'error'} />}
          </Panel>
          <Panel title="Where visitors come from">
            {a ? <BarList items={a.referrers} empty="No visits yet." /> : <AnalyticsNotice error={analytics === 'error'} />}
          </Panel>
          <Panel title="Devices">
            {a ? <BarList items={a.devices} empty="No visits yet." /> : <AnalyticsNotice error={analytics === 'error'} />}
          </Panel>
        </div>

        {/* Account */}
        <section className={cn(card, 'flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between')}>
          <div>
            <h2 className="text-lg font-bold text-foreground">Your account</h2>
            <p className="text-sm text-muted-foreground">
              Signed in as {user.primaryEmailAddress?.emailAddress ?? 'admin'}
            </p>
          </div>
          <div className="sm:w-56">
            <ManageAccountButton />
          </div>
        </section>
      </main>
    </div>
  );
}

function AnalyticsNotice({ error }: { error: boolean }) {
  return error ? (
    <Notice title="Couldn’t load analytics">
      <p>The Redis database didn’t respond. Check the Upstash connection in Vercel.</p>
    </Notice>
  ) : (
    <Notice title="Connect the analytics database">
      <p>
        Add Upstash Redis in Vercel → Storage → Marketplace and connect it to this project. Copy its env vars into
        .env.local for local testing. Tracking starts as soon as it&apos;s connected.
      </p>
    </Notice>
  );
}
