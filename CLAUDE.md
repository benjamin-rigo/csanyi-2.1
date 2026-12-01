# Színhang (csányi 2.0)

Webes alkalmazás, amelyben pedagógusok képekhez **hangmezőket** (a kép hangos területei) és hangokat társítanak, vak, gyengénlátó és látó gyerekek pedig érintéssel (táblagép) vagy egérrel és billentyűzettel (asztali gép) felfedezik a képet. Van egy nyilvános galéria.

## Mielőtt bármit csinálsz

1. Olvasd el a `docs/dontesnaplo.md`-t. Ez a jóváhagyott döntések listája, minden megvalósítást ezzel kell összevetni. Ha a terv és a napló eltér, a napló az érvényes.
2. A képernyők tervei: `docs/design/README.md` (PNG + HTML képernyőnként).
3. Ha valami nincs eldöntve vagy ellentmond a naplónak, kérdezz, ne találj ki saját megoldást.

## Munkaszabályok

- **Egy téma egyszerre.** Képernyőnként vagy funkciónként haladunk, és mindegyik végén átnézés jön.
- **Ha a kérdés az, hogy „hogyan javítsuk X-et”, az megbeszélést jelent**, nem engedélyt az azonnali megvalósításra. Előbb 2–3 lehetőség, ajánlással, rövid indoklással.
- **Rövid válaszok**, magyarul. Kerüld a gondolatjeleket (—) és a tipikus AI-fordulatokat.
- **Hálózati parancsoknál mondd el, mit csinálsz és miért** (telepítés, push, deploy, API-hívás).
- **Csak ingyenes megoldások.** Fizetős API, havidíjas szolgáltatás nem.
- A `docs/dontesnaplo.md`-t csak jóváhagyott döntéssel frissítsd, ne minden feladat után.
- **Ha új hely hivatkozik képre vagy hangra a tárhelyen** (pl. profilkép, saját hangok listája), a `cleanup_orphans()` függvényt is bővíteni kell, különben a napi takarítás 7 nap után törli a fájlt.
- **A projektet átadjuk a Csányi Alapítványnak.** Minden új fiók, kulcs, titok, külső szolgáltatás vagy beégetett cím bekerül a `docs/atadas.md`-be (mi van most, és mit kell átállítani).

## Stack

- React 19, Vite, TypeScript, react-router 7.
- **shadcn/ui** (React Aria alapú „aria-nova” stílus, `src/components/ui/`, `components.json`) és Tailwind 4. A 2.1-ben a HeroUI teljesen kikerült (2026-12-01). Ahol van shadcn komponens, azt használd (a projekt `.claude/skills/shadcn` szabályai szerint); ahol nincs (lista, eszköztár), a `react-aria-components` elemét. Szöveges mező: `TextInputField` / `TextAreaField` (`src/components/AuthFields.tsx`).
- Backend: **Supabase** (ingyenes csomag, Frankfurt). A böngésző a publikus kulccsal közvetlenül hívja (`.env`, `src/lib/supabase.ts`); a hozzáférést az RLS szabályok védik. A `service_role` kulcs soha nem kerül a repóba.
- Séma: `supabase/migrations/` (időbélyeges fájlnév). Új változás mindig új migrációs fájl, a régit nem írjuk át. Futtatás előtt PGlite-tal helyben kipróbálható. A gyerek oldal a `gallery()` és `shared_project(id)` függvényekből olvas, a `src/lib/data.ts` felülete ugyanaz maradt.
- Deploy: egyelőre **GitHub Pages** (`.github/workflows/deploy.yml`), Vercel most nem. Az alapcímet (`/<repó neve>/`) a workflow adja át `BASE_PATH`-ként; ezért minden fájlra `assetUrl()`-lel (`src/lib/data.ts`) hivatkozz, az adatfájlokban az utak relatívak, a router `basename`-et kap. Közvetlen útvonalakhoz a build `dist/404.html`-t is készít.

## Semmi nincs beégetve

