'use client';

import dynamic from 'next/dynamic';

export const IconsBrowser = dynamic(() => import('./icons-browser').then((m) => m.IconsBrowser));
