import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from '@/components/ui/item';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CircleAlert, Info } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { TextInputField } from '@/components/AuthFields';
import { importLibrarySound, libraryTitle, searchLibrary, type EditorSound, type LibraryResult } from '../../lib/editor';
import { t } from '../../lib/i18n';
import { formatDuration, PlayButton, stopPreview, usePreview } from './SoundCard';

const SEARCH_DELAY_MS = 400;
/** Ennyire a lista aljától kérjük a következő oldalt. */
const LOAD_MORE_MARGIN_PX = 48;

function ResultRow({ result, onSelect }: { result: LibraryResult; onSelect: () => void }) {
  const title = libraryTitle(result.name);
  const { playing } = usePreview(result.preview);
  return (
    // A lejátszott sor halvány felületet kap, a többi keretes: ugyanaz az Item, mint a kiválasztott hang kártyája.
    <Item role="listitem" variant={playing ? 'muted' : 'outline'} size="sm">
      <ItemMedia>
        <PlayButton src={result.preview} title={title} />
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle>{title}</ItemTitle>
        <ItemDescription>
          {formatDuration(result.durationMs)}
          {playing && ` · ${t('teacher.editor.picker.playing')}`}
        </ItemDescription>
      </ItemContent>
      <ItemActions>
      <Button
        variant={playing ? 'default' : 'outline'}
        aria-label={t('teacher.editor.picker.selectLabel', { title })}
        onPress={onSelect}
      >
        {t('teacher.editor.picker.select')}
      </Button>
      </ItemActions>
    </Item>
  );
}

/** Könyvtár fül (12): Freesound CC0 hangok keresése; a hangmező nevével indul. */
export function LibraryTab({
  initialQuery,
  userId,
  onPick,
}: {
  initialQuery: string;
  userId: string;
  /** Azonnal a Freesound előhallgatásával, a saját tárhelyre másolás (copy) a háttérben fut. */
  onPick: (sound: EditorSound, copy: Promise<EditorSound>) => void;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<LibraryResult[]>([]);
  const [count, setCount] = useState<number | null>(null);
  const [searchedFor, setSearchedFor] = useState('');
  // A fordító nem érhető el: a beírt szóval kerestünk, ezért angol szót javaslunk (döntés 2026-12-02).
  const [untranslated, setUntranslated] = useState(false);
  const [next, setNext] = useState(false);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const request = useRef(0);
  const [announce, setAnnounce] = useState('');
  const [loadingMore, setLoadingMore] = useState(false);

  // Gépelés után rövid szünettel keres; a régebbi válaszokat eldobjuk.
  useEffect(() => {
    const q = query.trim();
    const id = ++request.current;
    if (!q) return;
    const timer = window.setTimeout(() => {
      setStatus('loading');
      searchLibrary(q, 1)
        .then((r) => {
          if (id !== request.current) return;
          setResults(r.results);
          setCount(r.count);
          setSearchedFor(r.searchedFor);
          setUntranslated(Boolean(r.untranslated));
          setNext(r.next);
          setPage(1);
          setStatus('idle');
        })
        .catch(() => id === request.current && setStatus('error'));
    }, SEARCH_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [query]);

  async function more() {
    const id = request.current;
    setLoadingMore(true);
    try {
      const r = await searchLibrary(query.trim(), page + 1);
      if (id !== request.current) return;
      setResults((prev) => [...prev, ...r.results]);
      setNext(r.next);
      setPage(page + 1);
      setAnnounce(t('teacher.editor.picker.loadedMore', { n: r.results.length }));
    } catch {
      // Egy régebbi keresés késve elbukott lapozása ne tegyen hibát az újabb keresés találatai fölé.
      if (id === request.current) setStatus('error');
    } finally {
      setLoadingMore(false);
    }
  }

  function select(result: LibraryResult) {
    stopPreview();
    const preview: EditorSound = {
      id: `freesound:${result.id}`,
      title: libraryTitle(result.name),
      path: result.preview,
      source: 'library',
      license: 'CC0',
      durationMs: result.durationMs,
    };
    onPick(preview, importLibrarySound(userId, result));
  }

  // A lista aljára görgetve (egérrel vagy Tabbal) jön a következő oldal. Csak a lista saját görgetése számít:
  // a lista alatti jelző az ablakban mindig látszott, ezért megállás nélkül lapozott, és elfogyott a Freesound kerete.
  const canLoadMore = next && status === 'idle' && !loadingMore && query.trim() !== '';
  function onListScroll(e: React.UIEvent<HTMLDivElement>) {
    const el = e.currentTarget;
    if (canLoadMore && el.scrollTop + el.clientHeight >= el.scrollHeight - LOAD_MORE_MARGIN_PX) void more();
  }

  // Üres keresőmezőnél a korábbi találatok nem látszanak.
  const empty = !query.trim();
  const shown = empty ? [] : results;

  return (
    <div className="picker-panel">
      <TextInputField
        type="search"
        label={t('teacher.editor.picker.searchLabel')}
        value={query}
        onChange={setQuery}
        description={t('teacher.editor.picker.searchHelp')}
        autoFocus
      />
      {untranslated && status === 'idle' && !empty && (
        <Alert>
          <Info />
          <AlertDescription>{t('teacher.editor.picker.untranslated', { query: query.trim() })}</AlertDescription>
        </Alert>
      )}
      {status === 'error' && !empty && (
        <Alert variant="destructive" role="alert">
          <CircleAlert />
          <AlertDescription>{t('teacher.editor.picker.libraryError')}</AlertDescription>
        </Alert>
      )}
      <p className="text-sm text-muted-foreground empty:hidden" role="status">
        {empty || status === 'error'
          ? ''
          : status === 'loading'
            ? t('teacher.editor.picker.searching')
            : count === 0
                ? t('teacher.editor.picker.noResults')
                : count !== null
                  ? [
                      searchedFor && searchedFor.toLowerCase() !== query.trim().toLowerCase()
                        ? t('teacher.editor.picker.translated', { query: searchedFor })
                        : '',
                      t('teacher.editor.picker.count', { count: count.toLocaleString('hu-HU') }),
                    ]
                      .filter(Boolean)
                      .join(' ')
                  : ''}
      </p>
      {shown.length > 0 && (
        <ItemGroup
          className="max-h-[50dvh] overflow-y-auto"
          aria-label={t('teacher.editor.picker.resultsLabel')}
          onScroll={onListScroll}
        >
          {shown.map((r) => (
            <ResultRow key={r.id} result={r} onSelect={() => select(r)} />
          ))}
        </ItemGroup>
      )}
      {!empty && loadingMore && (
        <p className="text-center text-sm text-muted-foreground">{t('teacher.editor.picker.loadingMore')}</p>
      )}
      <p className="sr-only" role="status">
        {announce}
      </p>
    </div>
  );
}
