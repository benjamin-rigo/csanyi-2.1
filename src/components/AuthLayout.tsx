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
  useEffect(() => {
    document.title = documentTitle;
  }, [documentTitle]);

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="flex items-center justify-between gap-4 px-4 sm:px-8 lg:px-12 py-6">
        <AriaLink href="/" className="rounded-sm font-heading text-2xl font-extrabold tracking-tight outline-none focus-visible:ring-4 focus-visible:ring-ring/25">
          {t('app.name')}
        </AriaLink>
        <AriaLink
          href="/"
          className="flex items-center gap-2 rounded-full px-3 py-2 text-base font-semibold outline-none hover:bg-foreground/6 focus-visible:ring-4 focus-visible:ring-ring/25"
        >
          <ArrowLeft aria-hidden="true" className="size-5" />
          {t('auth.backToHome')}
        </AriaLink>
      </header>
      <main className="flex flex-1 items-start justify-center px-5 pb-16 pt-8 md:pt-16">
        <div className="flex w-full max-w-md flex-col gap-8">
          <div className="flex flex-col gap-3">
            <h1 className="font-heading text-[clamp(2.25rem,5vw,3rem)] leading-none font-extrabold tracking-tight">{title}</h1>
            {subtitle && <p className="text-lg text-muted-foreground">{subtitle}</p>}
          </div>
          {children}
          {footnote && <p className="text-base text-muted-foreground">{footnote}</p>}
        </div>
      </main>
    </div>
  );
}
