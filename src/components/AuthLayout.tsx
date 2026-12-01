import { useDarkMode } from '@/lib/theme';
import { Logo } from './Logo';
import { LinkButton } from '@/components/ui/button';
import { textVariants } from '@/components/ui/typography';
import { useEffect, type ReactNode } from 'react';
import { Link as AriaLink } from 'react-aria-components';
import { ArrowLeft } from 'lucide-react';
import { t } from '@/lib/i18n';

/** Belépési oldalak (2.1): visszafogott, egy oszlop középen, fent a Színhang és vissza a főoldalra. */
export function AuthLayout({
  documentTitle,
  title,
  subtitle,
  children,
  footnote,
}: {
  documentTitle: string;
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footnote?: ReactNode;
}) {
  useDarkMode();
  useEffect(() => {
    document.title = documentTitle;
  }, [documentTitle]);

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="flex items-center justify-between gap-related px-page py-related">
        <AriaLink href="/" className="rounded-sm font-heading text-2xl font-extrabold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring">
          <Logo />
        </AriaLink>
        <LinkButton href="/" variant="outline">
          <ArrowLeft aria-hidden="true" data-icon="inline-start" />
          {t('auth.backToHome')}
        </LinkButton>
      </header>
      <main className="flex flex-1 items-start justify-center px-page pt-group pb-section">
        <div className="flex w-full max-w-md flex-col gap-group">
          <div className="flex flex-col gap-tight">
            <h1 className={textVariants({ role: 'title' })}>{title}</h1>
            {subtitle && <p className="text-lg text-muted-foreground">{subtitle}</p>}
          </div>
          {children}
          {footnote && <p className="text-base text-muted-foreground">{footnote}</p>}
        </div>
      </main>
    </div>
  );
}
