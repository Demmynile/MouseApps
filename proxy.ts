import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isProtectedRoute = createRouteMatcher([
  '/dashboard(.*)',
  '/billing(.*)',
]);

export default clerkMiddleware(async (auth, req) => {
  // Signed-out visitors are sent to the admin login page. The dashboard page
  // itself also checks that the signed-in user is on the ADMIN_EMAILS list.
  if (isProtectedRoute(req)) {
    await auth.protect({ unauthenticatedUrl: new URL('/admin', req.url).toString() });
  }
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
