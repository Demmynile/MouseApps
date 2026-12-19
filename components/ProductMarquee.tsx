import { products } from '@/lib/products';

export default function ProductMarquee() {
  const row = [...products, ...products];

  return (
    <div className="relative overflow-hidden border-y border-border/60 bg-foreground py-5 text-background">
      <div className="marquee flex w-max gap-12 whitespace-nowrap">
        {[0, 1].map((copy) => (
          <div key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center gap-12">
            {row.map((p, i) => (
              <span key={`${p.slug}-${i}`} className="flex items-center gap-12 text-2xl font-extrabold tracking-tight md:text-3xl">
                {p.name}
                <span className="text-primary">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
