import { TextLink } from '@/components/ui/text-link';
import { textVariants } from '@/components/ui/typography';
import { useEffect, useLayoutEffect } from 'react';
import { Link as AriaLink } from 'react-aria-components';
import { ArrowRight } from 'lucide-react';
import { ALL_CATEGORY, assetUrl, type Config, type Gallery } from '@/lib/data';
import { t, tList } from '@/lib/i18n';
import { LinkButton, buttonVariants } from '@/components/ui/button';
import { DocLink } from '@/components/SiteHeader';
import { cn } from '@/lib/utils';
import { useSession } from '@/lib/supabase';

export interface Topic {
  id: string;
  label: string;
  projects: Gallery['projects'];
}

/** A főoldal témái: Minden kép és a kiemeltek (config.json home.featuredCategories; üresen is, letiltva). Más téma nem jelenik meg. */
export function topicsOf(gallery: Gallery, featured: string[]): Topic[] {
  const of = (id: string) => gallery.projects.filter((p) => p.categories.includes(id));
  const byId = new Map(gallery.categories.map((c) => [c.id, c]));
  const featuredTopics = featured.flatMap((id) => (byId.has(id) ? [{ id, label: byId.get(id)!.label, projects: of(id) }] : []));
  return [{ id: ALL_CATEGORY, label: t('home.all'), projects: gallery.projects }, ...featuredTopics];
}

export const LAST_TOPIC_KEY = 'szinhang.lastTopic';

const page = 'px-4 sm:px-6 lg:px-12';
const section = 'py-16 md:py-24 lg:py-32';

