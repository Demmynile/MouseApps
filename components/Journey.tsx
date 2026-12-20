'use client';

import { motion, useScroll, useSpring } from 'framer-motion';
import { Compass, Map as MapIcon, Rocket, TrendingUp } from 'lucide-react';
import { useRef } from 'react';

const journeySteps = [
  {
    number: '01',
    title: 'Discovery',
    icon: Compass,
    description:
      'We dive deep into your business goals, challenges, and current infrastructure to understand your unique needs.',
  },
  {
    number: '02',
    title: 'Strategy',
    icon: MapIcon,
    description: 'Together, we craft a clear roadmap and technical strategy tailored to your objectives.',
  },
  {
    number: '03',
    title: 'Build',
    icon: Rocket,
    description: 'Our team designs and ships with precision, keeping you informed at every milestone.',
  },
  {
    number: '04',
    title: 'Growth',
    icon: TrendingUp,
    description: 'We support your success with ongoing optimization, training, and continuous improvement.',
  },
];

export default function Journey() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 55%'] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <section id="about" className="relative scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="mb-10 max-w-3xl space-y-4 md:mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <p className="section-eyebrow">How we work</p>
          <h2 className="text-4xl font-extrabold tracking-tight text-foreground md:text-6xl">
            From idea to launch, together.
          </h2>
        </motion.div>

        <div ref={ref} className="relative">
          {/* Track + scroll-linked progress line */}
          <div aria-hidden className="absolute top-7 bottom-7 left-7 w-0.5 bg-border lg:top-7 lg:right-[12.5%] lg:bottom-auto lg:left-[12.5%] lg:h-0.5 lg:w-auto">
            <motion.div
              className="h-full w-full origin-top bg-gradient-to-b from-primary to-pink-500 lg:hidden"
              style={{ scaleY: progress }}
            />
            <motion.div
              className="hidden h-full w-full origin-left bg-gradient-to-r from-primary to-pink-500 lg:block"
              style={{ scaleX: progress }}
            />
          </div>

          <ol className="grid gap-10 lg:grid-cols-4 lg:gap-6">
            {journeySteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.li
                  key={step.number}
                  className="relative flex gap-5 lg:flex-col lg:items-center lg:text-center"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: 0.5, delay: index * 0.12 }}
                >
                  <motion.span
                    className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-foreground text-background shadow-lg"
                    whileHover={{ rotate: -8, scale: 1.1 }}
                  >
                    <Icon className="h-6 w-6" />
                  </motion.span>
                  <div className="space-y-2 pt-1 lg:pt-4">
                    <p className="text-sm font-bold tracking-widest text-primary">STEP {step.number}</p>
                    <h3 className="text-2xl font-bold text-foreground">{step.title}</h3>
                    <p className="leading-relaxed text-foreground/75">{step.description}</p>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
