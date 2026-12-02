// Freesound keresés a hangválasztónak (12). A kulcs titokként a Supabase-ben van (FREESOUND_API_KEY),
// a böngésző nem látja. Csak bejelentkezett pedagógus hívhatja: a kérés belépési tokenjét a Supabase-szel ellenőrizzük,
// így a nyilvános kulccsal nem lehet elhasználni a napi keretet.
// Csak CC0 (Creative Commons 0) hangokat adunk vissza (döntésnapló).
// A Freesound címkéi szinte mind angolok, ezért a keresőszót előbb angolra fordítjuk: a gyakori szavakat a saját szótárból,
// a többit a böngésző fordítja a MyMemory-val (english mező; a MyMemory IP-címenként számol, a Supabase közös címéé hamar
// elfogy). Ha a böngésző nem tudta lefordítani, a szótárban lévő szavakkal keresünk, az ismeretleneket kihagyjuk. Ha egy szó
// sem ismert, a beírt szóval keresünk (lehet, hogy eleve angol), és a válasz jelzi (untranslated), a hangválasztó angol szót
// javasol (döntés 2026-12-02).

import { DICTIONARY } from './dictionary.ts';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const PAGE_SIZE = 15;

type Result = { id: number; name: string; duration: number; username: string; previews: Record<string, string> };

/** Valódi, bejelentkezett felhasználó-e a kérés küldője (a nyilvános kulcs nem az). */
async function isSignedIn(req: Request): Promise<boolean> {
  const auth = req.headers.get('Authorization');
  const url = Deno.env.get('SUPABASE_URL');
  const anon = Deno.env.get('SUPABASE_ANON_KEY');
  if (!auth?.startsWith('Bearer ') || !url || !anon) return false;
  const res = await fetch(`${url}/auth/v1/user`, { headers: { Authorization: auth, apikey: anon } });
  return res.ok;
}

/** Szótárból: a keresés ismert szavai angolul, és hogy mind ismert volt-e. */
function fromDictionary(text: string): { english: string | null; complete: boolean } {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const known = words.map((w) => DICTIONARY[w]).filter(Boolean);
  return { english: known.length ? known.join(' ') : null, complete: known.length === words.length };
}

async function search(query: string, page: number, key: string) {
  const url = new URL('https://freesound.org/apiv2/search/text/');
  url.searchParams.set('query', query);
  url.searchParams.set('filter', 'license:"Creative Commons 0"');
  url.searchParams.set('fields', 'id,name,duration,previews,username');
  url.searchParams.set('page_size', String(PAGE_SIZE));
  url.searchParams.set('page', String(page));
  url.searchParams.set('token', key);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`freesound ${res.status}`);
  return (await res.json()) as { count: number; next: string | null; results: Result[] };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const key = Deno.env.get('FREESOUND_API_KEY');
  if (!key) return Response.json({ error: 'missing_key' }, { status: 500, headers: cors });
  if (!(await isSignedIn(req))) return Response.json({ error: 'unauthorized' }, { status: 401, headers: cors });

  const { query, page = 1, english: translated } = await req.json().catch(() => ({}));
  if (typeof query !== 'string' || !query.trim()) return Response.json({ count: 0, results: [], next: false }, { headers: cors });

  const original = query.trim().slice(0, 100);
  const pageNo = Math.max(1, Math.min(50, Number(page) || 1));
  let used = original;
  let data;
  let untranslated = false;
  try {
    const dictionary = fromDictionary(original);
    const fromClient = typeof translated === 'string' && translated.trim() ? translated.trim().slice(0, 100) : null;
    const english = (dictionary.complete ? dictionary.english : fromClient) ?? dictionary.english;
    untranslated = english === null;
    if (english && english.toLowerCase() !== original.toLowerCase()) {
      data = await search(english, pageNo, key);
      used = english;
    }
    // Ha a szó eleve angol volt, vagy a fordítással nincs találat, az eredetivel keresünk.
    if (!data || (data.count === 0 && pageNo === 1)) {
      data = await search(original, pageNo, key);
      used = original;
    }
  } catch {
    return Response.json({ error: 'freesound' }, { status: 502, headers: cors });
  }
  return Response.json(
    {
      count: data.count,
      next: Boolean(data.next),
      searchedFor: used,
      untranslated,
      results: data.results.map((r) => ({
        id: r.id,
        name: r.name,
        durationMs: Math.round(r.duration * 1000),
        username: r.username,
        preview: r.previews['preview-hq-mp3'],
      })),
    },
    { headers: cors },
  );
});
