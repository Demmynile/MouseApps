import {
  Scissors,
  Briefcase,
  BarChart3,
  Headphones,
  Users,
  type LucideIcon,
} from 'lucide-react';

export interface Product {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  features: string[];
  icon: LucideIcon;
  /** Tailwind gradient classes */
  gradient: string;
  /** Hex colour used by the 3D scene */
  hex: string;
  /** Optional public link (website / app store). Falls back to the contact section. */
  href?: string;
  /** Mock phone screen shown in the showcase */
  screen: {
    title: string;
    items: { label: string; meta: string }[];
    cta: string;
  };
}

export const products: Product[] = [
  {
    slug: 'cutty',
    name: 'Cutty',
    category: 'Beauty & Grooming',
    tagline: 'The easiest way to book your next haircut, braids or wig install.',
    description:
      'Find top stylists near you, see real-time availability and book in seconds. Preview styles on your own photo with AI, chat with your stylist, shop their favourite products and earn rewards on every visit.',
    features: [
      'Find top stylists near you',
      'Real-time availability, book in seconds',
      'Preview styles on your own photo with AI',
      'Chat with your stylist',
      'Shop your stylist’s favourite products',
      'Earn rewards on every visit',
    ],
    icon: Scissors,
    gradient: 'from-pink-500 to-orange-400',
    hex: '#f472b6',
    screen: {
      title: 'Book your next look',
      items: [
        { label: 'Knotless braids', meta: 'Today · 2:30 pm' },
        { label: 'Skin fade', meta: 'Tomorrow · 10:00 am' },
        { label: 'Wig install', meta: 'Sat · 1:00 pm' },
      ],
      cta: 'Book in seconds',
    },
  },
  // DRAFT copy below: confirm/replace the JobCircle, Visz, NativeEar and StrongerHR text.
  {
    slug: 'jobcircle',
    name: 'JobCircle',
    category: 'Careers',
    tagline: 'Find your next job through the people you already know.',
    description:
      'JobCircle brings job openings, referrals and applications together in one place, so you can lean on your network and keep track of every opportunity.',
    features: [
      'Discover roles that match your skills',
      'Ask your circle for referrals',
      'Track every application in one place',
      'Get notified when new roles open',
    ],
    icon: Briefcase,
    gradient: 'from-blue-500 to-cyan-400',
    hex: '#38bdf8',
    screen: {
      title: 'Roles in your circle',
      items: [
        { label: 'Product Designer', meta: '2 referrals available' },
        { label: 'Frontend Engineer', meta: 'Applied · In review' },
        { label: 'Data Analyst', meta: 'New · Posted today' },
      ],
      cta: 'Ask for a referral',
    },
  },
  {
    slug: 'visz',
    name: 'Visz',
    category: 'Data & Analytics',
    tagline: 'Turn your data into visuals anyone can understand.',
    description:
      'Visz connects to your data and turns it into clear, shareable charts and dashboards, so your whole team can see what is happening at a glance.',
    features: [
      'Connect your data sources',
      'Build charts without code',
      'Share live dashboards with your team',
      'Spot trends at a glance',
    ],
    icon: BarChart3,
    gradient: 'from-violet-500 to-indigo-400',
    hex: '#a78bfa',
    screen: {
      title: 'This week at a glance',
      items: [
        { label: 'Revenue', meta: 'Dashboard · updated 2 min ago' },
        { label: 'Signups', meta: 'Chart · shared with team' },
        { label: 'Retention', meta: 'Report · weekly' },
      ],
      cta: 'Create a chart',
    },
  },
  {
    slug: 'nativeear',
    name: 'NativeEar',
    category: 'Language Learning',
    tagline: 'Train your ear to understand languages like a native.',
    description:
      'NativeEar helps you learn by listening to real, natural speech, building your listening skills step by step until everyday conversations make sense.',
    features: [
      'Listen to real, natural speech',
      'Lessons that adapt to your level',
      'Practise a little every day',
      'Track your listening progress',
    ],
    icon: Headphones,
    gradient: 'from-emerald-500 to-teal-400',
    hex: '#34d399',
    screen: {
      title: 'Today’s listening',
      items: [
        { label: 'At the market', meta: '3 min · Beginner' },
        { label: 'Ordering coffee', meta: '2 min · Beginner' },
        { label: 'Small talk', meta: '4 min · Intermediate' },
      ],
      cta: 'Start listening',
    },
  },
  {
    slug: 'strongerhr',
    name: 'StrongerHR',
    category: 'People & HR',
    tagline: 'Simple HR tools that help your team grow stronger.',
    description:
      'StrongerHR keeps people management in one place, from onboarding and time off to check-ins and performance, so managers can focus on their team.',
    features: [
      'Smooth onboarding for new hires',
      'Time-off requests and approvals',
      'Regular check-ins and feedback',
      'All employee records in one place',
    ],
    icon: Users,
    gradient: 'from-amber-500 to-yellow-400',
    hex: '#fbbf24',
    screen: {
      title: 'Your team today',
      items: [
        { label: 'New starter onboarding', meta: '3 of 5 steps done' },
        { label: 'Time-off request', meta: 'Awaiting approval' },
        { label: 'Weekly check-in', meta: 'Due Friday' },
      ],
      cta: 'Open dashboard',
    },
  },
];