- **Szövegek:** `src/content/hu.json`, a `t('kulcs', {változó})` függvénnyel (`src/lib/i18n.ts`).
- **Adatok:** Supabase. **Beállítások:** `public/data/config.json` (hangerők, időzítések, linkek, jelszó minimális hossza). A `/`-rel kezdődő link az alkalmazáson belüli (a router kezeli).
- **Kinézet:** `DESIGN.md` → shadcn téma (`src/index.css`); `src/styles/tokens.css` csak az elrendezés tokenjei. A saját CSS-ben nem lehet nyers px vagy szín, csak token.

## Vizuális szabályok

- **A forrás a `DESIGN.md`** (2.1). A shadcn témája (`src/index.css`: `:root`, `.dark`, `@theme inline`) ezt képezi le; a komponensek (`src/components/ui`) csak a `cva` receptjeikben térnek el a gyáritól. Új szín, ív, méret vagy térköz előbb a `DESIGN.md`-be kerül, mérve, utána a témába; oldalon vagy komponensben egyedi érték tilos.
- Ellenőrzés: a `/design-system` oldal (csak `npm run dev` alatt) minden komponenst rögzített állapotokkal és mért kontraszttal mutat.
- A saját CSS (`src/index.css` eleje) csak elrendezés és a shadcn-ben nem létező elemek (képnézet, rajzterület, feltöltő mező). Összerakott osztálynév (pl. `icon-${size}`) szabályát ne töröld halottnak.
- Szöveg legalább 15 px; térköz csak a skálán (2–128 px), folyékony `clamp()` térköz nincs.

## Akadálymentesség

- Cél: **WCAG 2.2 AA**. Minden képernyő után futtass axe-core ellenőrzést (pl. Playwrighttal), és nézd meg billentyűzettel is.
- **Minden képernyőt négy szélességben nézz meg** (1440, 1024, 768, 390; képernyőképpel is), és vedd fel az `e2e/layout.spec.ts`-be (nincs vízszintes görgetés, egymásra csúszó vagy a saját területéből kilógó elem). Felületi rétegek: szürke elem csak fehér felületen (napló, Vizuális rendszer).
- A gyerek oldal felolvasós viselkedése (üdvözlés, indító hangjel, hangmezők, emlékeztető, kilépés) pontosan a naplóban van leírva, attól ne térj el. A hangmezők SVG `polygon role="img"` elemek, a fókusz indítja a hangot; az üres rész nem fókuszálható és néma.
- A hang Web Audio API-val szól (`src/lib/audio.ts`). A feloldás a galéria kártyájára koppintáskor történik, mert felolvasóval a képnézetben már nincs koppintás.

## Szerkezet

```
src/
  pages/Gallery.tsx      galéria (1)
  pages/Viewer.tsx       képnézet (2–4)
  pages/Help.tsx         Súgó (/sugo, nyilvános; szöveg: hu.json help)
  pages/teacher/         pedagógus oldal: Login (6), RequestAccess (Hozzáférés kérése, /hozzaferes), ForgotPassword (6b), NewPassword (6c), AccountSetup (7), MyProjects (8), Editor (11, 11b, 11c, 13; a /minta csak megtekintés), Profile (14), Admin (Fiókok fül, csak adminnak), GalleryAdmin (az Admin Galéria füle)
  components/            SiteHeader (Logo, ButtonLink, DocLink, SiteFooter), AuthLayout, AuthFields, TeacherLayout, NewProjectModal (10), Icon
  components/editor/     OnboardingPanel (Első lépések), DrawingCanvas (ecset, radír, pontok, csippentés), SoundsPanel (Hangok fül), ProjectPanel (Projekt fül), SharePanel (Megosztás fül), SoundPicker (12), LibraryTab, SoundCard, VoiceRecorder (leíró hang)
  lib/                   data, supabase, teacher, admin (galéria kezelése), onboarding, history (visszavonás), editor (betöltés, automatikus mentés, hangfeltöltés), contour (maszk ↔ sokszög), geometry, i18n, audio, device
  content/hu.json        felületi szövegek
  styles/tokens.css      design tokenek
public/data/config.json      beállítások
public/media, sounds         a kezdő projektek képei és hangjai (az adatbázis relatív úttal hivatkozik rájuk)
supabase/migrations/         adatbázis séma és kezdő adatok
supabase/functions/          Edge Functions: freesound (hangkönyvtár), teacher-account (meghívás, fiók törlése), storage-cleanup (gazdátlan fájlok napi törlése, pg_cron hívja)
supabase/templates/          magyar levélsablonok (meghívó, új jelszó), a Supabase felületére kell bemásolni
docs/dontesnaplo.md      döntésnapló (fő példány)
docs/atadas.md           átadási lista (fiókok, kulcsok, mit kell átállítani)
docs/design/             a képernyők tervei
```

