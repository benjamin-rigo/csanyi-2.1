import type React from 'react';
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { Button, LinkButton } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Field, FieldContent, FieldDescription, FieldLabel } from '@/components/ui/field';
import { cn } from '@/lib/utils';
import { useFocusRing } from 'react-aria';
import { Dialog, DialogTitle } from '@/components/ui/dialog';
import { badgeVariants } from '@/components/ui/badge';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { useSharedProject, type Config, type Gallery, type Point, type Project, type SoundField } from '../lib/data';
import { articleFor, fromSuffix, t, tList } from '../lib/i18n';
import { detectPlatform } from '../lib/device';
import { layerVoices, preload, SceneAudio } from '../lib/audio';
import { distanceToEdge, edgeGain, inShape, shapePath } from '../lib/geometry';
import { Icon } from '../components/Icon';
import { textVariants } from '@/components/ui/typography';
import { LAST_TOPIC_KEY, topicsOf } from './Home';

const DESCRIPTIONS_KEY = 'szinhang.descriptions';
const HOW_SHOWN_KEY = 'szinhang.howShown';

/** Egy téma képei egyenként (/tema/:topic/:n), vagy egy megosztott kép (/kep/:id). */
export function Player({ gallery, config }: { gallery: Gallery; config: Config }) {
  const { topic: topicId, n, id } = useParams();
  const navigate = useNavigate();
  const topic = topicId ? topicsOf(gallery, config.home.featuredCategories).find((tp) => tp.id === topicId) : undefined;
  const inGallery = id ? gallery.projects.find((p) => p.id === id) : undefined;
  // Ami nincs a galériában, az linkkel megosztott is lehet.
  const shared = useSharedProject(id, !id || Boolean(inGallery));

  // A szerkesztő Előnézete visszavár: onnan nyitva a vissza gomb a szerkesztőbe visz, nem a témákhoz.
  const returnTo = (useLocation().state as { returnTo?: string } | null)?.returnTo;
  const back = useCallback(() => {
    if (returnTo) return void navigate(returnTo);
    if (topicId) sessionStorage.setItem(LAST_TOPIC_KEY, topicId);
    navigate('/');
  }, [navigate, returnTo, topicId]);

  if (id && !inGallery && shared.status === 'loading') {
    return (
      <main className="player player-missing" aria-busy="true">
        <p>{t('app.loading')}</p>
      </main>
    );
  }
  const list = topic ? topic.projects : inGallery ? [inGallery] : shared.status === 'ready' && shared.data ? [shared.data] : [];
  const index = topic ? Math.min(Math.max(Number(n) || 1, 1), list.length) - 1 : 0;
  const project = list[index];
  if (!project) {
    return (
      <main className="player player-missing">
        <h1>{topic ? t('player.emptyTopic') : t('player.notFound')}</h1>
        <LinkButton href="/" variant="outline">
          {t('player.backToTopics')}
        </LinkButton>
      </main>
    );
  }
  const go = (k: number) => {
    if (topic) void navigate(`/tema/${topic.id}/${k + 1}`);
  };
  return (
    <PlayerScene
      key={project.id}
      project={project}
      config={config}
      topicLabel={topic?.label ?? t('player.shared')}
      index={index}
      total={list.length}
      onPrev={index > 0 ? () => go(index - 1) : undefined}
      onNext={list.length > 1 || topic ? () => (index < list.length - 1 ? go(index + 1) : 'end') : undefined}
      onRestart={() => go(0)}
      onBack={back}
      backLabel={returnTo ? t('player.backToEditor') : t('player.back')}
      backLongLabel={returnTo ? t('player.backToEditorLong') : t('player.backToTopics')}
    />
  );
}

type Phase = 'intro' | 'explore' | 'end';

// Széles képernyő (Tailwind lg, 64rem): itt fér el a kép mellett a Kép infó panel.
const WIDE_QUERY = '(min-width: 64rem)';
function useWide() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(WIDE_QUERY);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => window.matchMedia(WIDE_QUERY).matches,
  );
}

