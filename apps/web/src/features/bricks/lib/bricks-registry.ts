import { BRICK_REGISTRY } from '@nachui/ui/registry';

export interface BrickDefinition {
  id: string;
  name: string;
  description: string;
  component: string;
}

export type BrickSlug = 'login' | 'signup' | 'pricing' | 'dashboard' | 'settings';

export interface BrickCategory {
  slug: BrickSlug;
  bricks: BrickDefinition[];
}

export const BRICK_CATEGORIES: BrickCategory[] = [
  {
    slug: 'login',
    bricks: [
      {
        id: 'login-01',
        name: 'Simple login',
        description: 'A simple login form with email and password.',
        component: 'login-01',
      },
      {
        id: 'login-02',
        name: 'Login with social accounts',
        description: 'A login form with social provider buttons and separator.',
        component: 'login-02',
      },
      {
        id: 'login-03',
        name: 'Split screen login',
        description: 'A two-column login page with a cover image and testimonial.',
        component: 'login-03',
      },
    ],
  },
  {
    slug: 'signup',
    bricks: [
      {
        id: 'signup-01',
        name: 'Simple sign-up',
        description: 'A registration form with name, email, and password fields.',
        component: 'signup-01',
      },
      {
        id: 'signup-02',
        name: 'Sign-up with social accounts',
        description: 'A registration form with social providers and email.',
        component: 'signup-02',
      },
    ],
  },
  {
    slug: 'pricing',
    bricks: [
      {
        id: 'pricing-01',
        name: 'Pricing tiers',
        description: 'A 3-tier pricing grid with features and CTA buttons.',
        component: 'pricing-01',
      },
      {
        id: 'pricing-02',
        name: 'Plan comparison',
        description: 'A comparison table with a monthly/yearly toggle.',
        component: 'pricing-02',
      },
    ],
  },
  {
    slug: 'dashboard',
    bricks: [
      {
        id: 'dashboard-01',
        name: 'Overview and table',
        description: 'KPI cards and a recent invoices table.',
        component: 'dashboard-01',
      },
      {
        id: 'dashboard-02',
        name: 'Setup checklist',
        description: 'A setup checklist with steps and progress.',
        component: 'dashboard-02',
      },
    ],
  },
  {
    slug: 'settings',
    bricks: [
      {
        id: 'settings-01',
        name: 'Settings in tabs',
        description: 'Profile, security, and billing settings with tabs.',
        component: 'settings-01',
      },
      {
        id: 'settings-02',
        name: 'Notification preferences',
        description: 'A preferences panel with an advanced drawer.',
        component: 'settings-02',
      },
    ],
  },
];

export function getBrickCategory(slug: string): BrickCategory | undefined {
  return BRICK_CATEGORIES.find((c) => c.slug === slug);
}

export function getAllCategorySlugs(): string[] {
  return Object.keys(BRICK_REGISTRY);
}
