import { Logo } from '../components/Logo';
import { textVariants } from '@/components/ui/typography';
import { useEffect, useLayoutEffect, useState } from 'react';
import { Link as AriaLink } from 'react-aria-components';
import { ALL_CATEGORY, assetUrl, type Config, type Gallery } from '@/lib/data';
import { t, tList } from '@/lib/i18n';
import { Button, LinkButton, buttonVariants } from '@/components/ui/button';
import { TopicPreview } from '@/components/TopicPreview';
import { SiteFooterBar } from '@/components/SiteHeader';
import { cn } from '@/lib/utils';
import { useSession } from '@/lib/supabase';

export interface Topic {
  id: string;
  label: string;
  projects: Gallery['projects'];
}

/** A főoldal témái: Minden kép és a kiemeltek (config.json home.featuredCategories; üresen is, letiltva). Más téma nem jelenik meg. */
export function topicsOf(gallery: Gallery, featured: string[]): Topic[] {
  // A téma képei a téma saját sorrendjében (gallery.order, az admin rendezi); ha nincs, a Minden kép sorrendjében.
  const byProject = new Map(gallery.projects.map((p) => [p.id, p]));
  const of = (id: string) =>
    gallery.order?.[id]?.flatMap((pid) => (byProject.has(pid) ? [byProject.get(pid)!] : [])) ??
    gallery.projects.filter((p) => p.categories.includes(id));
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
  const [preview, setPreview] = useState<Topic | null>(null);

  useEffect(() => {
    document.title = t('home.documentTitle');
  }, []);

  // A lapozóból visszatérve a fókusz arra a témára kerül, amelyiket a gyerek elindította.
  useLayoutEffect(() => {
    const last = sessionStorage.getItem(LAST_TOPIC_KEY);
    if (!last) return;
    sessionStorage.removeItem(LAST_TOPIC_KEY);
    document.querySelector<HTMLElement>(`[data-topic="${CSS.escape(last)}"] a`)?.focus();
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
      <div className="dark grid min-h-(--hero-min-h) overflow-hidden text-foreground">
        <img
          src={assetUrl(config.home.hero.src)}
          srcSet={`${assetUrl(config.home.hero.srcSmall)} 1000w, ${assetUrl(config.home.hero.srcMedium)} 1500w, ${assetUrl(config.home.hero.src)} 2000w`}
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
              <LinkButton href={config.links.help} variant="outline">
                {t('nav.help')}
              </LinkButton>
            </nav>
          </header>
          <section aria-labelledby="home-title" className={cn(page, 'flex flex-1 flex-col justify-center pt-group pb-group')}>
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
          <ul className="grid gap-related sm:grid-cols-2 xl:grid-cols-3">
            {topics.map((topic, i) => {
              const count = topic.projects.length;
              const image = config.home.topicImages[topic.id];
              const content = 'relative col-start-1 row-start-1 flex flex-col justify-between gap-related p-related';
              // Kép nélkül három felület váltakozik: zöld, homok, fekete. Szövegszínük mérve (7,79 / 13,54 / 15,27:1).
              // Képpel a csempe sötét: egyenletes 70%-os fátyol adja a szöveg kontrasztját (DESIGN.md, Szöveg a képen).
              // A zöld és a fekete csempe sötét témájú (dark), így a gombjai a sötét felülethez igazodnak.
              const surface = image ? 'dark bg-background text-foreground' : ['dark bg-brand text-brand-foreground', 'bg-sand text-foreground', 'dark bg-background text-foreground'][i % 3];
              const titleId = `topic-${topic.id}`;
              return (
                <li key={topic.id}>
                  {/* A csempe: cím és képszám, alatta két gomb (felfedezés indítása, a képek előnézete). */}
                  <article
                    data-topic={topic.id}
                    aria-labelledby={titleId}
                    // Nincs overflow-hidden és min-h: így a 4:3-as csempe a tartalmával nő (ha a gombok két sorba törnek), a 4:3 csak a legkisebb magasság.
                    className={cn('grid aspect-4/3 w-full grid-cols-1 rounded-3xl', surface)}
                  >
                    {/* Rétegek egy rácscellában (nincs abszolút pozíció): kép, fátyol, szöveg. A szűrős kép saját réteg, ezért a fátyol és a szöveg relative. */}
                    {image && (
                      <>
                        <img src={assetUrl(image)} alt="" loading="lazy" className="col-start-1 row-start-1 h-0 min-h-full w-full rounded-3xl object-cover contrast-125" />
                        <span aria-hidden="true" className="relative col-start-1 row-start-1 rounded-3xl bg-background/70" />
                      </>
                    )}
                    <div className={content}>
                      <div className="flex flex-col gap-tight">
                        <h3 id={titleId} className={cn(textVariants({ role: 'title' }), 'break-words')}>{topic.label}</h3>
                        <p className="text-body font-semibold">{t('home.count', { count })}</p>
                      </div>
                      {/* A két gomb a csempe két szélén; a felolvasó a témával együtt mondja be őket. */}
                      <div className="flex flex-wrap justify-between gap-tight">
                        <LinkButton href={`/tema/${topic.id}/1`} aria-label={t('home.startLabel', { topic: topic.label })}>
                          {t('home.start')}
                        </LinkButton>
                        <Button variant="outline" onPress={() => setPreview(topic)} aria-label={t('home.previewLabel', { topic: topic.label })} aria-haspopup="dialog">
                          {t('home.preview')}
                        </Button>
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
          {preview && <TopicPreview topic={preview} isOpen onOpenChange={(open) => !open && setPreview(null)} />}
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
        <div className="mt-section">
          <SiteFooterBar config={config} />
        </div>
      </footer>
    </div>
  );
}
