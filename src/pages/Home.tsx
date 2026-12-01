import { TextLink } from '@/components/ui/text-link';
import { Logo, PartnerLogo } from '../components/Logo';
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

const page = 'px-page';

/** Főoldal (2.1): tipográfiára épülő landing. Nyitás (mi ez), témák, pedagógusok és segítők. */
export function Home({ gallery, config }: { gallery: Gallery; config: Config }) {
  const session = useSession();
  // Csak az a téma látszik, amelyikben van kép.
  const topics = topicsOf(gallery, config.home.featuredCategories).filter((topic) => topic.projects.length > 0);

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
      {/* Nyitókép: a festmény, rajta a fejléc és a cím. Rétegek egy rácscellában (nincs abszolút pozíció); a sötét fátyol adja a szöveg kontrasztját.
          A parallaxtól eltolt kép előre kerülne a rajzolásban, ezért a fátyol és a tartalom `relative` (eltolás nélkül), így marad a sorrend. */}
      <div className="dark grid overflow-hidden text-foreground">
        <img
          src={assetUrl(config.home.hero.src)}
          srcSet={`${assetUrl(config.home.hero.srcSmall)} 1000w, ${assetUrl(config.home.hero.src)} 2000w`}
          sizes="100vw"
          alt=""
          className="hero-parallax col-start-1 row-start-1 h-0 min-h-full w-full object-cover"
        />
        <div aria-hidden="true" className="relative col-start-1 row-start-1 bg-linear-to-t from-background/90 via-background/65 to-background/65" />
        <div className="relative col-start-1 row-start-1 flex flex-col">
          <header className={cn(page, 'flex items-center justify-between gap-related py-related')}>
            <AriaLink href="/" className="font-heading text-2xl font-extrabold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring rounded-sm">
              <Logo />
            </AriaLink>
            <nav aria-label={t('nav.label')} className="flex items-center gap-tight">
              <LinkButton href={config.links.help} variant="ghost">
                {t('nav.help')}
              </LinkButton>
            </nav>
          </header>
          <section aria-labelledby="home-title" className={cn(page, 'pt-group pb-group')}>
            <h1 id="home-title" className={cn(textVariants({ role: 'display' }), 'max-w-[12ch] break-words')}>
              {t('home.title')}
            </h1>
            {/* Egy oszlop: cím, leírás, alatta a gomb (a szem és a felolvasó ugyanebben a sorrendben halad). */}
            <p className={cn(textVariants({ role: 'body' }), 'mt-related max-w-2xl whitespace-pre-line')}>{t('home.lead')}</p>
            <div className="mt-group">
              <a href="#temak" className={buttonVariants({ size: 'lg' })}>
                {t('home.ctaTopics')}
              </a>
            </div>
          </section>
          {/* A sáv tükörszimmetrikus: alul a fejléccel azonos magasságú sor (a festmény felirata és jogi megjegyzése),
              így a tartalom fölött és alatt ugyanannyi a szabad tér. */}
          <div className={cn(page, 'py-related')}>
            <p className="flex min-h-(--control-h) items-center text-sm text-muted-foreground md:justify-end">
              {config.home.hero.caption} · {config.home.hero.credit}
            </p>
          </div>
        </div>
      </div>

      <main className="pt-section">
        <section id="temak" aria-labelledby="topics-title" className={cn(page, 'scroll-mt-related pb-section')}>
          <h2 id="topics-title" className={cn(textVariants({ role: 'title' }), 'mb-group break-words')}>
            {t('home.topicsTitle')}
          </h2>
          <ul className="grid gap-related sm:grid-cols-2 lg:grid-cols-3">
            {topics.map((topic, i) => {
              const count = topic.projects.length;
              const image = config.home.topicImages[topic.id];
              const content = 'col-start-1 row-start-1 flex flex-col justify-between gap-related p-related';
              // Kép nélkül három felület váltakozik: zöld, homok, fekete. Szövegszínük mérve (7,79 / 13,54 / 15,27:1).
              // Képpel a csempe sötét: a fátyol adja a szöveg kontrasztját, mint a nyitóképen.
              const surface = image ? 'dark bg-background text-foreground' : ['bg-brand text-brand-foreground', 'bg-sand text-foreground', 'dark bg-background text-foreground'][i % 3];
              const arrow = image ? 'text-background' : ['text-brand', 'text-sand', 'text-background'][i % 3];
              return (
                <li key={topic.id}>
                  <AriaLink
                    href={`/tema/${topic.id}/1`}
                    data-topic={topic.id}
                    aria-label={t('home.topicLabel', { topic: topic.label, count })}
                    className={cn(
                      'group grid h-full min-h-64 overflow-hidden rounded-3xl outline-none transition-transform duration-200 hover:-translate-y-1 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background',
                      surface,
                    )}
                  >
                    {/* Rétegek egy rácscellában (nincs abszolút pozíció): kép, fátyol, szöveg. */}
                    {image && (
                      <>
                        <img src={assetUrl(image)} alt="" loading="lazy" className="col-start-1 row-start-1 h-0 min-h-full w-full object-cover" />
                        <span aria-hidden="true" className="col-start-1 row-start-1 bg-linear-to-t from-background/90 via-background/60 to-background/80" />
                      </>
                    )}
                    <span className={content}>
                      <span className={cn(textVariants({ role: 'title' }), 'break-words')}>{topic.label}</span>
                      <span className="flex items-center justify-between gap-related text-body font-semibold">
                        {t('home.count', { count })}
                        <span className="grid size-(--control-h) shrink-0 place-items-center rounded-full bg-current transition-transform group-hover:translate-x-1">
                          {/* A kör a szöveg színe, a nyíl a csempéé: minden felületen ugyanúgy elválik. */}
                          <ArrowRight aria-hidden="true" className={arrow} />
                        </span>
                      </span>
                    </span>
                  </AriaLink>
                </li>
              );
            })}
          </ul>
        </section>

      </main>

      {/* A lábléc maga a pedagógus rész: a felolvasó a gyereknek szóló tartalom után, a végén hallja. */}
      <footer aria-labelledby="teachers-title" className={cn(page, 'dark surface-brand-deep bg-background text-foreground py-group')}>
        {/* Két oszlop: balra a pedagógusoknak szóló cím, leírás és alatta a gombok (mint a nyitóképen),
            jobbra a gyereknek segítő felnőttnek szóló tudnivalók. Telefonon egymás alatt, ugyanebben a sorrendben. */}
        <div className="grid gap-x-group gap-y-section md:grid-cols-12">
          <div className="md:col-span-6 lg:col-span-5">
            <h2 id="teachers-title" className={cn(textVariants({ role: 'title' }), 'max-w-[16ch] break-words')}>
              {t('home.teachersTitle')}
            </h2>
            <p className={cn(textVariants({ role: 'body' }), 'mt-related')}>{t('home.teachersText')}</p>
            <div className="mt-group flex flex-wrap items-start gap-related">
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
          {/* A gyereknek segítő felnőttnek: hogyan halad a lapozó, és mit tegyen a felolvasóval. */}
          <div className="flex flex-col gap-related md:col-span-6 md:col-start-7 lg:col-span-5 lg:col-start-8">
            <h3 className={textVariants({ role: 'heading' })}>{t('home.helpTitle')}</h3>
            {tList<string>('home.helpText').map((p) => (
              <p key={p} className={textVariants({ role: 'body' })}>{p}</p>
            ))}
          </div>
        </div>
        <div className="mt-section flex flex-wrap items-center justify-between gap-related">
          <span className="flex items-center gap-group font-heading text-xl font-extrabold">
            <Logo />
            <PartnerLogo href={config.links.foundation} src={assetUrl('media/csanyi-alapitvany-logo.svg')} />
          </span>
          <nav aria-label={t('footer.legalLabel')} className="flex flex-wrap gap-x-related gap-y-tight text-body">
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
