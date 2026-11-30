import { useEffect, useLayoutEffect } from 'react';
import { Link as AriaLink } from 'react-aria-components';
import { ALL_CATEGORY, type Config, type Gallery } from '../lib/data';
import { t, tList } from '../lib/i18n';
import { ButtonLink, Logo, SiteFooter } from '../components/SiteHeader';

export interface Topic {
  id: string;
  label: string;
  projects: Gallery['projects'];
}

/** A főoldal témái: Minden kép, a kiemeltek (üresen is, letiltva), utána a többi nem üres téma. */
export function topicsOf(gallery: Gallery, featured: string[]): Topic[] {
  const of = (id: string) => gallery.projects.filter((p) => p.categories.includes(id));
  const byId = new Map(gallery.categories.map((c) => [c.id, c]));
  const featuredTopics = featured.flatMap((id) => (byId.has(id) ? [{ id, label: byId.get(id)!.label, projects: of(id) }] : []));
  const rest = gallery.categories
    .filter((c) => c.id !== ALL_CATEGORY && !featured.includes(c.id))
    .map((c) => ({ id: c.id, label: c.label, projects: of(c.id) }))
    .filter((topic) => topic.projects.length > 0);
  return [{ id: ALL_CATEGORY, label: t('home.all'), projects: gallery.projects }, ...featuredTopics, ...rest];
}

export const LAST_TOPIC_KEY = 'szinhang.lastTopic';

/** Főoldal (döntésnapló, 2026-11-30): rövid tájékoztató, a témák, alul a pedagógusok belépése. Nincs képrács. */
export function Home({ gallery, config }: { gallery: Gallery; config: Config }) {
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
    <div className="kid-page home">
      <header className="site-header">
        <Logo />
        <nav aria-label={t('nav.label')} className="site-nav">
          <ButtonLink href={config.links.help}>{t('nav.help')}</ButtonLink>
        </nav>
      </header>

      <main className="kid-main home-main">
        <section className="home-intro" aria-labelledby="home-title">
          <h1 id="home-title">{t('home.title')}</h1>
          <p className="home-lead">{t('home.lead')}</p>
        </section>

        <section className="home-how" aria-labelledby="how-title">
          <h2 id="how-title">{t('home.howTitle')}</h2>
          <ol className="how-steps">
            {tList<string>('home.steps').map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="home-note">{t('home.readerNote')}</p>
        </section>

        <section className="home-topics" aria-labelledby="topics-title">
          <h2 id="topics-title">{t('home.topicsTitle')}</h2>
          <ul className="topic-list">
            {topics.map((topic) => {
              const cover = topic.projects.find((p) => p.image.src)?.image.src;
              const count = topic.projects.length;
              const body = (
                <>
                  <span className="topic-cover" aria-hidden="true">
                    {cover && <img src={cover} alt="" />}
                  </span>
                  <span className="topic-text">
                    <span className="topic-name">{topic.label}</span>
                    <span className="topic-count">{count ? t('home.count', { count }) : t('home.empty')}</span>
                  </span>
                </>
              );
              return (
                <li key={topic.id}>
                  {count ? (
                    <AriaLink
                      href={`/tema/${topic.id}/1`}
                      className="topic-card"
                      data-topic={topic.id}
                      aria-label={t('home.topicLabel', { topic: topic.label, count })}
                    >
                      {body}
                    </AriaLink>
                  ) : (
                    // Ami még üres, az letiltva látszik a helyén, az okkal együtt (döntésnapló).
                    <span className="topic-card is-disabled" aria-disabled="true">
                      {body}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="home-teachers" aria-labelledby="teachers-title">
          <h2 id="teachers-title">{t('home.teachersTitle')}</h2>
          <p>{t('home.teachersText')}</p>
          <div className="home-teachers-actions">
            <ButtonLink href={config.links.teachers} variant="primary">
              {t('home.login')}
            </ButtonLink>
            <ButtonLink href={config.links.requestAccess} variant="outline">
              {t('home.requestAccess')}
            </ButtonLink>
          </div>
        </section>
      </main>
      <SiteFooter config={config} teacher={false} />
    </div>
  );
}
