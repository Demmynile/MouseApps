'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CheckCircle2, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import TiltCard from '@/components/TiltCard';
import { products, type Product } from '@/lib/products';
import { useProductStore } from '@/store/useProductStore';
import { cn } from '@/lib/utils';

const AUTOPLAY_MS = 7000;

function PhoneMockup({ product }: { product: Product }) {
  const Icon = product.icon;
  return (
    <div className="relative mx-auto w-[230px] [transform:translateZ(40px)]">
      <div className={cn('absolute -inset-6 rounded-[3rem] bg-gradient-to-br opacity-40 blur-2xl', product.gradient)} />
      <div className="relative rounded-[2.6rem] border-[7px] border-neutral-900 bg-neutral-900 shadow-2xl">
        <div className="absolute top-2 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-neutral-900" />
        <div className="flex h-[440px] flex-col overflow-hidden rounded-[2.1rem] bg-white text-neutral-900">
          <div className={cn('bg-gradient-to-br px-4 pt-10 pb-6 text-white', product.gradient)}>
            <div className="flex items-center gap-2 text-sm font-bold">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/25">
                <Icon className="h-4 w-4" />
              </span>
              {product.name}
            </div>
            <p className="mt-4 text-lg leading-tight font-extrabold">{product.screen.title}</p>
          </div>
          <div className="flex-1 space-y-2.5 p-3">
            {product.screen.items.map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + i * 0.1 }}
                className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-2.5"
              >
                <span className={cn('h-8 w-8 shrink-0 rounded-lg bg-gradient-to-br', product.gradient)} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold">{item.label}</span>
                  <span className="block truncate text-[11px] text-neutral-600">{item.meta}</span>
                </span>
                <ChevronRight className="h-3.5 w-3.5 text-neutral-400" />
              </motion.div>
            ))}
          </div>
          <div className="p-3">
            <div className={cn('rounded-xl bg-gradient-to-r py-2.5 text-center text-xs font-bold text-white', product.gradient)}>
              {product.screen.cta}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Products() {
  const selected = useProductStore((s) => s.selected);
  const userPicked = useProductStore((s) => s.userPicked);
  const select = useProductStore((s) => s.select);
  const reduceMotion = useReducedMotion();
  const [hovering, setHovering] = useState(false);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  const index = Math.max(0, products.findIndex((p) => p.slug === selected));
  const product = products[index];
  const autoplay = !userPicked && !hovering && inView && !reduceMotion;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!autoplay) return;
    const id = setTimeout(() => select(products[(index + 1) % products.length].slug, false), AUTOPLAY_MS);
    return () => clearTimeout(id);
  }, [autoplay, index, select]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const step = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
    const next = products[(index + step + products.length) % products.length];
    select(next.slug);
    document.getElementById(`product-tab-${next.slug}`)?.focus();
  };

  const Icon = product.icon;

  return (
    <section id="products" ref={sectionRef} className="relative scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="mb-10 max-w-3xl space-y-4 md:mb-14"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <p className="section-eyebrow">Our products</p>
          <h2 className="text-4xl font-extrabold tracking-tight text-foreground md:text-6xl">
            Five apps. <span className="text-gradient-animated">Built by us.</span>
          </h2>
          <p className="text-lg text-foreground/75 md:text-xl">
            Real products used by real customers. Pick one to see what it does.
          </p>
        </motion.div>

        <div
          className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]"
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
        >
          {/* Product list */}
          <div role="tablist" aria-label="MouseApps products" aria-orientation="vertical" onKeyDown={onKeyDown} className="scrollbar-hide -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 lg:flex-col lg:overflow-visible lg:pb-0">
            {products.map((p) => {
              const PIcon = p.icon;
              const active = p.slug === selected;
              return (
                <button
                  key={p.slug}
                  id={`product-tab-${p.slug}`}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  aria-controls="product-panel"
                  tabIndex={active ? 0 : -1}
                  onClick={() => select(p.slug)}
                  data-track={`Product tab: ${p.name}`}
                  className={cn(
                    'group relative flex min-w-[190px] shrink-0 snap-start items-center gap-3 overflow-hidden rounded-2xl border p-3 text-left transition-all sm:min-w-[220px] sm:gap-4 sm:p-4 lg:min-w-0',
                    active
                      ? 'border-foreground/15 bg-card shadow-xl'
                      : 'border-border bg-background/60 hover:border-foreground/15 hover:bg-card/70',
                  )}
                >
                  <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-md transition-transform group-hover:scale-110 group-hover:rotate-6', p.gradient)}>
                    <PIcon className="h-6 w-6 text-white" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-lg font-bold text-foreground">{p.name}</span>
                    <span className="block text-sm text-muted-foreground">{p.category}</span>
                  </span>
                  {active && autoplay && (
                    <motion.span
                      key={`${p.slug}-progress`}
                      className={cn('absolute bottom-0 left-0 h-1 bg-gradient-to-r', p.gradient)}
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: AUTOPLAY_MS / 1000, ease: 'linear' }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Product detail */}
          <div id="product-panel" role="tabpanel" aria-labelledby={`product-tab-${product.slug}`} className="lg:min-h-[560px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={product.slug}
                initial={{ opacity: 0, y: 24, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.98 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="h-full"
              >
                <TiltCard max={5} spotlight={`${product.hex}33`} className="rounded-3xl border border-border bg-card shadow-2xl">
                  <div className="grid h-full items-center gap-8 p-5 sm:p-6 md:grid-cols-[minmax(0,1fr)_auto] md:p-10">
                    <div className="space-y-6">
                      <div className="flex items-center gap-3">
                        <span className={cn('flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br', product.gradient)}>
                          <Icon className="h-5 w-5 text-white" />
                        </span>
                        <span className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-foreground/80">
                          {product.category}
                        </span>
                      </div>
                      <div className="space-y-3">
                        <h3 className="text-3xl font-extrabold tracking-tight text-foreground md:text-4xl">{product.name}</h3>
                        <p className="text-xl font-semibold text-foreground">{product.tagline}</p>
                        <p className="leading-relaxed text-foreground/75">{product.description}</p>
                      </div>
                      <ul className="grid gap-2.5 sm:grid-cols-2">
                        {product.features.map((f, i) => (
                          <motion.li
                            key={f}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.15 + i * 0.05 }}
                            className="flex items-start gap-2 text-sm font-medium text-foreground"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                            {f}
                          </motion.li>
                        ))}
                      </ul>
                      <Link href={product.href ?? '/#contact'} data-track={`Ask about ${product.name}`} {...(product.href ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                        <Button size="lg" className="group mt-2 w-full sm:w-auto">
                          {product.href ? `Visit ${product.name}` : `Ask us about ${product.name}`}
                          <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </Button>
                      </Link>
                    </div>
                    <PhoneMockup product={product} />
                  </div>
                </TiltCard>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
