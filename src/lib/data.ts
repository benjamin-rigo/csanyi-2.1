import { useEffect, useState } from 'react';
import { supabase } from './supabase';

export type Point = [number, number];

export interface Sound {
  src: string;
  volume: number;
}

export interface SoundField {
  id: string;
  name: string;
  description: string;
  /** A hangmező hangrétegei: egyszerre szólnak, mindegyik saját hangerővel. Üres: még nincs hang (félkész projekt). */
  sounds: Sound[];
  /** Felvett leírás: kikapcsolt felolvasónál ez szól érintésre. */
  descriptionSound: Sound | null;
  /** Egy vagy több sokszög (lyukakkal), páros-páratlan kitöltéssel. */
  polygons: Point[][];
  /** Lágy szél 0–1: a szélétől befelé ekkora sávban erősödik a hang. */
  softness: number;
}

export interface Project {
  id: string;
  title: string;
  author: string;
  shortDescription: string;
  categories: string[];
  /** thumb: kb. 800 px széles kis kép az előnézetekhez; ha nincs, a src a tartalék. */
  image: { src: string | null; thumb?: string | null; width: number | null; height: number | null };
  /** A háttérhang rétegei: egyszerre szólnak, mindegyik saját hangerővel. */
  backgrounds: Sound[];
  fields: SoundField[];
}

export interface Category {
  id: string;
  label: string;
  icon: string | null;
}

export interface Gallery {
  categories: Category[];
  /** A Minden kép sorrendjében (admin rendezi). */
  projects: Project[];
  /** Témánként a képek azonosítói a megjelenés sorrendjében (admin rendezi). */
  order?: Record<string, string[]>;
}

export interface Config {
  contactEmail: string;
  links: Record<'help' | 'teachers' | 'requestAccess' | 'accessibility' | 'privacy' | 'terms' | 'foundation', string>;
  auth: { passwordMinLength: number };
  upload: { imageMaxMb: number; soundMaxMb: number };
  onboarding: { sampleProjectId: string };
  editor: {
    autosaveDelayMs: number;
    brushDefault: number;
    brushMin: number;
    brushMax: number;
    zoomMin: number;
    zoomMax: number;
    zoomStep: number;
    softnessDefault: number;
    /** Új háttérréteg hangereje (0–1). */
    backgroundVolumeDefault: number;
    /** A rajzterület érzékenysége (DrawingCanvas). */
    pointer: { clickPx: number; closePx: number; pointPx: number; keyStep: number; keyStepBig: number };
  };
  viewer: {
    backgroundFadeInMs: number;
    backgroundFadeOutMs: number;
    backgroundDuckLevel: number;
    fieldFadeMs: number;
    reminderDelayMs: number;
    reminderMax: number;
    /** Ennyi ideig a hangmezőre ugró fókuszt visszatesszük az üdvözlésre. */
    welcomeSettleMs: number;
    /** Teljes lágyságnál az átmeneti sáv szélessége, a kép rövidebb oldalának hányadában. */
    edgeMaxFraction: number;
    /** E fölötti erősségnél számít „megtaláltnak” a hangmező: felirat, leíró hang. */
    descriptionThreshold: number;
    /** Bekapcsolt leírásoknál ennyi idő után jön a leírás a hang után. */
    descriptionDelayMs: number;
    replayDescriptionDelayMs: number;
  };
  /** A főoldalon mindig látszó témák (üresen letiltva). */
  home: {
    featuredCategories: string[];
    /** Nyitókép: a kép, a felirata (cím, alkotó, év) és a jogi megjegyzés. */
    hero: { src: string; srcSmall: string; srcMedium: string; caption: string; credit: string };
    /** Téma-csempék háttérképe, a téma azonosítója szerint (a „Minden kép” is). */
    topicImages: Record<string, string>;
  };
}

/** Az „Összes kép” kategória azonosítója: ez nem szűr. */
export const ALL_CATEGORY = 'all';

/**
 * A telepítési alapcímhez igazított URL (pl. GitHub Pages: /csanyi-2.0/).
 * A tárhelyre feltöltött fájlok teljes URL-lel jönnek, azokat változatlanul hagyjuk.
 */
