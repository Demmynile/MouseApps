import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ClerkProvider } from '@clerk/nextjs';
import "./globals.css";
import AnalyticsTracker from "@/components/AnalyticsTracker";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "MouseApps | Apps people love to use",
  description: "MouseApps builds Cutty, JobCircle, Visz, NativeEar and StrongerHR, and offers expert consulting in data, software engineering, cloud and security.",
  keywords: ["Cutty", "JobCircle", "Visz", "NativeEar", "StrongerHR", "AI video generator", "short drama videos", "reels", "consulting", "software engineering", "cloud deployment", "data analytics", "cybersecurity"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body
          className={`${plusJakarta.variable} antialiased font-sans`}
        >
          {children}
          <AnalyticsTracker />
        </body>
      </html>
    </ClerkProvider>
  );
}
