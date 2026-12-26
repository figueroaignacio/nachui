import { Suspense } from 'react';

import { getIconCatalog } from '../lib/get-icon-catalog';
import { IconsBrowser } from './icons-browser-lazy';

export async function IconCatalog() {
  const icons = await getIconCatalog();

  return (
    <Suspense fallback={null}>
      <IconsBrowser icons={icons} />
    </Suspense>
  );
}