/** Főoldal (2.1): tipográfiára épülő landing. Nyitás, témák, hogyan működik, pedagógusok. */
export function Home({ gallery, config }: { gallery: Gallery; config: Config }) {
  const session = useSession();
  const topics = topicsOf(gallery, config.home.featuredCategories);

  useEffect(() => {
    document.title = t('home.documentTitle');
  }, []);

  // A lapozóból visszatérve a fókusz arra a témára kerül, amelyiket a gyerek elindította.
  useLayoutEffect(() => {
    const last = sessionStorage.getItem(LAST_TOPIC_KEY);
    if (!last) return;
    sessionStorage.removeItem(LAST_TOPIC_KEY);
    document.querySelector<HTMLElement>(`[data-topic="${CSS.escape(last)}"]`)?.focus();
  }, []);

  return (
    <div data-density="kid" className="min-h-dvh bg-background text-foreground">
      {/* Felolvasóval és billentyűzettel az első elem: egyenesen a témákhoz. */}
      <a
        href="#temak"
        className={cn(buttonVariants(), 'absolute left-4 top-4 z-10 -translate-y-32 focus:translate-y-0')}
      >
        {t('home.skipToTopics')}
      </a>
      {/* Nyitókép: a festmény, rajta a fejléc és a cím. Rétegek egy rácscellában (nincs abszolút pozíció); a sötét fátyol adja a szöveg kontrasztját. */}
      <div className="dark grid text-foreground">
        <img
          src={assetUrl(config.home.hero.src)}
          srcSet={`${assetUrl(config.home.hero.srcSmall)} 1000w, ${assetUrl(config.home.hero.src)} 2000w`}
          sizes="100vw"
          alt=""
          className="col-start-1 row-start-1 h-0 min-h-full w-full object-cover"
        />
        <div aria-hidden="true" className="col-start-1 row-start-1 bg-linear-to-t from-background/90 via-background/35 to-background/55" />
        <div className="col-start-1 row-start-1 flex flex-col">
          <header className={cn(page, 'flex items-center justify-between gap-6 py-6')}>
            <AriaLink href="/" className="font-heading text-2xl font-extrabold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring rounded-sm">
              {t('app.name')}
            </AriaLink>
            <nav aria-label={t('nav.label')} className="flex items-center gap-2">
              <LinkButton href={config.links.help} variant="ghost">
                {t('nav.help')}
              </LinkButton>
            </nav>
          </header>
          <section aria-labelledby="home-title" className={cn(page, 'pt-8 pb-8 md:pt-12')}>
            <h1 id="home-title" className={cn(textVariants({ role: 'display' }), 'max-w-[12ch] break-words')}>
              {t('home.title')}
            </h1>
            {/* Egy oszlop: cím, leírás, alatta a gomb (a szem és a felolvasó ugyanebben a sorrendben halad). */}
            <div className="mt-8 flex max-w-2xl flex-col items-start gap-8">
              <p className={textVariants({ role: 'body' })}>{t('home.lead')}</p>
              <a href="#temak" className={buttonVariants({ size: 'lg' })}>
                {t('home.ctaTopics')}
              </a>
            </div>
            {/* A festmény felirata és jogi megjegyzése, kicsiben. */}
            <p className="mt-8 text-sm text-muted-foreground md:text-right">
              {config.home.hero.caption} · {config.home.hero.credit}
            </p>
          </section>
        </div>
      </div>

      <main className="pt-12">
        <section id="temak" aria-labelledby="topics-title" className={cn(page, 'pb-16 md:pb-24 lg:pb-32')}>
          <h2 id="topics-title" className={cn(textVariants({ role: 'title' }), 'mb-8 break-words md:mb-12')}>
            {t('home.topicsTitle')}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {topics.map((topic) => {
              const count = topic.projects.length;
              const tile = 'flex h-full min-h-64 flex-col justify-between gap-8 rounded-3xl p-6 md:p-8';
              const name = cn(textVariants({ role: 'title' }), 'break-words');
              const i = topics.filter((x) => x.projects.length).indexOf(topic);
              // Három felület váltakozik: zöld, homok, fekete. Szövegszínük mérve (7,79 / 13,54 / 15,27:1).
              const surface = ['bg-brand text-brand-foreground', 'bg-sand text-foreground', 'dark bg-background text-foreground'][i % 3];
              return (
                <li key={topic.id}>
                  {count ? (
                    <AriaLink
                      href={`/tema/${topic.id}/1`}
                      data-topic={topic.id}
                      aria-label={t('home.topicLabel', { topic: topic.label, count })}
                      className={cn(
                        tile,
                        surface,
                        'group outline-none transition-transform duration-200 hover:-translate-y-1 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background',
                      )}
                    >
                      <span className={name}>{topic.label}</span>
                      <span className="flex items-center justify-between gap-4 text-body font-semibold">
                        {t('home.count', { count })}
                        <span className="grid size-14 place-items-center rounded-full bg-current transition-transform group-hover:translate-x-1">
                          {/* A kör a szöveg színe, a nyíl a csempéé: minden felületen ugyanúgy elválik. */}
                          <ArrowRight aria-hidden="true" className={['text-brand', 'text-sand', 'text-background'][i % 3]} />
                        </span>
                      </span>
                    </AriaLink>
                  ) : (
                    // Ami még üres, az letiltva látszik a helyén, az okkal együtt.
                    <span aria-disabled="true" className={cn(tile, 'border-[3px] border-dashed border-foreground/45 text-muted-foreground')}>
                      <span className={name}>
                        {topic.label}
                        <span className="sr-only">, </span>
                      </span>
                      <span className="text-body font-semibold">{t('home.empty')}</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section id="hogyan" aria-labelledby="how-title" className={cn(page, section, 'bg-brand text-brand-foreground')}>
          <div className="flex flex-col">
            <h2 id="how-title" className={cn(textVariants({ role: 'title' }), 'max-w-[14ch] break-words')}>
              {t('home.howTitle')}
            </h2>
          </div>
          <ol className="mt-12 md:mt-24 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {tList<{ title: string; text: string }>('home.steps').map((step, i) => (
              <li key={step.title} className="flex flex-col gap-4">
                <span aria-hidden="true" className={textVariants({ role: 'title' })}>
                  {i + 1}
                </span>
                <span className={textVariants({ role: 'heading' })}>{step.title}</span>
                <span className="text-body">{step.text}</span>
              </li>
            ))}
          </ol>
          <div className="mt-12 md:mt-16 flex max-w-[60ch] flex-col gap-2">
            <h3 className={textVariants({ role: 'heading' })}>{t('home.readerTitle')}</h3>
            <p className="text-body">{t('home.readerText')}</p>
          </div>
        </section>

      </main>

      {/* A lábléc maga a pedagógus rész: a felolvasó a gyereknek szóló tartalom után, a végén hallja. */}
      <footer aria-labelledby="teachers-title" className={cn(page, 'dark bg-background text-foreground pt-16 md:pt-24 lg:pt-32 pb-8')}>
        <div className="flex flex-col">
          <h2 id="teachers-title" className={cn(textVariants({ role: 'title' }), 'max-w-[16ch] break-words')}>
            {t('home.teachersTitle')}
          </h2>
        </div>
        <div className="mt-8 md:mt-16 grid gap-8 md:grid-cols-12">
          <p className={cn(textVariants({ role: 'body' }), 'md:col-span-6 lg:col-span-5')}>{t('home.teachersText')}</p>
          <div className="flex flex-wrap items-start gap-4 md:col-span-6 md:col-start-7 md:justify-end lg:col-span-5 lg:col-start-8">
            {/* Bejelentkezve a munkájához visz; különben belépés és hozzáférés kérése. */}
            {session ? (
              <LinkButton href="/projektjeim" size="lg">
                {t('teacher.nav.projects')}
              </LinkButton>
            ) : (
              <>
                <LinkButton href={config.links.teachers} size="lg">
                  {t('home.login')}
                </LinkButton>
                <LinkButton href={config.links.requestAccess} variant="outline" size="lg">
                  {t('home.requestAccess')}
                </LinkButton>
              </>
            )}
          </div>
        </div>
        <div className="mt-16 md:mt-24 lg:mt-32 flex flex-wrap items-center justify-between gap-6">
          <span className="font-heading text-xl font-extrabold">{t('app.name')}</span>
          <nav aria-label={t('footer.legalLabel')} className="flex flex-wrap gap-x-6 gap-y-2 text-body">
            <TextLink href={config.links.help}>
              {t('nav.help')}
            </TextLink>
            <DocLink href={config.links.accessibility}>{t('footer.accessibility')}</DocLink>
            <DocLink href={config.links.privacy}>{t('footer.privacy')}</DocLink>
            <DocLink href={config.links.terms}>{t('footer.terms')}</DocLink>
          </nav>
        </div>
      </footer>
    </div>
  );
}
