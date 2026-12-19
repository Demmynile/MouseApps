'use client';

import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useEffect, useState } from 'react';

/** Soft light that follows the mouse across the page (mouse devices only). */
export default function CursorGlow() {
  const reduceMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const x = useSpring(useMotionValue(-1000), { stiffness: 120, damping: 20 });
  const y = useSpring(useMotionValue(-1000), { stiffness: 120, damping: 20 });
  const background = useMotionTemplate`radial-gradient(500px circle at ${x}px ${y}px, color-mix(in oklch, var(--primary) 14%, transparent), transparent 70%)`;

  useEffect(() => {
    if (reduceMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    setEnabled(true);
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduceMotion, x, y]);

  if (!enabled) return null;
  return <motion.div aria-hidden className="pointer-events-none fixed inset-0 -z-10" style={{ background }} />;
}
