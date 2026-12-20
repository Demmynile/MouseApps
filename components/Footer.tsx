'use client';

import Link from 'next/link';
import { ArrowRight, CalendarDays, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { motion } from 'framer-motion';
import { products } from '@/lib/products';

const EMAIL = 'admin@mouseapps.tech';
const PHONE_DISPLAY = '+234 813 434 6887';
const PHONE_TEL = '+2348134346887';
const WHATSAPP = 'https://wa.me/2348134346887';

const services = [
  { href: '/services/data', label: 'Data Solutions' },
  { href: '/services/software-engineering', label: 'Software Engineering' },
  { href: '/services/cloud-deployment', label: 'Cloud Deployment' },
  { href: '/services/security', label: 'Security' },
];

const linkClass =
  'inline-flex min-h-11 items-center text-base text-white/85 transition-colors hover:text-white hover:underline underline-offset-4 sm:min-h-0 sm:py-1';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    // Always a solid dark block with bright text, so it stands out in light and dark mode.
    <footer className="relative mt-16 border-t border-white/10 bg-neutral-950 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Call to action */}
        <motion.div
          className="relative mt-12 overflow-hidden rounded-3xl sm:mt-16 bg-gradient-to-br from-primary via-violet-600 to-pink-600 p-6 shadow-2xl sm:p-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl md:text-4xl">
                Have an idea? Let&apos;s build it together.
              </h2>
              <p className="text-base text-white/90 sm:text-lg">
                Book a free 30-minute call, or send us a message on WhatsApp or email.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/#contact"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 font-semibold text-neutral-950 shadow-lg transition-transform hover:-translate-y-0.5"
              >
                <CalendarDays className="h-5 w-5" />
                Book a free call
              </Link>
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-white/80 px-6 font-semibold text-white transition-colors hover:bg-white/10"
              >
                <MessageCircle className="h-5 w-5" />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 sm:py-14 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-1" aria-label="MouseApps home">
              <div
                aria-hidden
                className="h-14 w-14 bg-white"
                style={{
                  WebkitMaskImage: 'url(/mouselabs-icon.png)',
                  maskImage: 'url(/mouselabs-icon.png)',
                  WebkitMaskSize: 'contain',
                  maskSize: 'contain',
                  WebkitMaskRepeat: 'no-repeat',
                  maskRepeat: 'no-repeat',
                  WebkitMaskPosition: 'center',
                  maskPosition: 'center',
                }}
              />
              <span className="text-2xl font-extrabold text-white">MouseApps.</span>
            </Link>
            <p className="max-w-sm text-base leading-relaxed text-white/80">
              We build apps people love to use, and help businesses build theirs with data, software, cloud and
              security expertise.
            </p>
          </div>

          {/* Products */}
          <nav aria-label="Products">
            <h3 className="mb-3 text-sm font-bold tracking-widest text-white uppercase">Products</h3>
            <ul className="grid grid-cols-2 gap-x-4 sm:grid-cols-1">
              {products.map((p) => (
                <li key={p.slug}>
                  <Link href="/#products" className={linkClass}>
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Services */}
          <nav aria-label="Services">
            <h3 className="mb-3 text-sm font-bold tracking-widest text-white uppercase">Services</h3>
            <ul>
              {services.map((s) => (
                <li key={s.href}>
                  <Link href={s.href} className={linkClass}>
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h3 className="mb-3 text-sm font-bold tracking-widest text-white uppercase">Contact us</h3>
            <ul className="space-y-1">
              <li>
                <a href={`mailto:${EMAIL}`} className={`${linkClass} gap-3 break-all`}>
                  <Mail className="h-5 w-5 shrink-0 text-violet-300" />
                  {EMAIL}
                </a>
              </li>
              <li>
                <a href={`tel:${PHONE_TEL}`} className={`${linkClass} gap-3`}>
                  <Phone className="h-5 w-5 shrink-0 text-violet-300" />
                  {PHONE_DISPLAY}
                </a>
              </li>
              <li className="flex min-h-11 items-center gap-3 text-base text-white/85 sm:min-h-0 sm:py-1">
                <MapPin className="h-5 w-5 shrink-0 text-violet-300" />
                Lagos, Nigeria
              </li>
            </ul>
            <Link
              href="/#contact"
              className="mt-4 inline-flex items-center gap-2 font-semibold text-white hover:underline underline-offset-4"
            >
              Book a free call
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-white/15 pt-6 pb-24 text-center sm:pb-6 text-sm text-white/70 sm:flex-row sm:text-left">
          <p>&copy; {currentYear} MouseApps. All rights reserved.</p>
          <p>Made in Lagos, Nigeria</p>
        </div>
      </div>
    </footer>
  );
}
