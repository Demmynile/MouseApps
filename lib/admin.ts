import 'server-only';
import type { User } from '@clerk/nextjs/server';

/** Emails allowed into the admin dashboard, from ADMIN_EMAILS (comma-separated). */
export function isAdmin(user: User | null): boolean {
  if (!user) return false;
  const allowed = (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (!allowed.length) return false;
  return user.emailAddresses.some(
    (e) => e.verification?.status === 'verified' && allowed.includes(e.emailAddress.toLowerCase()),
  );
}
