import type React from 'react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Button, Description, Label, Modal, Switch } from '@heroui/react';
import { useSharedProject, type Config, type Gallery, type Point, type Project, type SoundField } from '../lib/data';
import { t } from '../lib/i18n';
import { detectPlatform } from '../lib/device';
import { layerVoices, preload, SceneAudio } from '../lib/audio';
import { distanceToEdge, edgeGain, inShape, shapePath } from '../lib/geometry';
import { Icon } from '../components/Icon';
import { ButtonLink } from '../components/SiteHeader';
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

  const back = useCallback(() => {
    if (topicId) sessionStorage.setItem(LAST_TOPIC_KEY, topicId);
    navigate('/');
  }, [navigate, topicId]);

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
        <ButtonLink href="/" variant="secondary">
          {t('player.backToTopics')}
        </ButtonLink>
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
    />
  );
}

type Phase = 'intro' | 'explore' | 'end';
type Input = 'keyboard' | 'pointer';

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
}) {
  const v = config.viewer;
  const platform = detectPlatform();
  const imgW = project.image.width ?? 4;
  const imgH = project.image.height ?? 3;
  const headingId = useId();
  const bodyId = useId();
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>('intro');
  const [descriptions, setDescriptions] = useState(() => localStorage.getItem(DESCRIPTIONS_KEY) !== 'off');
  const descriptionsRef = useRef(descriptions);
  const [active, setActive] = useState<SoundField | null>(null);
  const activeRef = useRef<SoundField | null>(null);
  const [finger, setFinger] = useState<Point | null>(null);
  const [live, setLive] = useState('');
  const [reminder, setReminder] = useState('');
  const spoken = useRef(new Set<string>());
  const describeTimer = useRef(0);
  const [showHow] = useState(() => index === 0 || !sessionStorage.getItem(HOW_SHOWN_KEY));
  const position = t('player.position', { n: index + 1, total });

  const audioRef = useRef<SceneAudio | null>(null);
  useEffect(() => {
    const audio = new SceneAudio({
      backgrounds: project.backgrounds,
      startCue: v.startCue,
      fadeInMs: v.backgroundFadeInMs,
      fadeOutMs: v.backgroundFadeOutMs,
      duckLevel: v.backgroundDuckLevel,
      fieldFadeMs: v.fieldFadeMs,
    });
    audioRef.current = audio;
    return () => {
      audio.dispose();
      audioRef.current = null;
      window.speechSynthesis?.cancel();
    };
  }, [project.backgrounds, v]);

  useEffect(() => {
    document.title = t('player.documentTitle', { title: project.title, topic: topicLabel });
    preload([v.startCue, ...project.backgrounds, ...project.fields.flatMap((f) => f.sounds)]);
    if (showHow) sessionStorage.setItem(HOW_SHOWN_KEY, '1');
  }, [project, topicLabel, v.startCue, showHow]);

  // A felolvasó ugyanazt a szöveget is újra bemondja.
  const announce = useCallback((text: string) => {
    setLive('');
    window.setTimeout(() => setLive(text), 50);
  }, []);

  /**
   * Leírás: a pedagógus felvett hangja; ha nincs, billentyűzetnél a felolvasó mondja (élő régió),
   * érintésnél és egérnél a böngésző magyar hangja. Közben a hangmező hangja lehalkul.
   */
  const describe = useCallback(
    (field: SoundField, input: Input, again: boolean) => {
      const audio = audioRef.current;
      if (!audio) return;
      spoken.current.add(field.id);
      if (field.descriptionSound) return audio.speak(field.id, field.descriptionSound, again);
      const text = field.description || field.name;
      const voice = window.speechSynthesis?.getVoices().find((vc) => vc.lang.toLowerCase().startsWith('hu'));
      if (input === 'pointer' && voice) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.voice = voice;
        u.lang = voice.lang;
        u.onstart = () => audio.duckForSpeech(v.backgroundDuckLevel);
        u.onend = () => audio.duckForSpeech(1);
        window.speechSynthesis.speak(u);
        return;
      }
      announce(text);
    },
    [announce, v.backgroundDuckLevel],
  );

  /** A „megtalált” hangmező (lágy szélnél a küszöb fölött): felirat, és bekapcsolt leírásnál képenként egyszer a leírás. */
  const found = useCallback(
    (field: SoundField | null, input: Input) => {
      if (field?.id === activeRef.current?.id) return;
      activeRef.current = field;
      setActive(field);
      window.clearTimeout(describeTimer.current);
      if (!field) return;
      setReminder('');
      if (descriptionsRef.current && !spoken.current.has(field.id)) {
        describeTimer.current = window.setTimeout(() => describe(field, input, false), v.descriptionDelayMs);
      }
    },
    [describe, v.descriptionDelayMs],
  );

  /** Egy pont a képen (kép koordinátában): a lágy szél szerint szólnak a hangmezők. */
  const touchAt = useCallback(
    (x: number, y: number, input: Input) => {
      const edge = v.edgeMaxFraction * Math.min(imgW, imgH);
      const hits = project.fields.map((f) => ({ field: f, gain: edgeGain(x, y, f.polygons, f.softness * edge) })).filter((h) => h.gain > 0);
      audioRef.current?.setFields(hits.flatMap(({ field, gain }) => layerVoices(field.id, field.sounds, gain)));
      const strongest = hits.reduce<(typeof hits)[number] | null>((best, h) => (!best || h.gain > best.gain ? h : best), null);
      found(strongest && strongest.gain >= v.descriptionThreshold ? strongest.field : null, input);
    },
    [found, imgH, imgW, project.fields, v.descriptionThreshold, v.edgeMaxFraction],
  );

  const release = useCallback(() => {
    audioRef.current?.setFields([]);
    found(null, 'pointer');
  }, [found]);

  /** Újrahallgatás: a hang elölről, bekapcsolt leírásnál utána a leírás. */
  const replay = useCallback(
    (input: Input) => {
      const field = activeRef.current;
      if (!field) return announce(t('player.hint'));
      audioRef.current?.restartFields(layerVoices(field.id, field.sounds, 1));
      window.clearTimeout(describeTimer.current);
      if (descriptionsRef.current) describeTimer.current = window.setTimeout(() => describe(field, input, true), v.descriptionDelayMs);
    },
    [announce, describe, v.descriptionDelayMs],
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

  // Emlékeztető, ha a gyerek nem talál hangot; legfeljebb kétszer, az első találat után soha.
  useEffect(() => {
    if (phase !== 'explore') return;
    let count = 0;
    let timer = 0;
    const schedule = () => {
      timer = window.setTimeout(() => {
        if (spoken.current.size || activeRef.current) return;
        count += 1;
        setReminder(t('player.reminder'));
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
      touchAt(to[0], to[1], 'keyboard');
    } else if (e.key === 'Tab' && project.fields.length) {
      e.preventDefault();
      const fields = project.fields;
      const at = activeRef.current ? fields.indexOf(activeRef.current) : -1;
      const field = fields[(at + (e.shiftKey ? -1 : 1) + fields.length) % fields.length];
      const p = insidePoint(field);
      setFinger(p);
      touchAt(p[0], p[1], 'keyboard');
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      replay('keyboard');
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
    const frame = frameRef.current;
    if (!frame || phase !== 'explore') return;
    let lastTap = 0;
    const onStart = (e: TouchEvent) => {
      const now = performance.now();
      if (now - lastTap < 300) replay('pointer');
      lastTap = now;
      const p = toImage(e.touches[0].clientX, e.touches[0].clientY);
      if (p) touchAt(p[0], p[1], 'pointer');
    };
    const onMove = (e: TouchEvent) => {
      e.preventDefault();
      const p = toImage(e.touches[0].clientX, e.touches[0].clientY);
      if (p) touchAt(p[0], p[1], 'pointer');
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

  return (
    <div className="player">
      <header className="player-top">
        <Button variant="secondary" size="lg" onPress={onBack}>
          <Icon name="back" />
          {t('player.back')}
        </Button>
        <p className="player-where">
          <span>{topicLabel}</span> <span className="player-pos">{position}</span>
        </p>
        <Switch isSelected={descriptions} onChange={toggleDescriptions} className="player-switch">
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Label>{t('player.descriptions')}</Label>
          </Switch.Content>
        </Switch>
      </header>

      <div className="player-info">
        <h1>{project.title}</h1>
        {project.author && <p>{t('player.by', { author: project.author })}</p>}
      </div>

      <div
        ref={stageRef}
        className="player-stage"
        role="application"
        tabIndex={-1}
        aria-label={t('player.stageLabel', { title: project.title })}
        onKeyDown={onKeyDown}
      >
        <div
          ref={frameRef}
          className="player-frame"
          style={{ '--ratio': `${imgW} / ${imgH}` } as React.CSSProperties}
          onPointerMove={(e) => {
            if (e.pointerType !== 'mouse' || phase !== 'explore') return;
            const p = toImage(e.clientX, e.clientY);
            if (p) touchAt(p[0], p[1], 'pointer');
          }}
          onPointerLeave={(e) => e.pointerType === 'mouse' && release()}
          onClick={() => phase === 'explore' && replay('pointer')}
        >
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

      {/* Fix helyű felirat a kép alatt: a kép nem ugrál, amikor megjelenik. */}
      <div className="player-caption" aria-hidden="true">
        {active ? (
          <>
            <strong>{active.name}</strong>
            {descriptions && <span className="player-caption-text">{active.description}</span>}
            <span className="player-caption-hint">{t('player.replayHint')}</span>
          </>
        ) : (
          <span className="player-caption-text">{reminder || t('player.hint')}</span>
        )}
      </div>

      <nav className="player-dock" aria-label={topicLabel}>
        <Button variant="secondary" size="lg" isDisabled={!onPrev} onPress={onPrev}>
          {t('player.prev')}
        </Button>
        <Button variant="secondary" size="lg" onPress={info}>
          {t('player.info')}
        </Button>
        <Button size="lg" isDisabled={!onNext} onPress={next}>
          {t('player.next')}
        </Button>
      </nav>

      <p className="sr-only" aria-live="polite">
        {live}
      </p>

      {/* Kép infó: felolvasóval ezt hallja, felolvasó nélkül ezt látja; innen indul a felfedezés. */}
      <Modal>
        <Modal.Backdrop isOpen={phase !== 'explore'} onOpenChange={(open) => !open && onBack()}>
          <Modal.Container size="lg">
            <Modal.Dialog aria-labelledby={headingId} aria-describedby={bodyId} className="player-dialog">
              {phase === 'end' ? (
                <>
                  <Modal.Header>
                    <Modal.Heading id={headingId} className="player-dialog-title">
                      {t('player.endTitle')}
                    </Modal.Heading>
                  </Modal.Header>
                  <Modal.Body>
                    <p id={bodyId}>{t('player.endText', { topic: topicLabel })}</p>
                  </Modal.Body>
                  <Modal.Footer>
                    <Button variant="outline" onPress={onBack}>
                      {t('player.backToTopics')}
                    </Button>
                    <Button onPress={onRestart} autoFocus>
                      {t('player.restart')}
                    </Button>
                  </Modal.Footer>
                </>
              ) : (
                <>
                  <Modal.Header>
                    <p className="player-dialog-where">
                      {topicLabel} · {t('player.positionLong', { n: index + 1, total })}
                    </p>
                    <Modal.Heading id={headingId} className="player-dialog-title">
                      {project.title}
                    </Modal.Heading>
                  </Modal.Header>
                  <Modal.Body>
                    <div id={bodyId} className="player-dialog-body">
                      {project.author && <p className="player-dialog-author">{t('player.by', { author: project.author })}</p>}
                      {project.shortDescription && <p>{project.shortDescription}</p>}
                      <p>{soundsText}</p>
                      {showHow && <p className="player-dialog-how">{t(`player.howTo.${platform}`)}</p>}
                    </div>
                    <Switch isSelected={descriptions} onChange={toggleDescriptions} className="player-dialog-switch">
                      <Switch.Content>
                        <Switch.Control>
                          <Switch.Thumb />
                        </Switch.Control>
                        <Label>{t('player.descriptions')}</Label>
                      </Switch.Content>
                      <Description>{t('player.descriptionsHelp')}</Description>
                    </Switch>
                  </Modal.Body>
                  <Modal.Footer>
                    <Button variant="outline" onPress={onBack}>
                      {t('player.backToTopics')}
                    </Button>
                    <Button onPress={start} autoFocus>
                      {t('player.start')}
                    </Button>
                  </Modal.Footer>
                </>
              )}
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  );
}