## Állapot (2026-11-22, átadás előtt)

- **Minden képernyő kész:** galéria, képnézet, Súgó, belépés és fiók (6–7, Hozzáférés kérése), Projektjeim, Új projekt, Első lépések (minta + gyakorló projekt), Szerkesztő (Hangok, Projekt, Megosztás fül; hangválasztó Freesound CC0-val és saját feltöltéssel; leíró hang), Profil, Admin (Fiókok és Galéria fül).
- **Ellenőrzés (2026-11-22):** build és lint rendben, `npm audit` 0, mind a 22 e2e teszt zöld (asztali Chrome és iPad WebKit, axe, billentyűzet, négy szélesség).
- **Élő teszt:** https://benjamin-rigo.github.io/csanyi-2.0/ (minden main pushra frissül, ha a GitHubon a lint és a nyilvános tesztek zöldek; a pedagógus és admin tesztek csak helyben futnak, teszt-fiókkal).
- **Migrációk élesben:** a felhasználó futtatja a SQL Editorban (a Supabase MCP nincs bejelentkezve). Új migrációt előbb PGlite-tal helyben kipróbálunk; a Vaultot, pg_cront és pg_net-et használó `…storage_cleanup_schedule`, `…secret_fix`, `…pg_net_schema` PGlite-ban nem fut, ki kell hagyni.
- **Biztonság:** a `gallery()`, `shared_project()` és `request_access()` szándékosan nyilvános; minden admin függvény `is_admin()`-nal ellenőriz; a kiszivárgott jelszavak szűrése csak fizetős csomagban van, kihagyva.
- **Galéria szabályai:** a feltételeket a kliens (`projectMissing`) és az adatbázis (`project_missing()`) is ellenőrzi, a kettőt együtt kell módosítani. Levett kép = linkkel elérhető projekt levételi okkal; a pedagógus javítás után maga is visszateheti.
- **Hang:** a hangmező alakja `multipolygon`; hangrétegek (`sound_layers`, `background_layers`); lágy szél (`fields.edge_softness`, `SceneAudio.setFields`).
- **Kísérlet:** töltelék az üres részen (`?mod=kitoltes`, `kitoltes2`, `kitoltes3`, `src/pages/Viewer.tsx`); az iPades felolvasós teszt után dönteni, marad-e.
- **Komponensek:** shadcn, a változatok a `src/components/ui/*.tsx` `cva` soraiban (pl. `sm` gomb 40 px a szerkesztő paneljein, halvány piros 5%-os alapon a kontraszt miatt). A `--muted` a shadcn-ben háttérszín; halvány szöveghez `--muted-foreground` (`--hs-muted`). A pedagógus oldal külön töltődik be (`React.lazy`, `src/main.tsx`).
- **Jogi linkek:** amíg a `config.json`-ban `#`, letiltva látszanak „(hamarosan)” felirattal (`DocLink`).

## Hátra van (átadás előtt és után)

1. Az alapítvány adja: Akadálymentességi nyilatkozat, Adatvédelmi tájékoztató, ÁSZF (`config.json` links).
2. A Reich-kép jogai, vagy csere (`docs/atadas.md` 5.).
3. iPades kézi teszt felolvasóval (napló, nyitott témák 0–1), utána döntés a töltelékről.
4. Az átvevő: SMTP, Supabase és GitHub átruházás, Freesound kulcs, adminok (`docs/atadas.md`).
- A nyitott témák listája a napló végén.

## Parancsok

```
npm install
npm run dev      # fejlesztői szerver
npm run build    # típusellenőrzés + build
npm run lint
npm run test:e2e # Playwright + axe (asztali Chrome és iPad WebKit); a pedagógus tesztekhez .env.test.local kell
```
