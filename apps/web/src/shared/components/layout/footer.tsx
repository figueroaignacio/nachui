import { cn } from '@nachui/ui/lib/cn';
import { useTranslations } from 'next-intl';

import { LocaleSwitcher } from '@/components/common/locale-switcher';
import { Logo } from '@/components/common/logo';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { Link } from '@/i18n/navigation';
import { getDocsSections } from '@/lib/docs-navigation';
import { GITHUB_ISSUES_URL, GITHUB_REPO_URL } from '@/lib/domains';
import { focusRing } from '@/lib/styles';

import { FooterIndex } from './footer-index';

type NavItem = { title: string; href: string };

const barLink = cn(
  'text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center rounded-sm transition-colors',
  focusRing,
);

export function Footer() {
  const t = useTranslations('sections.footer');
  const tUi = useTranslations('ui.header');
  const counted = getDocsSections(useTranslations('docs')).filter(
    ({ id }) => id === 'ai' || id === 'ui',
  );
  const links = (t.raw('links') as NavItem[]).map((link) => ({
    ...link,
    count: counted.find((section) => link.href === `/docs/elements/${section.id}`)?.items.length,
  }));
  const year = new Date().getFullYear();

  return (
    <footer data-site-footer className="site-footer dark @container rounded-lg sm:rounded-xl">
      <div className="mx-auto max-w-[96rem] px-6 pt-6 pb-4 md:px-10 md:pt-7 md:pb-5">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            aria-label={tUi('homeLink')}
            className={cn('inline-flex min-h-11 items-center rounded-sm', focusRing)}
          >
            <Logo withText size={26} />
          </Link>
          <div className="-me-3.5 flex items-center">
            <ThemeToggle className="size-11" />
            <LocaleSwitcher className="size-11" />
          </div>
        </div>

        <FooterIndex label={t('nav')} links={links} />

        <div className="text-muted-foreground flex flex-col text-[13px] font-medium md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-x-8">
          <p className="flex min-h-11 items-center">
            © {year} NachUI. {t('builtBy')}&nbsp;
            <a
              href="https://ignaciofigueroa.dev"
              target="_blank"
              rel="noopener noreferrer"
              className={cn(barLink, 'text-foreground')}
            >
              ignaciofigueroa
            </a>
          </p>
          <div className="flex flex-wrap items-center gap-x-5 md:gap-x-6">
            <a href="/llms.txt" className={barLink}>
              llms.txt
            </a>
            <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer" className={barLink}>
              {t('source')}
            </a>
            <a
              href={GITHUB_ISSUES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={barLink}
            >
              {t('reportIssue')}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
