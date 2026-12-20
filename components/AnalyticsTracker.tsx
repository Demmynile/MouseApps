'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const ADMIN_FLAG = 'ma_admin';

function send(payload: Record<string, unknown>) {
  const body = JSON.stringify(payload);
  if (navigator.sendBeacon) {
    navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }));
  } else {
    void fetch('/api/track', { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'application/json' } });
  }
}

function isExcluded(path: string) {
  return (
    path.startsWith('/dashboard') ||
    path.startsWith('/admin') ||
    localStorage.getItem(ADMIN_FLAG) === '1' ||
    navigator.doNotTrack === '1'
  );
}

function visitorId(): string {
  let id = localStorage.getItem('ma_vid');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('ma_vid', id);
  }
  return id;
}

/** Readable name for a clicked link or button, or null to ignore it. */
function clickName(target: Element): string | null {
  const el = target.closest<HTMLElement>('[data-track], a[href]');
  if (!el) return null;
  if (el.dataset.track) return el.dataset.track;
  const href = el.getAttribute('href') ?? '';
  if (href.startsWith('mailto:')) return 'Email link';
  if (href.startsWith('tel:')) return 'Phone link';
  if (href.includes('wa.me')) return 'WhatsApp';
  if (href.includes('#contact')) return 'Book a call';
  if (href.includes('#products')) return 'View products';
  if (href.includes('#services')) return 'View services';
  if (href.startsWith('/services/')) return `Service: ${href.replace('/services/', '')}`;
  if (/^https?:/.test(href)) return `Outbound: ${new URL(href).hostname}`;
  return null;
}

/** Records page views, clicks and Calendly bookings for the admin dashboard. */
export default function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || isExcluded(pathname)) return;
    send({ type: 'pageview', path: pathname, visitorId: visitorId(), referrer: document.referrer });
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || isExcluded(location.pathname)) return;
      const name = clickName(e.target);
      if (name) send({ type: 'click', name, path: location.pathname });
    };
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== 'https://calendly.com' || isExcluded(location.pathname)) return;
      const data = e.data as { event?: string } | undefined;
      if (data?.event === 'calendly.event_scheduled') send({ type: 'booking', path: location.pathname });
    };
    document.addEventListener('click', onClick, { capture: true });
    window.addEventListener('message', onMessage);
    return () => {
      document.removeEventListener('click', onClick, { capture: true });
      window.removeEventListener('message', onMessage);
    };
  }, []);

  return null;
}

/** Marks this browser as the admin's so their own visits aren't counted. */
export function MarkAdminBrowser() {
  useEffect(() => {
    localStorage.setItem(ADMIN_FLAG, '1');
  }, []);
  return null;
}
