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
- **HeroUI v3** (`@heroui/react`, `@heroui/styles`, React Aria alapon) és Tailwind 4. Ahol van HeroUI komponens, azt használd, alapértelmezett kinézettel; saját komponens csak ha nincs.
- Backend: **Supabase** (ingyenes csomag, Frankfurt). A böngésző a publikus kulccsal közvetlenül hívja (`.env`, `src/lib/supabase.ts`); a hozzáférést az RLS szabályok védik. A `service_role` kulcs soha nem kerül a repóba.
- Séma: `supabase/migrations/` (időbélyeges fájlnév). Új változás mindig új migrációs fájl, a régit nem írjuk át. Futtatás előtt PGlite-tal helyben kipróbálható. A gyerek oldal a `gallery()` és `shared_project(id)` függvényekből olvas, a `src/lib/data.ts` felülete ugyanaz maradt.
- Deploy: egyelőre **GitHub Pages** (`.github/workflows/deploy.yml`), Vercel most nem. Az alapcímet (`/<repó neve>/`) a workflow adja át `BASE_PATH`-ként; ezért minden fájlra `assetUrl()`-lel (`src/lib/data.ts`) hivatkozz, az adatfájlokban az utak relatívak, a router `basename`-et kap. Közvetlen útvonalakhoz a build `dist/404.html`-t is készít.

## Semmi nincs beégetve

- **Szövegek:** `src/content/hu.json`, a `t('kulcs', {változó})` függvénnyel (`src/lib/i18n.ts`).
- **Adatok:** Supabase. **Beállítások:** `public/data/config.json` (hangerők, időzítések, linkek, jelszó minimális hossza). A `/`-rel kezdődő link az alkalmazáson belüli (a router kezeli).
- **Kinézet:** a HeroUI alap témája; `src/styles/tokens.css` csak a néhány eltérést és az elrendezés tokenjeit tartalmazza. A saját CSS-ben nem lehet nyers px vagy szín, csak token.

## Vizuális szabályok (részletesen a naplóban)

- **HeroUI v3 alapértelmezett megjelenés mindenhol.** Ahol van HeroUI komponens, azt használd, és ne írd felül a kinézetét (szín, méret, lekerekítés, árnyék, állapotok). Gombnak látszó linkhez: `ButtonLink` (`buttonVariants`), szöveges linkhez HeroUI `Link`; a router a react-aria `RouterProvider`-en át kezeli őket.
- A témától eltérő színek a `src/styles/tokens.css`-ben, mérve: a Színhang arculata (türkiz `--accent`, fehér felirat rajta 5,74:1; mentás `--background`; halványmenta `--default` a szürke helyett; a logó hanghullámainak színei `--brand-*`), sötétebb `--muted` és `--danger`, a legkisebb szöveg 15 px (`--text-xs`). Új eltérés csak így, mérve. Másodlagos gomb: `variant="outline"` (2 px-es fő színű keret és felirat); sötét háttéren (képnézet) `secondary`. A logó: `LogoMark` (`src/components/SiteHeader.tsx`), a böngészőfül ikonja `public/favicon.svg`.
- Saját CSS (`src/index.css`) csak elrendezés (térköz, rács, oldalszerkezet) és a HeroUI-ban nem létező elemek: képnézet, rajzterület, feltöltő mező, hangmező-színek. A saját színek a HeroUI változóiból jönnek (`--hs-*`).
- Szürke nincs: a HeroUI semleges szürkéi menta-türkiz tokenekre vannak cserélve (`src/styles/tokens.css`); új elemnél se használj semleges szürkét.
- Keret: ha egy elemnek keret kell (kártya fehér felületen, másodlagos gomb), az 2 px fő szín (`--border-strong`, `--accent`). Vékony szürke keret elemen soha.
- Méretek: gomb alapból md (oldalon, kártyán, listában, ablakban), sm csak a szerkesztő paneljein, lg csak a belépési oldalak küldés gombja. Ikon csak `size="sm" | "md" | "lg"` (tokenek: `--icon-*`), szám nem.
- Térköz csak a skálából: 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64 (`--space-*`).
- Ami átmenetileg nem használható, az letiltva látszik a helyén (HeroUI `isDisabled`, mellette rövid ok), nem tűnik el.
- Betű: Source Sans 3, saját tárhelyről (`@fontsource-variable/source-sans-3`, nem Google Fonts), a címekhez is. Betűskála: 15 / 17 / 19 / 24 / 30 / 38 px, szerepek szerint (`--type-*`, napló).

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
- **HeroUI stílusok:** csak a használt komponenseké töltődik be (`src/index.css` eleje); **új HeroUI komponens használatakor a CSS-ét is fel kell venni oda**. A pedagógus oldal külön töltődik be (`React.lazy`, `src/main.tsx`).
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
