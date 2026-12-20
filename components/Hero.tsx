'use client';

import { Button } from '@/components/ui/button';
import { ArrowRight, CalendarDays, MousePointerClick, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import { products } from '@/lib/products';
import { useProductStore } from '@/store/useProductStore';
import { cn } from '@/lib/utils';

const Hero3D = dynamic(() => import('./Hero3D'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-48 w-48 animate-pulse rounded-full bg-gradient-to-br from-primary/30 to-pink-400/30 blur-2xl" />
    </div>
  ),
});

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
};

export default function Hero() {
  const selected = useProductStore((s) => s.selected);
  const select = useProductStore((s) => s.select);

  return (
    <section className="relative overflow-hidden pt-24 pb-10 md:pt-32 md:pb-16 lg:min-h-screen lg:pb-24">
      {/* Background glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute right-0 bottom-0 h-80 w-80 rounded-full bg-pink-400/15 blur-3xl" />
        <div className="hero-grid absolute inset-0" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <motion.div
          className="space-y-8 text-center lg:text-left"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.1 } } }}
        >
          <motion.div variants={fadeUp}>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-background/80 px-4 py-2 text-sm font-semibold text-foreground shadow-sm backdrop-blur">
              <Sparkles className="h-4 w-4 text-primary" />
              5 products, built in-house
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="text-5xl leading-[1.05] font-extrabold tracking-tight text-foreground sm:text-6xl lg:text-7xl"
          >
            We build apps
            <br />
            <span className="text-gradient-animated">people love to use.</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mx-auto max-w-xl text-lg leading-relaxed text-foreground/80 md:text-xl lg:mx-0"
          >
            MouseApps designs, builds and ships apps like Cutty and StrongerHR, and helps teams do the same
            with expert consulting in data, software, cloud and security.
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start"
          >
            <Link href="/#products" data-track="Hero: Explore our products">
              <Button size="lg" className="group h-auto w-full px-7 py-4 text-base shadow-lg shadow-primary/25 sm:w-auto">
                Explore our products
                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link href="/#contact" data-track="Hero: Book a free call">
              <Button size="lg" variant="outline" className="h-auto w-full bg-background/80 px-7 py-4 text-base sm:w-auto">
                <CalendarDays className="mr-2 h-5 w-5" />
                Book a free call
              </Button>
            </Link>
          </motion.div>

          {/* Product chips: pick one and the 3D orb and showcase follow */}
          <motion.div variants={fadeUp} className="space-y-3">
            <p className="text-sm font-medium text-muted-foreground">Tap a product to preview it</p>
            <div className="flex flex-wrap justify-center gap-2 lg:justify-start">
              {products.map((p) => {
                const Icon = p.icon;
                const isActive = p.slug === selected;
                return (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => select(p.slug)}
                    data-track={`Hero chip: ${p.name}`}
                    aria-pressed={isActive}
                    className={cn(
                      'inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition-all',
                      isActive
                        ? 'border-transparent bg-foreground text-background shadow-md'
                        : 'border-border bg-background/80 text-foreground hover:-translate-y-0.5 hover:border-primary/40',
                    )}
                  >
                    <span className={cn('flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br', p.gradient)}>
                      <Icon className="h-3 w-3 text-white" />
                    </span>
                    {p.name}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>

        {/* 3D scene */}
        <motion.div
          className="relative h-[300px] sm:h-[420px] lg:h-[580px]"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
        >
          <Hero3D />
          <div className="pointer-events-none absolute bottom-2 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-foreground/80 backdrop-blur">
            <MousePointerClick className="h-3.5 w-3.5 text-primary" />
            <span className="hidden sm:inline">Move your mouse · click the orb</span>
            <span className="sm:hidden">Tap the orb to switch products</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