export function assetUrl(path: string): string {
  if (/^https?:/.test(path)) return path;
  return import.meta.env.BASE_URL + path.replace(/^\//, '');
}

function withBase(sound: Sound): Sound {
  return { ...sound, src: assetUrl(sound.src) };
}

/** Az adatbázisban hiányzó hang { src: null } formában jön; ezt null-ra egyszerűsítjük. */
function soundOrNull(sound: { src: string | null; volume: number } | null): Sound | null {
  return sound?.src ? withBase(sound as Sound) : null;
}

/** A rétegek; a régebbi adat még egyetlen hangot ad (sound, background). */
function layers(list: Sound[] | undefined, single: { src: string | null; volume: number } | null | undefined): Sound[] {
  const raw = list ?? (single ? [single] : []);
  return raw.flatMap((s) => soundOrNull(s) ?? []);
}

function resolveProject(p: Project): Project {
  const legacyProject = p as Project & { background?: Sound | null };
  return {
    ...p,
    image: { ...p.image, src: p.image.src && assetUrl(p.image.src), thumb: p.image.thumb ? assetUrl(p.image.thumb) : p.image.src && assetUrl(p.image.src) },
    backgrounds: layers(p.backgrounds, legacyProject.background),
    fields: p.fields.map((f) => {
      // A régebbi adat még egyetlen sokszöget (points) és egyetlen hangot (sound) ad.
      const legacy = f as SoundField & { points?: Point[]; sound?: Sound | null };
      return {
        ...f,
        sounds: layers(f.sounds, legacy.sound),
        descriptionSound: soundOrNull(f.descriptionSound ?? null),
        polygons: f.polygons ?? (legacy.points ? [legacy.points] : []),
        softness: f.softness ?? 0,
      };
    }),
  };
}

function resolveGallery(g: Gallery): Gallery {
  return { ...g, projects: g.projects.map(resolveProject) };
}

const cache = new Map<string, Promise<unknown>>();

function load<T>(url: string): Promise<T> {
  if (!cache.has(url)) {
    cache.set(
      url,
      // A GitHub Pages 10 percig gyorsítótáraz; így egy frissítés után sem maradunk régi beállításokkal.
      fetch(url, { cache: 'no-cache' }).then((res) => {
        if (!res.ok) throw new Error(`${url}: ${res.status}`);
        return res.json();
      }),
    );
  }
  return cache.get(url) as Promise<T>;
}

type State<T> = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: T };

/** Csak a beállítások (a pedagógus oldalnak nem kell a galéria). */
export function useConfig(): Config | null {
  const [config, setConfig] = useState<Config | null>(null);
  useEffect(() => {
    let alive = true;
    void load<Config>(assetUrl('data/config.json')).then((c) => alive && setConfig(c));
    return () => {
      alive = false;
    };
  }, []);
  return config;
}

export async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw error;
  return data as T;
}

/** A galéria a Supabase-ből, a beállítások a config.json-ból. */
export function useData(): State<{ gallery: Gallery; config: Config }> {
  const [state, setState] = useState<State<{ gallery: Gallery; config: Config }>>({ status: 'loading' });
  useEffect(() => {
    let alive = true;
    Promise.all([rpc<Gallery>('gallery'), load<Config>(assetUrl('data/config.json'))])
      .then(([gallery, config]) =>
        alive && setState({ status: 'ready', data: { gallery: resolveGallery(gallery), config } }),
      )
      .catch(() => alive && setState({ status: 'error' }));
    return () => {
      alive = false;
    };
  }, []);
  return state;
}

/** Linkkel megosztott (galériában nem szereplő) projekt. null: nincs ilyen, vagy privát. */
export function useSharedProject(id: string | undefined, skip: boolean): State<Project | null> {
  const [state, setState] = useState<State<Project | null>>({ status: 'loading' });
  useEffect(() => {
    if (skip || !id) return;
    let alive = true;
    const isUuid = /^[0-9a-f-]{36}$/i.test(id);
    (isUuid ? rpc<Project | null>('shared_project', { p_id: id }) : Promise.resolve(null))
      .then((p) => alive && setState({ status: 'ready', data: p && resolveProject(p) }))
      .catch(() => alive && setState({ status: 'error' }));
    return () => {
      alive = false;
    };
  }, [id, skip]);
  return state;
}
