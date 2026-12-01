import { textVariants } from '@/components/ui/typography';
import { Logo } from '../components/Logo';
import { useEffect } from 'react';
import { Link as AriaLink } from 'react-aria-components';
import type { Config } from '@/lib/data';
import { t, tList } from '@/lib/i18n';
import { LinkButton, buttonVariants } from '@/components/ui/button';
import { SiteFooterBar } from '@/components/SiteHeader';
import { cn } from '@/lib/utils';

type Topic = { title: string; items: string[] };
type Section = { id: string; title: string; lead: string; topics: Topic[] };

const page = 'px-page';

/** Súgó (2.1): a gyerek oldal és a pedagógus oldal használata, szakaszonként. */
export function Help({ config }: { config: Config }) {
  useEffect(() => {
    document.title = t('help.documentTitle');
  }, []);

  return (
    <div data-density="kid" className="min-h-dvh bg-background text-foreground">
      <header className={cn(page, 'flex items-center justify-between gap-related py-related')}>
        <AriaLink href="/" className="rounded-sm font-heading text-2xl font-extrabold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring">
          <Logo />
        </AriaLink>
        <nav aria-label={t('nav.label')}>
          <LinkButton href={config.links.help} variant="outline" aria-current="page">
            {t('nav.help')}
          </LinkButton>
        </nav>
      </header>

      <main className={cn(page, 'flex flex-col gap-section pt-group pb-section')}>
        <div className="flex max-w-3xl flex-col gap-related">
          <h1 className={textVariants({ role: 'title' })}>{t('help.title')}</h1>
          <p className={textVariants({ role: 'body' })}>{t('help.intro')}</p>
        </div>

        {tList<Section>('help.sections').map((section) => (
          <section key={section.id} aria-labelledby={section.id} className="flex flex-col gap-group">
            <div className="flex max-w-3xl flex-col gap-tight">
              <h2 id={section.id} className={textVariants({ role: 'heading' })}>
                {section.title}
              </h2>
              <p className="text-lg text-muted-foreground">{section.lead}</p>
            </div>
            {/* Kiegyensúlyozott hasábok: nincs üres lyuk és árva sor. */}
            <div className="columns-1 gap-group md:columns-2 xl:columns-3">
              {section.topics.map((topic) => (
                <div key={topic.title} className="mb-group break-inside-avoid">
                  <h3 className={cn(textVariants({ role: 'subheading' }), 'mb-tight')}>{topic.title}</h3>
                  <ul className="flex list-disc flex-col gap-tight pl-6 text-body marker:text-muted-foreground">
                    {topic.items.map((item) => (
                      <li key={item}>{item.replace('{email}', config.contactEmail)}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ))}

        <div className="flex flex-col items-start gap-related">
          <p className="text-lg">{t('help.contact')}</p>
          {/* Sima link: a router a mailto: címet belső útvonalnak venné. */}
          <a href={`mailto:${config.contactEmail}`} className={buttonVariants({ variant: 'outline' })}>
            {t('help.contactAction')}
          </a>
        </div>
      </main>

      <footer className={cn(page, 'dark surface-brand-deep bg-background py-group text-foreground')}>
        <SiteFooterBar config={config} showHelp={false} />
      </footer>
    </div>
  );
}
