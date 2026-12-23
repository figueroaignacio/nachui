import { GitHubIcon } from '@/components/common/github-icon';
import { LocaleSwitcher } from '@/components/common/locale-switcher';
import { Logo } from '@/components/common/logo';
import { ThemeToggle } from '@/components/common/theme-toggle';
import { Link } from '@/i18n/navigation';
import { GITHUB_ISSUES_URL, GITHUB_REPO_URL } from '@/lib/domains';
import { cn } from '@nachui/ui/lib/cn';
import { useTranslations } from 'next-intl';
import { focusRing } from '@/lib/styles';

type NavItem = { title: string; href: string };

const navLink = cn(
  'text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center rounded-sm text-sm font-medium transition-colors',
  focusRing,
);

const barLink = cn(
  'text-primary-foreground decoration-primary-foreground/35 hover:decoration-primary-foreground underline underline-offset-4 transition-colors',
  'focus-visible:ring-primary-foreground focus-visible:ring-offset-primary rounded-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
);

const barButton =
  'text-primary-foreground hover:text-primary-foreground hover:bg-primary-foreground/10 focus-visible:ring-primary-foreground focus-visible:ring-offset-primary size-11 md:size-9';

export function Footer() {
  const t = useTranslations('sections.footer');
  const tUi = useTranslations('ui.header');
  const links = t.raw('links') as NavItem[];
  const year = new Date().getFullYear();

  return (
    <footer data-site-footer className="site-footer dark @container rounded-lg sm:rounded-xl">
      <div className="footer-haze" aria-hidden="true">
        <span className="footer-blob footer-blob-1" />
        <span className="footer-blob footer-blob-2" />
        <span className="footer-wave footer-wave-1" />
        <span className="footer-wave footer-wave-2" />
        <span className="footer-wave footer-wave-3" />
        <span className="footer-wave footer-wave-4" />
      </div>

      <div className="relative mx-auto flex min-h-[40rem] max-w-[96rem] flex-col px-6 pt-6 pb-6 md:min-h-[46rem] md:px-10 md:pt-9 xl:px-16">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-8">
          <Link
            href="/"
            aria-label={tUi('homeLink')}
            className={cn(
              'inline-flex min-h-11 items-center self-start rounded-sm md:self-auto',
              focusRing,
            )}
          >
            <Logo withText size={26} />
          </Link>

          <nav
            aria-label={t('nav')}
            className="flex flex-col gap-1 md:flex-row md:items-center md:gap-7"
          >
            <ul className="grid grid-cols-2 gap-x-6 md:flex md:flex-wrap md:gap-x-7">
              {links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={navLink}>
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
            <span className="bg-border hidden h-4 w-px md:block" aria-hidden="true" />
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('github')}
              className={cn(
                navLink,
                '-ms-3 min-w-11 justify-center self-start md:ms-0 md:min-w-0 md:self-auto',
              )}
            >
              <GitHubIcon size={18} />
            </a>
          </nav>
        </div>

        <p className="footer-headline font-heading text-foreground mt-16 max-w-[12ch] text-[clamp(3.5rem,14cqi,11rem)] leading-[0.92] font-semibold tracking-[-0.035em] text-balance md:mt-28">
          {t('headline')}
        </p>

        <div className="text-primary-foreground mt-auto flex flex-col items-start gap-3 pt-40 text-[13px] font-medium md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-x-8 md:pt-16">
          <p>
            © {year} NachUI. {t('builtBy')}{' '}
            <a
              href="https://ignaciofigueroa.dev"
              target="_blank"
              rel="noopener noreferrer"
              className={barLink}
            >
              ignaciofigueroa
            </a>
            .
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <a href="/llms.txt" className={cn(barLink, 'inline-flex min-h-11 items-center')}>
              llms.txt
            </a>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(barLink, 'inline-flex min-h-11 items-center')}
            >
              {t('source')}
            </a>
            <a
              href={GITHUB_ISSUES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(barLink, 'inline-flex min-h-11 items-center')}
            >
              {t('reportIssue')}
            </a>
            <div className="-ms-3 flex items-center md:-ms-2">
              <ThemeToggle className={barButton} />
              <LocaleSwitcher className={barButton} />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
