import { SignIn } from '@clerk/nextjs';
import { auth } from '@clerk/nextjs/server';
import { ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Admin sign in | MouseApps',
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const { userId } = await auth();
  if (userId) redirect('/dashboard');

  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-12">
      <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 -z-10" />
      <div className="w-full max-w-md space-y-6">
        <div className="space-y-3 text-center">
          <Link href="/" className="inline-flex items-center gap-1" aria-label="MouseApps home">
            <div
              aria-hidden
              className="h-12 w-12 bg-gradient-to-br from-foreground via-primary to-accent"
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
            <span className="text-2xl font-extrabold text-foreground">MouseApps.</span>
          </Link>
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-sm font-semibold text-foreground">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Admin area
          </p>
          <h1 className="text-2xl font-bold text-foreground">Sign in to your dashboard</h1>
        </div>
        <div className="flex justify-center">
          <SignIn routing="hash" forceRedirectUrl="/dashboard" withSignUp={false} />
        </div>
        <p className="text-center text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground hover:underline">
            ← Back to mouseapps.tech
          </Link>
        </p>
      </div>
    </main>
  );
}
