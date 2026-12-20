'use client';

import TiltCard from '@/components/TiltCard';
import { Button } from '@/components/ui/button';
import {
  Database,
  Code2,
  Cloud,
  Shield,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

const services = [
  {
    title: 'Data Solutions',
    slug: 'data',
    icon: Database,
    description:
      'Transform raw data into actionable insights with our comprehensive data engineering and analytics services.',
    features: [
      'Data Pipeline Architecture',
      'Business Intelligence',
      'Machine Learning Models',
      'Real-time Analytics',
    ],
    color: 'from-blue-500 to-cyan-500',
  },
  {
    title: 'Software Engineering',
    slug: 'software-engineering',
    icon: Code2,
    description:
      'Build scalable, maintainable software solutions with cutting-edge technologies and best practices.',
    features: [
      'Full-Stack Development',
      'Microservices Architecture',
      'API Development',
      'Code Review & Optimization',
    ],
    color: 'from-purple-500 to-pink-500',
  },
  {
    title: 'Cloud Deployment',
    slug: 'cloud-deployment',
    icon: Cloud,
    description:
      'Deploy and scale your applications with confidence using modern cloud infrastructure.',
    features: [
      'AWS, Azure & GCP',
      'Kubernetes & Docker',
      'CI/CD Pipelines',
      'Infrastructure as Code',
    ],
    color: 'from-orange-500 to-yellow-500',
  },
  {
    title: 'Security',
    slug: 'security',
    icon: Shield,
    description:
      'Protect your digital assets with comprehensive security audits and implementation.',
    features: [
      'Security Audits',
      'Penetration Testing',
      'Compliance Management',
      'Incident Response',
    ],
    color: 'from-green-500 to-emerald-500',
  },
];

export default function Services() {
  return (
    <section id="services" className="relative scroll-mt-20 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="mb-10 max-w-3xl space-y-4 md:mb-14"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <p className="section-eyebrow">Consulting services</p>
          <h2 className="text-4xl font-extrabold tracking-tight text-foreground md:text-6xl">
            Need help building yours?
          </h2>
          <p className="text-lg text-foreground/75 md:text-xl">
            The same team that builds our products can help you plan, build and scale your own.
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={service.slug}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.6, delay: index * 0.08 }}
              >
                <TiltCard className="rounded-3xl border border-border bg-card shadow-lg transition-shadow hover:shadow-2xl">
                  <div className="flex h-full flex-col gap-6 p-5 sm:p-7 md:p-8">
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${service.color} shadow-md transition-transform duration-300 group-hover/tilt:scale-110 group-hover/tilt:-rotate-6`}
                      >
                        <Icon className="h-7 w-7 text-white" />
                      </div>
                      <span className="text-5xl font-extrabold text-foreground/10">0{index + 1}</span>
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold text-foreground">{service.title}</h3>
                      <p className="text-foreground/75">{service.description}</p>
                    </div>
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {service.features.map((feature) => (
                        <li key={feature} className="flex items-center gap-2 text-sm font-medium text-foreground">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <Link href={`/services/${service.slug}`} className="mt-auto">
                      <Button variant="outline" className="group/btn w-full">
                        Learn more
                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                      </Button>
                    </Link>
                  </div>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