/** A hangmező „legmélyebb” pontja (a széltől legtávolabbi belső pont): itt a hang teljes erővel szól. */
function insidePoint(field: SoundField): Point {
  const pts = field.polygons.flat();
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  let best: Point = pts[0];
  let depth = -1;
  for (let i = 1; i < 24; i++)
    for (let j = 1; j < 24; j++) {
      const p: Point = [x0 + ((x1 - x0) * i) / 24, y0 + ((y1 - y0) * j) / 24];
      if (!inShape(p[0], p[1], field.polygons)) continue;
      const d = distanceToEdge(p[0], p[1], field.polygons);
      if (d > depth) [best, depth] = [p, d];
    }
  return best;
}

function PlayerScene({
  project,
  config,
  topicLabel,
  index,
  total,
  onPrev,
  onNext,
  onRestart,
  onBack,
  backLabel,
  backLongLabel,
}: {
  project: Project;
  config: Config;
  topicLabel: string;
  index: number;
  total: number;
  onPrev?: () => void;
  onNext?: () => void | 'end';
  onRestart: () => void;
  onBack: () => void;
  backLabel: string;
  backLongLabel: string;
}) {
  const v = config.viewer;
  const platform = detectPlatform();
  const wide = useWide();
  const imgW = project.image.width ?? 4;
  const imgH = project.image.height ?? 3;
  const headingId = useId();
  const bodyId = useId();
  const stageRef = useRef<HTMLDivElement>(null);
  // A kép fókuszkerete csak billentyűzetnél látszik, egérrel és érintéssel nem.
  const { isFocusVisible, focusProps } = useFocusRing();
  const frameRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>('intro');
  const [descriptions, setDescriptions] = useState(() => localStorage.getItem(DESCRIPTIONS_KEY) !== 'off');
  const descriptionsRef = useRef(descriptions);
  const [active, setActive] = useState<SoundField | null>(null);
  const activeRef = useRef<SoundField | null>(null);
  const [finger, setFinger] = useState<Point | null>(null);
  const [live, setLive] = useState('');
  const spoken = useRef(new Set<string>());
  const describeTimer = useRef(0);
  const [showHow] = useState(() => index === 0 || !sessionStorage.getItem(HOW_SHOWN_KEY));
  const position = t('player.position', { n: index + 1, total });

  const audioRef = useRef<SceneAudio | null>(null);
  useEffect(() => {
    const audio = new SceneAudio({
      backgrounds: project.backgrounds,
      fadeInMs: v.backgroundFadeInMs,
      fadeOutMs: v.backgroundFadeOutMs,
      duckLevel: v.backgroundDuckLevel,
      fieldFadeMs: v.fieldFadeMs,
    });
    audioRef.current = audio;
    return () => {
      audio.dispose();
      audioRef.current = null;
    };
  }, [project.backgrounds, v]);

  useEffect(() => {
    document.title = t('player.documentTitle', { title: project.title, topic: topicLabel });
    preload([...project.backgrounds, ...project.fields.flatMap((f) => f.sounds)]);
    if (showHow) sessionStorage.setItem(HOW_SHOWN_KEY, '1');
  }, [project, topicLabel, showHow]);

  // A felolvasó ugyanazt a szöveget is újra bemondja.
  const announce = useCallback((text: string) => {
    setLive('');
    window.setTimeout(() => setLive(text), 50);
  }, []);

  /** Leírás: a pedagógus felvett hangja (közben a hangmező hangja lehalkul); ha nincs, csak a felolvasónak a szöveg. Gépi beszéd nincs. */
  const describe = useCallback(
    (field: SoundField, again: boolean) => {
      const audio = audioRef.current;
      if (!audio) return;
      spoken.current.add(field.id);
      if (field.descriptionSound) return audio.speak(field.id, field.descriptionSound, again);
      announce(field.description || field.name);
    },
    [announce],
  );

  /** A „megtalált” hangmező (lágy szélnél a küszöb fölött): felirat, és bekapcsolt leírásnál képenként egyszer a leírás,
      ha a gyerek a hangmezőn marad (descriptionDelayMs); elhagyáskor vagy felengedéskor az időzítő törlődik. */
  const found = useCallback(
    (field: SoundField | null) => {
      if (field?.id === activeRef.current?.id) return;
      activeRef.current = field;
      setActive(field);
      window.clearTimeout(describeTimer.current);
      if (!field) return;
      if (descriptionsRef.current && !spoken.current.has(field.id)) {
        describeTimer.current = window.setTimeout(() => describe(field, false), v.descriptionDelayMs);
      }
    },
    [describe, v.descriptionDelayMs],
  );

  /** Egy pont a képen (kép koordinátában): a lágy szél szerint szólnak a hangmezők. */
  const touchAt = useCallback(
    (x: number, y: number) => {
      const edge = v.edgeMaxFraction * Math.min(imgW, imgH);
      const hits = project.fields.map((f) => ({ field: f, gain: edgeGain(x, y, f.polygons, f.softness * edge) })).filter((h) => h.gain > 0);
      audioRef.current?.setFields(hits.flatMap(({ field, gain }) => layerVoices(field.id, field.sounds, gain)));
      const strongest = hits.reduce<(typeof hits)[number] | null>((best, h) => (!best || h.gain > best.gain ? h : best), null);
      found(strongest && strongest.gain >= v.descriptionThreshold ? strongest.field : null);
    },
    [found, imgH, imgW, project.fields, v.descriptionThreshold, v.edgeMaxFraction],
  );

  const release = useCallback(() => {
    audioRef.current?.setFields([]);
    found(null);
  }, [found]);

  /** Újrahallgatás: a hang elölről, bekapcsolt leírásnál utána a leírás. */
  const replay = useCallback(
    () => {
      const field = activeRef.current;
      if (!field) return announce(t('player.hint'));
      audioRef.current?.restartFields(layerVoices(field.id, field.sounds, 1));
      window.clearTimeout(describeTimer.current);
      if (descriptionsRef.current) describeTimer.current = window.setTimeout(() => describe(field, true), v.replayDescriptionDelayMs);
    },
    [announce, describe, v.replayDescriptionDelayMs],
  );

  const toggleDescriptions = useCallback(
    (on: boolean) => {
      descriptionsRef.current = on;
      setDescriptions(on);
      localStorage.setItem(DESCRIPTIONS_KEY, on ? 'on' : 'off');
      if (phase === 'explore') announce(on ? t('player.descriptionsOn') : t('player.descriptionsOff'));
    },
    [announce, phase],
  );

  // Indítás (felhasználói mozdulat): indító jel, háttérhang, a fókusz a képre.
  const start = useCallback(() => {
    setPhase('explore');
    void audioRef.current?.start();
  }, []);
  useEffect(() => {
    if (phase === 'explore') stageRef.current?.focus();
  }, [phase]);

  // Nyitott ablaknál az Esc a témákhoz visz (döntésnapló: Esc vissza a témákhoz).
  useEffect(() => {
    if (phase === 'explore') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onBack();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, onBack]);

  // Emlékeztető, ha a gyerek nem talál hangot; legfeljebb kétszer, az első találat után soha.
  useEffect(() => {
    if (phase !== 'explore') return;
    let count = 0;
    let timer = 0;
    const schedule = () => {
      timer = window.setTimeout(() => {
        if (spoken.current.size || activeRef.current) return;
        count += 1;
        announce(t('player.reminder'));
        if (count < v.reminderMax) schedule();
      }, v.reminderDelayMs);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, [announce, phase, v.reminderDelayMs, v.reminderMax]);

  const next = useCallback(() => {
    if (onNext?.() === 'end') {
      release();
      setPhase('end');
    }
  }, [onNext, release]);

  const info = useCallback(() => {
    release();
    setPhase('intro');
  }, [release]);

  // Billentyűzet a képen: a felolvasó minden billentyűt átad (role="application").
  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = (Math.min(imgW, imgH) / 20) * (e.shiftKey ? 3 : 1);
    const arrows: Record<string, Point> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const key = e.key.toLowerCase();
    if (arrows[e.key]) {
      e.preventDefault();
      const from = finger ?? [imgW / 2, imgH / 2];
      const to: Point = [
        Math.min(imgW, Math.max(0, from[0] + arrows[e.key][0] * step)),
        Math.min(imgH, Math.max(0, from[1] + arrows[e.key][1] * step)),
      ];
      setFinger(to);
      touchAt(to[0], to[1]);
    } else if (e.key === 'Tab' && project.fields.length) {
      e.preventDefault();
      const fields = project.fields;
      const at = activeRef.current ? fields.indexOf(activeRef.current) : -1;
      const field = fields[(at + (e.shiftKey ? -1 : 1) + fields.length) % fields.length];
      const p = insidePoint(field);
      setFinger(p);
      touchAt(p[0], p[1]);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      replay();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onBack();
    } else if (key === 'l') toggleDescriptions(!descriptionsRef.current);
    else if (key === 'i') info();
    else if (key === 's') announce(t('player.help'));
    else if (key === 'k' && onNext) next();
    else if (key === 'e' && onPrev) onPrev();
  };

  const toImage = (clientX: number, clientY: number): Point | null => {
    const r = frameRef.current?.getBoundingClientRect();
    if (!r) return null;
    return [((clientX - r.left) / r.width) * imgW, ((clientY - r.top) / r.height) * imgH];
  };

  // Érintés: simogatás; dupla koppintás: újrahallgatás. (Felolvasóval az érintés nem jut ide.)
  useEffect(() => {
    // A színpadon figyel, nem a képen: a kép körüli sáv is a kép része.
    const frame = stageRef.current;
    if (!frame || phase !== 'explore') return;
    let lastTap = 0;
    const onStart = (e: TouchEvent) => {
      const now = performance.now();
      if (now - lastTap < 300) replay();
      lastTap = now;
      const p = toImage(e.touches[0].clientX, e.touches[0].clientY);
      if (p) touchAt(p[0], p[1]);
    };
    const onMove = (e: TouchEvent) => {
      e.preventDefault();
      const p = toImage(e.touches[0].clientX, e.touches[0].clientY);
      if (p) touchAt(p[0], p[1]);
    };
    frame.addEventListener('touchstart', onStart, { passive: true });
    frame.addEventListener('touchmove', onMove, { passive: false });
    frame.addEventListener('touchend', release);
    frame.addEventListener('touchcancel', release);
    return () => {
      frame.removeEventListener('touchstart', onStart);
      frame.removeEventListener('touchmove', onMove);
      frame.removeEventListener('touchend', release);
      frame.removeEventListener('touchcancel', release);
    };
    // toImage csak a ref-et olvassa
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, release, replay, touchAt]);

  const names = project.fields.map((f) => f.name).filter(Boolean);
  const soundsText = descriptions
    ? t('player.soundsList', { count: names.length, names: names.join(', ') })
    : t('player.soundsCount', { count: project.fields.length });
  const fingerR = Math.min(imgW, imgH) * 0.03;

  const open = phase !== 'explore';
  const describedBy = phase === 'end' ? bodyId : `${headingId}-meta ${bodyId}`;
  const infoTitle = phase === 'end' ? t('player.endTitle') : project.title;
  // Tagolás: cím és helyzet; a kép (leírás, hangok); az útmutató a billentyűkkel; a beállítás. Csoportok között group, csoporton belül row.
  const infoContent = (title: React.ReactNode) => (
    <div className="flex flex-col gap-related">
      <div className="flex flex-col gap-tight">
        {title}
        {phase !== 'end' && (
          <p id={`${headingId}-meta`} className="text-muted-foreground">
            {[project.author && t('player.by', { author: project.author }), `${topicLabel}, ${t('player.positionLong', { n: index + 1, total, article: articleFor(total), suffix: fromSuffix(total) })}`]
              .filter(Boolean)
              .join(', ')}
          </p>
        )}
      </div>
      {phase === 'end' ? (
        <p id={bodyId}>{t('player.endText', { topic: topicLabel })}</p>
      ) : (
        <>
          <div id={bodyId} className="flex flex-col gap-row">
            {project.shortDescription && <p>{project.shortDescription}</p>}
            <p>{soundsText}</p>
          </div>
          {showHow && (
            // Az útmutató külön dobozban, hogy elváljon a kép leírásától. role="note": a felolvasó a sorában olvassa, nem szakít félbe.
            <Alert size="lg" role="note" aria-labelledby={`${headingId}-how`}>
              <AlertTitle id={`${headingId}-how`} className="font-semibold">{t('player.howToTitle')}</AlertTitle>
              <p>{t(`player.howTo.${platform}`)}</p>
              {platform === 'desktop' && (
                <dl className="mt-row flex flex-wrap gap-x-related gap-y-row text-sm">
                  {tList<{ key: string; text: string }>('player.keys').map((k) => (
                    <div key={k.key} className="flex items-center gap-tight">
                      <dt>
                        <kbd className={badgeVariants({ variant: 'key' })}>{k.key}</kbd>
                      </dt>
                      <dd>{k.text}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </Alert>
          )}
          <Field orientation="horizontal">
            <Switch id={`${headingId}-desc`} isSelected={descriptions} onChange={toggleDescriptions} aria-describedby={`${headingId}-desc-help`} />
            <FieldContent>
              <FieldLabel htmlFor={`${headingId}-desc`}>{t('player.descriptions')}</FieldLabel>
              <FieldDescription id={`${headingId}-desc-help`}>{t('player.descriptionsHelp')}</FieldDescription>
            </FieldContent>
          </Field>
        </>
      )}
    </div>
  );
  // A gombok közvetlenül a tartalom alatt: elöl a fő gomb teljes szélességben, alatta a két mellékes lépés egyforma szélesen.
  const infoActions =
    phase === 'end' ? (
      <div className="flex flex-col gap-related">
        <Button onPress={onRestart} autoFocus>
          {t('player.restart')}
        </Button>
        <Button variant="outline" onPress={onBack}>
          {backLongLabel}
        </Button>
      </div>
    ) : (
      <div className="flex flex-col gap-related">
        <Button onPress={start} autoFocus>
          {t('player.start')}
        </Button>
        <div className="grid grid-cols-2 gap-related">
          <Button variant="outline" onPress={onBack}>
            {backLongLabel}
          </Button>
          <Button variant="outline" isDisabled={!onNext} onPress={next}>
            {t('player.nextImage')}
          </Button>
        </div>
      </div>
    );

  return (
    // Rács három sorral (fejléc, kép, gombsor). A kép érintőfelülete mindhárom sort kitölti, a fejléc és a gombsor felette van:
    // így a gyerek a készülék széléig keres, a gombok pedig minden képnél ugyanott vannak (a képernyőhöz igazodnak, nem a képhez).
    <div data-density="kid" className={cn('player dark grid h-dvh grid-rows-[auto_1fr_auto] overflow-hidden bg-background text-foreground', wide && open && 'grid-cols-[1fr_var(--player-panel-w)]')} style={{ '--ratio': `${imgW} / ${imgH}` } as React.CSSProperties}>
      <header className="pointer-events-none z-10 col-start-1 row-start-1 mx-auto flex w-full max-w-3xl flex-wrap items-center gap-4 p-4 *:pointer-events-auto">
        <Button variant="outline" onPress={onBack}>
          <Icon name="back" data-icon="inline-start" />
          {backLabel}
        </Button>
        <p className="order-last w-full truncate text-lg font-semibold sm:order-none sm:w-auto sm:flex-1">
          {topicLabel} <span className="ms-2 font-normal text-muted-foreground">{position}</span>
        </p>
        <Field orientation="horizontal" className="ms-auto w-auto">
          <Switch id={`${headingId}-desc-top`} isSelected={descriptions} onChange={toggleDescriptions} />
          <FieldLabel htmlFor={`${headingId}-desc-top`}>{t('player.descriptions')}</FieldLabel>
        </Field>
      </header>

      <div className="sr-only">
        <h1>{project.title}</h1>
        {project.author && <p>{t('player.by', { author: project.author })}</p>}
      </div>

      <div
        ref={stageRef}
        className={cn('player-stage col-start-1 row-span-full grid grid-rows-subgrid', isFocusVisible && 'ring-4 ring-ring ring-inset')}
        {...focusProps}
        role="application"
        tabIndex={-1}
        aria-label={t('player.stageLabel', { title: project.title })}
        onKeyDown={onKeyDown}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse' || phase !== 'explore') return;
          const p = toImage(e.clientX, e.clientY);
          if (p) touchAt(p[0], p[1]);
        }}
        onPointerLeave={(e) => e.pointerType === 'mouse' && release()}
        onClick={() => (phase === 'explore' ? replay() : wide && phase === 'intro' && start())}
      >
        <div className="player-fit">
        <div ref={frameRef} className="player-frame">
          {project.image.src && <img src={project.image.src} alt="" draggable={false} />}
          <svg viewBox={`0 0 ${imgW} ${imgH}`} aria-hidden="true" focusable="false">
            {project.fields.map((f) => (
              <path key={f.id} d={shapePath(f.polygons)} fillRule="evenodd" className={`player-field${f.id === active?.id ? ' is-active' : ''}`} />
            ))}
            {finger && (
              <g className="player-finger">
                <circle cx={finger[0]} cy={finger[1]} r={fingerR} className="player-finger-outer" />
                <circle cx={finger[0]} cy={finger[1]} r={fingerR} className="player-finger-inner" />
              </g>
            )}
          </svg>
        </div>
        </div>
      </div>

      {/* Telefonon két sor (fent A képről, alatta Előző és Következő), hogy minden felirat elférjen; szélesebben egy sor. */}
      <nav hidden={wide && open} className="pointer-events-none z-10 col-start-1 row-start-3 mx-auto grid w-full max-w-3xl grid-cols-2 gap-2 p-4 *:pointer-events-auto sm:grid-cols-3" aria-label={topicLabel}>
        <Button variant="outline" isDisabled={!onPrev} onPress={onPrev}>
          {t('player.prev')}
        </Button>
        <Button variant="outline" onPress={info} className="order-first col-span-2 sm:order-none sm:col-span-1">
          {t('player.info')}
        </Button>
        <Button isDisabled={!onNext} onPress={next}>
          {t('player.next')}
        </Button>
      </nav>

      <p className="sr-only" aria-live="polite">
        {live}
      </p>

      {/* A képről: felolvasóval ezt hallja, felolvasó nélkül ezt látja; innen indul a felfedezés.
          Széles képernyőn jobb oldali panel teljes magasságban (a kép mellette, élesen, nem mosódik el),
          keskenyebben középre tett ablak. A tartalom és a sorrend mindkettőben ugyanaz (döntésnapló, Kép infó). */}
      {wide ? (
        open && (
          <aside
            role="dialog"
            aria-labelledby={headingId}
            aria-describedby={describedBy}
            className="col-start-2 row-span-full flex min-h-0 flex-col justify-center gap-related overflow-y-auto rounded-s-xl bg-popover p-related text-body text-popover-foreground"
          >
            {infoContent(<h2 id={headingId} className={textVariants({ role: 'title' })}>{infoTitle}</h2>)}
            {infoActions}
          </aside>
        )
      ) : (
        <Dialog
          isOpen={open}
          // Az ablak mellé kattintás (vagy érintés) a képre visz: elindítja a felfedezést. Az Esc külön, a témákhoz vezet.
          onOpenChange={(o) => !o && (phase === 'end' ? onBack() : start())}
          isKeyboardDismissDisabled
          showCloseButton={false}
          size="lg"
          className="dark"
          // Az ablak a lapozón kívül (portálban) jelenik meg: a gyerek-sűrűséget (betű, kapcsoló, gombok) itt is meg kell adni.
          data-density="kid"
          aria-labelledby={headingId}
          aria-describedby={describedBy}
        >
          {infoContent(<DialogTitle id={headingId} className={textVariants({ role: 'title' })}>{infoTitle}</DialogTitle>)}
          {infoActions}
        </Dialog>
      )}
    </div>
  );
}
