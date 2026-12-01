import { textVariants } from '@/components/ui/typography';
import { Logo } from '../components/Logo';
import { useEffect } from 'react';
import { Link as AriaLink } from 'react-aria-components';
import type { Config } from '@/lib/data';
import { t, tList } from '@/lib/i18n';
import { LinkButton, buttonVariants } from '@/components/ui/button';
import { DocLink } from '@/components/SiteHeader';
import { cn } from '@/lib/utils';

type Topic = { title: string; items: string[] };
type Section = { id: string; title: string; lead: string; topics: Topic[] };

const page = 'px-4 sm:px-8 lg:px-12';

/** Súgó (2.1): a gyerek oldal és a pedagógus oldal használata, szakaszonként. */
export function Help({ config }: { config: Config }) {
  useEffect(() => {
    document.title = t('help.documentTitle');
  }, []);

  return (
    <div data-density="kid" className="min-h-dvh bg-background text-foreground">
      <header className={cn(page, 'flex items-center justify-between gap-6 py-6')}>
        <AriaLink href="/" className="rounded-sm font-heading text-2xl font-extrabold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring">
          <Logo />
        </AriaLink>
        <nav aria-label={t('nav.label')}>
          <LinkButton href={config.links.help} aria-current="page">
            {t('nav.help')}
          </LinkButton>
        </nav>
      </header>

      <main className={cn(page, 'flex flex-col gap-16 lg:gap-24 pb-16 md:pb-24 lg:pb-32 pt-8 md:pt-16')}>
        <div className="flex max-w-3xl flex-col gap-6">
          <h1 className={textVariants({ role: 'title' })}>{t('help.title')}</h1>
          <p className={textVariants({ role: 'body' })}>{t('help.intro')}</p>
        </div>

        {tList<Section>('help.sections').map((section) => (
          <section key={section.id} aria-labelledby={section.id} className="flex flex-col gap-8">
            <div className="flex max-w-3xl flex-col gap-4">
              <h2 id={section.id} className={textVariants({ role: 'heading' })}>
                {section.title}
              </h2>
              <p className="text-lg text-muted-foreground">{section.lead}</p>
            </div>
            {/* Kiegyensúlyozott hasábok: nincs üres lyuk és árva sor. */}
            <div className="columns-1 gap-8 md:columns-2 xl:columns-3">
              {section.topics.map((topic) => (
                <div key={topic.title} className="mb-8 break-inside-avoid">
                  <h3 className={cn(textVariants({ role: 'subheading' }), 'mb-2')}>{topic.title}</h3>
                  <ul className="flex list-disc flex-col gap-2 pl-6 text-body marker:text-muted-foreground">
                    {topic.items.map((item) => (
                      <li key={item}>{item.replace('{email}', config.contactEmail)}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ))}

        <div className="flex flex-col items-start gap-4">
          <p className="text-lg">{t('help.contact')}</p>
          {/* Sima link: a router a mailto: címet belső útvonalnak venné. */}
          <a href={`mailto:${config.contactEmail}`} className={buttonVariants({ variant: 'outline' })}>
            {t('help.contactAction')}
          </a>
        </div>
      </main>

      <footer className={cn(page, 'dark flex flex-wrap items-center justify-between gap-6 bg-background py-8 text-foreground')}>
        <span className="font-heading text-xl font-extrabold"><Logo /></span>
        <nav aria-label={t('footer.legalLabel')} className="flex flex-wrap gap-x-6 gap-y-2 text-body">
          <DocLink href={config.links.accessibility}>{t('footer.accessibility')}</DocLink>
          <DocLink href={config.links.privacy}>{t('footer.privacy')}</DocLink>
          <DocLink href={config.links.terms}>{t('footer.terms')}</DocLink>
        </nav>
      </footer>
    </div>
  );
}
