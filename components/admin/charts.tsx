'use client';

import { useEffect, useRef, useState } from 'react';

export interface Series {
  key: string;
  label: string;
  /** CSS colour, e.g. var(--series-1) */
  color: string;
}

type Row = { day: string };

/** Numeric value of a series on a row. */
const val = (r: Row, key: string) => Number((r as unknown as Record<string, unknown>)[key]) || 0;

const fmtDay = (day: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`));
const fmtNum = (n: number) => new Intl.NumberFormat('en-GB').format(n);

function niceMax(v: number) {
  if (v <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(600);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(260, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

function Legend({ series }: { series: Series[] }) {
  if (series.length < 2) return null;
  return (
    <ul className="flex flex-wrap gap-4 text-sm text-foreground/80">
      {series.map((s) => (
        <li key={s.key} className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
          {s.label}
        </li>
      ))}
    </ul>
  );
}

function TableView({ data, series }: { data: Row[]; series: Series[] }) {
  return (
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer text-muted-foreground hover:text-foreground">View as table</summary>
      <div className="mt-2 max-h-64 overflow-auto rounded-xl border border-border">
        <table className="w-full text-left">
          <thead className="sticky top-0 bg-card">
            <tr>
              <th className="px-3 py-2 font-semibold">Date</th>
              {series.map((s) => (
                <th key={s.key} className="px-3 py-2 text-right font-semibold">
                  {s.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((r) => (
              <tr key={r.day} className="border-t border-border">
                <td className="px-3 py-1.5">{fmtDay(r.day)}</td>
                {series.map((s) => (
                  <td key={s.key} className="px-3 py-1.5 text-right tabular-nums">
                    {fmtNum(val(r, s.key))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

const PAD = { top: 12, right: 12, bottom: 28, left: 40 };

function Axes({ w, h, max, data }: { w: number; h: number; max: number; data: Row[] }) {
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const innerH = h - PAD.top - PAD.bottom;
  const labelIdx = [...new Set([0, Math.floor((data.length - 1) / 2), data.length - 1])];
  const x = (i: number) => PAD.left + (data.length <= 1 ? 0 : (i / (data.length - 1)) * (w - PAD.left - PAD.right));
  return (
    <g className="text-[11px]" fill="currentColor">
      {ticks.map((t) => {
        const y = PAD.top + innerH - (t / max) * innerH;
        return (
          <g key={t}>
            <line x1={PAD.left} x2={w - PAD.right} y1={y} y2={y} stroke="var(--border)" strokeWidth={1} />
            <text x={PAD.left - 8} y={y + 4} textAnchor="end" className="fill-muted-foreground">
              {fmtNum(Math.round(t))}
            </text>
          </g>
        );
      })}
      {labelIdx.map((i) => (
        <text
          key={i}
          x={x(i)}
          y={h - 8}
          textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'}
          className="fill-muted-foreground"
        >
          {fmtDay(data[i].day)}
        </text>
      ))}
    </g>
  );
}

function Tooltip({ left, row, series, width }: { left: number; row: Row; series: Series[]; width: number }) {
  const flip = left > width - 170;
  return (
    <div
      className="pointer-events-none absolute top-2 z-10 min-w-36 rounded-xl border border-border bg-popover px-3 py-2 text-sm shadow-lg"
      style={{ left: flip ? undefined : left + 12, right: flip ? width - left + 12 : undefined }}
    >
      <p className="mb-1 font-semibold text-foreground">{fmtDay(row.day)}</p>
      {series.map((s) => (
        <p key={s.key} className="flex items-center justify-between gap-4 text-foreground/80">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
            {s.label}
          </span>
          <span className="font-semibold text-foreground tabular-nums">{fmtNum(val(row, s.key))}</span>
        </p>
      ))}
    </div>
  );
}

/** Line chart over days with a crosshair tooltip. */
export function TimeSeriesChart({ data, series, height = 240 }: { data: Row[]; series: Series[]; height?: number }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(Math.max(1, ...data.flatMap((r) => series.map((s) => val(r, s.key)))));
  const innerW = w - PAD.left - PAD.right;
  const innerH = height - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH;

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rel = (e.clientX - rect.left) / rect.width;
    setHover(Math.max(0, Math.min(data.length - 1, Math.round(rel * (data.length - 1)))));
  };

  return (
    <div className="space-y-3">
      <Legend series={series} />
      <div ref={ref} className="relative text-muted-foreground">
        <svg width={w} height={height} role="img" aria-label={`${series.map((s) => s.label).join(' and ')} per day`}>
          <Axes w={w} h={height} max={max} data={data} />
          {series.map((s, si) => {
            const pts = data.map((r, i) => `${x(i)},${y(val(r, s.key))}`).join(' ');
            return (
              <g key={s.key}>
                {si === 0 && (
                  <polygon
                    points={`${x(0)},${y(0)} ${pts} ${x(data.length - 1)},${y(0)}`}
                    fill={s.color}
                    opacity={0.1}
                  />
                )}
                <polyline points={pts} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              </g>
            );
          })}
          {hover !== null && (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + innerH} stroke="var(--foreground)" strokeOpacity={0.3} />
              {series.map((s) => (
                <circle
                  key={s.key}
                  cx={x(hover)}
                  cy={y(val(data[hover], s.key))}
                  r={4.5}
                  fill={s.color}
                  stroke="var(--card)"
                  strokeWidth={2}
                />
              ))}
            </g>
          )}
          <rect
            x={PAD.left}
            y={0}
            width={innerW}
            height={height}
            fill="transparent"
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
          />
        </svg>
        {hover !== null && <Tooltip left={x(hover)} row={data[hover]} series={series} width={w} />}
      </div>
      <TableView data={data} series={series} />
    </div>
  );
}

/** Stacked bars per day with a hover tooltip. */
export function StackedBarChart({ data, series, height = 220 }: { data: Row[]; series: Series[]; height?: number }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const totals = data.map((r) => series.reduce((s, se) => s + val(r, se.key), 0));
  const max = niceMax(Math.max(1, ...totals));
  const innerW = w - PAD.left - PAD.right;
  const innerH = height - PAD.top - PAD.bottom;
  const slot = innerW / Math.max(1, data.length);
  const barW = Math.max(2, Math.min(28, slot - 2));
  const y = (v: number) => (v / max) * innerH;
  const base = PAD.top + innerH;

  return (
    <div className="space-y-3">
      <Legend series={series} />
      <div ref={ref} className="relative text-muted-foreground">
        <svg width={w} height={height} role="img" aria-label={`${series.map((s) => s.label).join(' and ')} per day`}>
          <Axes w={w} h={height} max={max} data={data} />
          {data.map((r, i) => {
            let acc = 0;
            const cx = PAD.left + slot * i + (slot - barW) / 2;
            return (
              // biome-ignore lint/a11y/noStaticElementInteractions: hover-only tooltip; data is also in the table view
              <g key={r.day} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}>
                <rect x={PAD.left + slot * i} y={PAD.top} width={slot} height={innerH} fill="transparent" />
                {series.map((s, si) => {
                  const v = val(r, s.key);
                  if (!v) return null;
                  const h = y(v);
                  const top = base - acc - h;
                  acc += h;
                  const isTop = series.slice(si + 1).every((n) => !val(r, n.key));
                  return (
                    <rect
                      key={s.key}
                      x={cx}
                      y={top}
                      width={barW}
                      height={Math.max(0, h - (isTop ? 0 : 2))}
                      rx={isTop ? Math.min(4, barW / 2) : 0}
                      fill={s.color}
                      opacity={hover === null || hover === i ? 1 : 0.55}
                    />
                  );
                })}
              </g>
            );
          })}
        </svg>
        {hover !== null && (
          <Tooltip left={PAD.left + slot * hover + slot / 2} row={data[hover]} series={series} width={w} />
        )}
      </div>
      <TableView data={data} series={series} />
    </div>
  );
}

/** Horizontal ranked bars (top pages, top clicks, referrers). */
export function BarList({ items, color = 'var(--series-1)', empty }: { items: { label: string; value: number }[]; color?: string; empty: string }) {
  if (!items.length) return <p className="py-6 text-center text-sm text-muted-foreground">{empty}</p>;
  const max = Math.max(...items.map((i) => i.value));
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item.label} title={`${item.label}: ${fmtNum(item.value)}`} className="group">
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate text-foreground">{item.label}</span>
            <span className="shrink-0 font-semibold text-foreground tabular-nums">{fmtNum(item.value)}</span>
          </div>
          <div className="h-2 rounded-full bg-muted">
            <div
              className="h-2 rounded-full transition-opacity group-hover:opacity-80"
              style={{ width: `${Math.max(2, (item.value / max) * 100)}%`, background: color }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
