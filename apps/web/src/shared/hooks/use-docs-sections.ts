import { getDocsSections } from '@/lib/docs-navigation';
import { useTranslations } from 'next-intl';

export function useDocsSections() {
  return getDocsSections(useTranslations('docs'));
}
